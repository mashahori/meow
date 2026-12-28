import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { pool } from "../../src/db/pool";
import {
  archiveBudget,
  clearActiveBudget,
  cloneBudget,
  deleteBudget,
  insertBudget,
  isBudgetOwnedByUser,
  listBudgetCategories,
  listBudgets,
  setActiveBudget,
  unarchiveBudget,
  updateBudget,
} from "../../src/repositories/budget.repository";

jest.mock("../../src/db/pool", () => ({ pool: { query: jest.fn(), connect: jest.fn() } }));

const query = pool.query as unknown as jest.Mock<
  (sql: string, params: unknown[]) => Promise<{ rows: unknown[]; rowCount?: number }>
>;
const connect = pool.connect as unknown as jest.Mock<() => Promise<unknown>>;

describe("deleteBudget", () => {
  const clientQuery = jest.fn<(sql: string, params?: unknown[]) => Promise<unknown>>();
  const release = jest.fn();

  beforeEach(() => {
    clientQuery.mockReset();
    clientQuery.mockResolvedValue({ rows: [], rowCount: 1 });
    release.mockReset();
    connect.mockReset();
    connect.mockResolvedValue({ query: clientQuery, release });
  });

  it("hard-deletes expenses and the budget in a transaction", async () => {
    await deleteBudget("budget-1", "user-1");

    const statements = clientQuery.mock.calls.map(([sql]) => sql);
    expect(statements[0]).toBe("BEGIN");
    expect(statements[1]).toMatch(/^DELETE FROM expenses e/);
    expect(statements[1]).toMatch(/EXISTS \(SELECT 1 FROM budgets b WHERE b\.id = \$1 AND b\.user_id = \$2\)/);
    expect(clientQuery.mock.calls[1][1]).toEqual(["budget-1", "user-1"]);
    expect(statements[2]).toMatch(/^DELETE FROM budgets WHERE id = \$1 AND user_id = \$2$/);
    expect(statements[3]).toBe("COMMIT");
    expect(clientQuery.mock.calls[2][1]).toEqual(["budget-1", "user-1"]);
    expect(release).toHaveBeenCalled();
  });

  it("rolls back and rethrows when a statement fails", async () => {
    clientQuery.mockImplementation(async (sql) => {
      if (sql.startsWith("DELETE FROM budgets")) throw new Error("boom");
      return { rows: [], rowCount: 1 };
    });

    await expect(deleteBudget("budget-1", "user-1")).rejects.toThrow("boom");
    expect(clientQuery.mock.calls.map(([sql]) => sql)).toContain("ROLLBACK");
    expect(release).toHaveBeenCalled();
  });
});

describe("cloneBudget", () => {
  const clientQuery = jest.fn<(sql: string, params?: unknown[]) => Promise<unknown>>();

  beforeEach(() => {
    clientQuery.mockReset();
    clientQuery.mockResolvedValue({ rows: [{ id: "budget-2" }], rowCount: 1 });
    connect.mockReset();
    connect.mockResolvedValue({ query: clientQuery, release: jest.fn() });
  });

  it("copies the category groups into the cloned budget", async () => {
    await expect(cloneBudget("budget-1", "user-1")).resolves.toBe("budget-2");

    const [sql, params] = clientQuery.mock.calls[2];
    expect(sql).toMatch(/INSERT INTO categories \(budget_id, name, planned_amount, group_slug\)/);
    expect(sql).toMatch(/SELECT \$1::uuid, name, planned_amount, group_slug FROM categories/);
    expect(params).toEqual(["budget-2", "budget-1"]);
  });
});

describe("isBudgetOwnedByUser", () => {
  beforeEach(() => {
    query.mockReset();
  });

  it("filters by both budget id and user id with bound parameters", async () => {
    query.mockResolvedValue({ rows: [{ "?column?": 1 }] });

    await isBudgetOwnedByUser("budget-1", "user-1");

    const [sql, params] = query.mock.calls[0];
    expect(sql).toMatch(/id = \$1 AND user_id = \$2/);
    expect(params).toEqual(["budget-1", "user-1"]);
  });

  it("returns true when a row is found", async () => {
    query.mockResolvedValue({ rows: [{ "?column?": 1 }] });

    await expect(isBudgetOwnedByUser("b", "u")).resolves.toBe(true);
  });

  it("returns false when no row is found", async () => {
    query.mockResolvedValue({ rows: [] });

    await expect(isBudgetOwnedByUser("b", "u")).resolves.toBe(false);
  });
});

describe("updateBudget", () => {
  beforeEach(() => {
    query.mockReset();
  });

  it("updates initial amount and currency using bound parameters", async () => {
    query.mockResolvedValue({ rows: [], rowCount: 1 });

    await updateBudget("budget-1", "user-1", {
      initialAmount: 10_000,
      currency: "USD",
    });

    const [sql, params] = query.mock.calls[0];
    expect(sql).toMatch(/initial_amount = COALESCE\(\$6, initial_amount\)/);
    expect(sql).toMatch(/currency = COALESCE\(\$7, currency\)/);
    expect(params).toEqual(["budget-1", "user-1", null, null, null, 10_000, "USD"]);
  });
});

