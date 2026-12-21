// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as budgetApi from '../lib/budget-api';
import * as expenseApi from '../lib/expense-api';
import { DashboardPage } from './dashboard-page';

vi.mock('../contexts/language-context', () => ({
  useTranslation: () => ({ t: (text: string) => text, locale: 'ru-RU', language: 'ru' }),
}));

vi.mock('../hooks/use-auth', () => ({
  useAuth: () => ({ user: { id: 'user-1' } }),
}));

vi.mock('../lib/budget-api', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../lib/budget-api')>()),
  getBudgets: vi.fn(),
  getBudgetDetails: vi.fn(),
}));

vi.mock('../lib/expense-api', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../lib/expense-api')>()),
  getRecentExpenses: vi.fn(),
}));

const personalBudget: budgetApi.Budget = {
  id: '11111111-1111-4111-8111-111111111111',
  name: 'Личные расходы',
  startDate: '2026-11-01',
  endDate: '2026-11-30',
  status: 'active',
  initialAmount: '50000',
  currency: 'RUB',
  plannedAmount: '10000',
  spentAmount: '2450',
  remainingAmount: '7550',
  isActive: true,
};

const inactiveBudget: budgetApi.Budget = {
  ...personalBudget,
  id: '22222222-2222-4222-8222-222222222222',
  name: 'Отпуск',
  isActive: false,
};

const archivedBudget: budgetApi.Budget = {
  ...personalBudget,
  id: '33333333-3333-4333-8333-333333333333',
  name: 'Старый бюджет',
  status: 'archived',
  isActive: false,
};

const groceries = {
  id: '44444444-4444-4444-8444-444444444444',
  name: 'Продукты',
  groupSlug: null,
  plannedAmount: '10000',
  spentAmount: '2450',
};

const recentExpense: expenseApi.Expense = {
  id: '55555555-5555-4555-8555-555555555555',
  budgetId: personalBudget.id,
  categoryId: groceries.id,
  amount: '2450',
  spentAt: '2026-11-18',
  note: 'Пятёрочка',
};

function renderDashboard() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('DashboardPage', () => {
  beforeEach(() => {
    vi.mocked(budgetApi.getBudgets).mockResolvedValue([
      personalBudget,
      inactiveBudget,
      archivedBudget,
    ]);
    vi.mocked(budgetApi.getBudgetDetails).mockResolvedValue({
      ...personalBudget,
      categories: [groceries],
    });
    vi.mocked(expenseApi.getRecentExpenses).mockResolvedValue([recentExpense]);
  });

  afterEach(() => {
    cleanup();
  });

  it('shows only active budgets', async () => {
    renderDashboard();

    expect(await screen.findByRole('heading', { name: personalBudget.name })).toBeTruthy();
    expect(screen.queryByRole('heading', { name: inactiveBudget.name })).toBeNull();
    expect(screen.queryByRole('heading', { name: archivedBudget.name })).toBeNull();
  });

  it('names the category and budget of each recent expense', async () => {
    renderDashboard();

    expect(await screen.findByText('Пятёрочка')).toBeTruthy();
    expect(await screen.findByText('Продукты · Личные расходы')).toBeTruthy();
    expect(screen.getByText(/2 450/)).toBeTruthy();
  });
});
