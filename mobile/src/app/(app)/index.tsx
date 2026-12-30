import { useQueries, useQueryClient } from '@tanstack/react-query';
import { Plus, ReceiptText } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { CreateBudgetButton } from '@/components/budget-form-dialog';
import { BudgetList } from '@/components/budget-list';
import { AddExpenseDialog } from '@/components/expense-form-dialog';
import { ExpenseRow } from '@/components/expense-row';
import { PageHeader, Screen } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { Card, EmptyState, ErrorState, LoadingState } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import { useTranslation } from '@/contexts/language-context';
import { useBudgetsQuery } from '@/hooks/use-budgets';
import { useRecentExpensesQuery } from '@/hooks/use-expenses';
import { getBudgetDetails, type Budget } from '@/lib/budget-api';
import { formatDate } from '@/lib/date-format';
import { formatMoney, formatNumber } from '@/lib/number-format';
import { colors } from '@/theme';

const RECENT_EXPENSES_LIMIT = 5;

export default function DashboardScreen() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const budgetsQuery = useBudgetsQuery();

  return (
    <Screen
      onRefresh={() =>
        Promise.all(
          [['budgets'], ['budget'], ['recent-expenses']].map((queryKey) =>
            queryClient.invalidateQueries({ queryKey }),
          ),
        )
      }
    >
      <PageHeader
        title={t('Dashboard')}
        description={t('Track your budgets and recent expenses.')}
      />
      <CreateBudgetButton />
      <BudgetList
        query={budgetsQuery}
        filter={(budget) => budget.isActive}
        empty={{
          title: t('No active budgets'),
          description: t('Mark a budget as active to see it here.'),
        }}
      />
      <RecentExpenses budgets={budgetsQuery.data ?? []} />
    </Screen>
  );
}

function RecentExpenses({ budgets }: { budgets: Budget[] }) {
  const { t, language } = useTranslation();
  const [addOpen, setAddOpen] = useState(false);
  const expensesQuery = useRecentExpensesQuery(RECENT_EXPENSES_LIMIT);
  // The recent expenses API returns only ids, so names come from the budget details (shared cache with the budget screen).
  const budgetDetails = useQueries({
    queries: budgets.map((budget) => ({
      queryKey: ['budget', budget.id],
      queryFn: ({ signal }: { signal: AbortSignal }) => getBudgetDetails(budget.id, signal),
    })),
  }).flatMap((query) => query.data ?? []);

  const budgetsById = new Map(budgets.map((budget) => [budget.id, budget]));
  const categoriesById = new Map(
    budgetDetails.flatMap(({ categories }) =>
      categories.map((category) => [category.id, category] as const),
    ),
  );
  const budgetIdsWithCategories = new Set(
    budgetDetails.filter(({ categories }) => categories.length > 0).map(({ id }) => id),
  );
  const availableBudgets = budgets.filter(
    (budget) => budget.isActive && budgetIdsWithCategories.has(budget.id),
  );

  return (
    <Card>
      <View style={styles.header}>
        <View>
          <Text size="xl" weight="semibold" accessibilityRole="header">
            {t('Recent expenses')}
          </Text>
          <Text color={colors.mutedForeground}>{t('Recent transactions across all budgets')}</Text>
        </View>
        <Button
          title={t('Add expense')}
          icon={Plus}
          disabled={availableBudgets.length === 0}
          onPress={() => setAddOpen(true)}
        />
        <AddExpenseDialog
          open={addOpen}
          budgets={availableBudgets}
          onClose={() => setAddOpen(false)}
        />
      </View>

      {expensesQuery.isPending ? (
        <LoadingState label={t('Loading recent expenses…')} />
      ) : !expensesQuery.data ? (
        <ErrorState
          error={expensesQuery.error}
          fallback="Unable to load recent expenses."
          onRetry={() => void expensesQuery.refetch()}
        />
      ) : expensesQuery.data.length === 0 ? (
        <EmptyState
          icon={ReceiptText}
          title={t('No recent expenses')}
          description={t('Expenses from all your budgets will appear here.')}
        />
      ) : (
        expensesQuery.data.map((expense) => {
          const budget = budgetsById.get(expense.budgetId);
          const category = categoriesById.get(expense.categoryId);

          return (
            <View key={expense.id} style={styles.row}>
              <ExpenseRow
                groupSlug={category?.groupSlug ?? null}
                title={expense.note || category?.name || t('Expense')}
                details={[expense.note ? category?.name : null, budget?.name]
                  .filter(Boolean)
                  .join(' · ')}
              >
                <View style={styles.amount}>
                  <Text size="xs" color={colors.mutedForeground}>
                    {formatDate(expense.spentAt)}
                  </Text>
                  <Text weight="bold">
                    −{' '}
                    {budget
                      ? formatMoney(expense.amount, budget.currency, language)
                      : formatNumber(expense.amount)}
                  </Text>
                </View>
              </ExpenseRow>
            </View>
          );
        })
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  header: { gap: 16, padding: 16 },
  row: { borderTopWidth: 1, borderTopColor: colors.border },
  amount: { alignItems: 'flex-end', gap: 2 },
});