describe("archiveBudget", () => {
  beforeEach(() => {
    query.mockReset();
  });

  it("archives the budget and removes it from the active budgets in one statement", async () => {
    query.mockResolvedValue({ rows: [{ archived: true }] });

    await expect(archiveBudget("budget-1", "user-1")).resolves.toBe(true);

    const [sql, params] = query.mock.calls[0];
    expect(sql).toMatch(/SET status = 'archived'/);
    expect(sql).toMatch(/DELETE FROM active_budgets/);
    expect(params).toEqual(["budget-1", "user-1"]);
  });

  it("returns false when the budget is not found for the user", async () => {
    query.mockResolvedValue({ rows: [{ archived: false }] });

    await expect(archiveBudget("budget-1", "user-1")).resolves.toBe(false);
  });
});

describe("unarchiveBudget", () => {
  beforeEach(() => {
    query.mockReset();
  });

  it("sets the budget status back to active for the owner", async () => {
    query.mockResolvedValue({ rows: [], rowCount: 1 });

    await expect(unarchiveBudget("budget-1", "user-1")).resolves.toBe(true);

    const [sql, params] = query.mock.calls[0];
    expect(sql).toMatch(/SET status = 'active'/);
    expect(params).toEqual(["budget-1", "user-1"]);
  });

  it("returns false when the budget is not found for the user", async () => {
    query.mockResolvedValue({ rows: [], rowCount: 0 });

    await expect(unarchiveBudget("budget-1", "user-1")).resolves.toBe(false);
  });
});

describe("listBudgets", () => {
  beforeEach(() => {
    query.mockReset();
  });

  it("computes isActive from the active_budgets table", async () => {
    query.mockResolvedValue({ rows: [{ isActive: false }] });

    await expect(listBudgets("user-1")).resolves.toEqual([{ isActive: false }]);

    const [sql] = query.mock.calls[0];
    expect(sql).toMatch(/EXISTS \(\s*SELECT 1 FROM active_budgets ab/);
    expect(sql).toMatch(/AS "isActive"/);
  });

  it("sorts active budgets before the rest", async () => {
    query.mockResolvedValue({ rows: [] });

    await listBudgets("user-1");

    const [sql] = query.mock.calls[0];
    expect(sql).toMatch(/ORDER BY\s+EXISTS \(SELECT 1 FROM active_budgets ab[^)]*\) DESC,\s+b\.start_date DESC/);
  });
});

describe("listBudgetCategories", () => {
  beforeEach(() => {
    query.mockReset();
  });

  it("orders categories by group sort order with uncategorized last, then by name", async () => {
    query.mockResolvedValue({ rows: [] });

    await listBudgetCategories("budget-1");

    const [sql, params] = query.mock.calls[0];
    expect(sql).toMatch(/LEFT JOIN category_groups g ON g\.slug = c\.group_slug/);
    expect(sql).toMatch(/ORDER BY g\.sort_order ASC NULLS LAST, c\.name$/);
    expect(params).toEqual(["budget-1"]);
  });
});

describe("insertBudget", () => {
  beforeEach(() => {
    query.mockReset();
  });

  it("inserts the budget and its active flag in one statement", async () => {
    query.mockResolvedValue({ rows: [{ id: "budget-1" }] });

    await expect(
      insertBudget("user-1", { name: "June", startDate: "2026-06-01", endDate: "2026-06-30", initialAmount: 100, currency: "RUB" }),
    ).resolves.toBe("budget-1");

    const [sql, params] = query.mock.calls[0];
    expect(sql).toMatch(/INSERT INTO budgets/);
    expect(sql).toMatch(/INSERT INTO active_budgets \(user_id, budget_id\)\s+SELECT user_id, id FROM created/);
    expect(params).toEqual(["user-1", "June", "2026-06-01", "2026-06-30", 100, "RUB"]);
  });
});

describe("active budgets", () => {
  beforeEach(() => {
    query.mockReset();
  });

  it("adds a budget to the active set without touching other active budgets", async () => {
    query.mockResolvedValue({ rows: [], rowCount: 1 });

    await setActiveBudget("user-1", "budget-2");

    const [sql, params] = query.mock.calls[0];
    expect(sql).toMatch(/INSERT INTO active_budgets/);
    expect(sql).not.toMatch(/DELETE/);
    expect(params).toEqual(["user-1", "budget-2"]);
  });

  it("removes only the given budget from the active set", async () => {
    query.mockResolvedValue({ rows: [], rowCount: 1 });

    await clearActiveBudget("user-1", "budget-2");

    const [sql, params] = query.mock.calls[0];
    expect(sql).toMatch(/DELETE FROM active_budgets WHERE user_id = \$1 AND budget_id = \$2/);
    expect(params).toEqual(["user-1", "budget-2"]);
  });
});
