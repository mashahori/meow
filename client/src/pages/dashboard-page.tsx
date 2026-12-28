import { useQueries } from '@tanstack/react-query';
import { ReceiptText } from 'lucide-react';
import { AddExpenseDialog } from '../components/add-expense-dialog';
import { CategoryGroupIcon } from '../components/category-group-icon';
import { CreateBudgetDialog } from '../components/create-budget-dialog';
import { Spinner } from '../components/ui/spinner';
import { useTranslation } from '../contexts/language-context';
import { useBudgetsQuery } from '../hooks/use-budgets';
import { useRecentExpensesQuery } from '../hooks/use-expenses';
import { getBudgetDetails, type Budget } from '../lib/budget-api';
import { formatDate } from '../lib/date-format';
import { formatNumberWithSpaceGrouping } from '../lib/number-format';
import { BudgetCard } from './budgets-page';

const RECENT_EXPENSES_LIMIT = 5;

export function DashboardPage() {
  const { t } = useTranslation();
  const budgetsQuery = useBudgetsQuery();
  const budgets = budgetsQuery.data;
  const activeBudgets = budgets?.filter((budget) => budget.isActive);

  return (
    <section className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-start justify-between gap-5">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-[-0.04em] text-foreground">
            {t('Dashboard')}
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {t('Track your budgets and recent expenses.')}
          </p>
        </div>
        <CreateBudgetDialog />
      </div>

      <div className="mt-8">
        {budgetsQuery.isPending ? (
          <div className="flex min-h-40 items-center justify-center gap-3 rounded-xl border border-border bg-card text-sm font-medium text-muted-foreground shadow-sm">
            <Spinner className="size-5 text-primary" aria-label={t('Loading budgets')} />
            {t('Loading budgets…')}
          </div>
        ) : null}

        {budgetsQuery.isError ? (
          <p
            role="alert"
            className="rounded-xl border border-border bg-card p-6 text-sm font-medium text-destructive shadow-sm"
          >
            {budgetsQuery.error instanceof Error
              ? t(budgetsQuery.error.message)
              : t('Unable to load budgets.')}
          </p>
        ) : null}

        {activeBudgets?.length === 0 ? (
          <div className="flex min-h-40 flex-col items-center justify-center rounded-xl border border-border bg-card px-6 text-center shadow-sm">
            <h2 className="font-display text-xl font-semibold text-foreground">
              {t('No active budgets')}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {t('Mark a budget as active to see it here.')}
            </p>
          </div>
        ) : null}

        {activeBudgets && activeBudgets.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {activeBudgets.map((budget) => (
              <BudgetCard key={budget.id} budget={budget} />
            ))}
          </div>
        ) : null}
      </div>

      <div className="mt-8">
        <RecentExpensesWidget budgets={budgets ?? []} activeBudgets={activeBudgets ?? []} />
      </div>
    </section>
  );
}

type RecentExpensesWidgetProps = {
  budgets: Budget[];
  activeBudgets: Budget[];
};

function RecentExpensesWidget({ budgets, activeBudgets }: RecentExpensesWidgetProps) {
  const { t, locale } = useTranslation();
  const expensesQuery = useRecentExpensesQuery(RECENT_EXPENSES_LIMIT);
  // The recent expenses API returns only ids, so names come from the budget details (shared cache with the budget page).
  const budgetDetailsQueries = useQueries({
    queries: budgets.map((budget) => ({
      queryKey: ['budget', budget.id],
      queryFn: ({ signal }) => getBudgetDetails(budget.id, signal),
    })),
  });

  const budgetsById = new Map(budgets.map((budget) => [budget.id, budget]));
  const categoryNames = new Map<string, string>();
  const categoryGroupSlugs = new Map<string, string | null>();
  for (const query of budgetDetailsQueries) {
    for (const category of query.data?.categories ?? []) {
      categoryNames.set(category.id, category.name);
      categoryGroupSlugs.set(category.id, category.groupSlug);
    }
  }

  return (
    <section className="rounded-2xl border border-border bg-white shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-4 p-4 sm:p-6">
        <div className="min-w-0">
          <h2 className="font-display text-xl font-semibold text-foreground">
            {t('Recent expenses')}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {t('Recent transactions across all budgets')}
          </p>
        </div>
        <AddExpenseDialog budgets={activeBudgets} />
      </div>

      {expensesQuery.isPending ? (
        <div className="flex min-h-40 items-center justify-center gap-3 border-t border-border text-sm font-medium text-muted-foreground">
          <Spinner className="size-5 text-primary" aria-label={t('Loading recent expenses')} />
          {t('Loading recent expenses…')}
        </div>
      ) : null}

      {expensesQuery.isError ? (
        <p
          role="alert"
          className="border-t border-border p-4 text-sm font-medium text-destructive sm:p-6"
        >
          {expensesQuery.error instanceof Error
            ? t(expensesQuery.error.message)
            : t('Unable to load recent expenses.')}
        </p>
      ) : null}

      {expensesQuery.data?.length === 0 ? (
        <div className="border-t border-border px-4 py-10 text-center sm:px-6 sm:py-12">
          <ReceiptText className="mx-auto size-9 text-muted-foreground" />
          <h3 className="mt-3 font-display text-lg font-semibold text-foreground">
            {t('No recent expenses')}
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {t('Expenses from all your budgets will appear here.')}
          </p>
        </div>
      ) : null}

      {expensesQuery.data && expensesQuery.data.length > 0 ? (
        <ul className="divide-y divide-border border-t border-border">
          {expensesQuery.data.map((expense) => {
            const budget = budgetsById.get(expense.budgetId);
            const categoryName = categoryNames.get(expense.categoryId);
            const amount = budget
              ? formatNumberWithSpaceGrouping(expense.amount, locale, {
                  style: 'currency',
                  currency: budget.currency,
                  maximumFractionDigits: 0,
                })
              : formatNumberWithSpaceGrouping(expense.amount, locale, {
                  maximumFractionDigits: 0,
                });
            const details = [expense.note ? categoryName : null, budget?.name]
              .filter(Boolean)
              .join(' · ');

            return (
              <li
                key={expense.id}
                className="flex items-center justify-between gap-3 px-4 py-3 sm:gap-4 sm:px-6 sm:py-4"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted text-muted-foreground">
                    <CategoryGroupIcon
                      groupSlug={categoryGroupSlugs.get(expense.categoryId) ?? null}
                      fallback={ReceiptText}
                      className="size-5"
                    />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {expense.note || categoryName || t('Expense')}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">{details}</p>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-xs text-muted-foreground">{formatDate(expense.spentAt)}</p>
                  <p className="mt-0.5 text-sm font-bold text-foreground">− {amount}</p>
                </div>
              </li>
            );
          })}
        </ul>
      ) : null}
    </section>
  );
}
