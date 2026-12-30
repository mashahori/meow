import { router, useLocalSearchParams } from 'expo-router';
import { Pencil, Plus, ReceiptText, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { CategoryFormDialog } from '@/components/category-form-dialog';
import { CategoryGroupIcon } from '@/components/category-group-icon';
import { ExpenseFormDialog } from '@/components/expense-form-dialog';
import { ExpenseRow } from '@/components/expense-row';
import { BackLink, Screen } from '@/components/screen';
import { SpendingSummary } from '@/components/spending-summary';
import { ActionMenu } from '@/components/ui/action-menu';
import { Button } from '@/components/ui/button';
import { Card, EmptyState, ErrorState, IconTile, LoadingState } from '@/components/ui/card';
import { DeleteDialog } from '@/components/ui/dialog';
import { Text } from '@/components/ui/text';
import { useTranslation } from '@/contexts/language-context';
import { useDeleteCategoryMutation } from '@/hooks/use-budget-categories';
import { useBudgetDetailsQuery } from '@/hooks/use-budgets';
import { useCategoryExpensesQuery, useDeleteExpenseMutation } from '@/hooks/use-expenses';
import type { BudgetCategory, BudgetDetails } from '@/lib/budget-api';
import { formatDate } from '@/lib/date-format';
import type { Expense } from '@/lib/expense-api';
import { formatMoney } from '@/lib/number-format';
import { colors } from '@/theme';

export default function CategoryDetailsScreen() {
  const { t } = useTranslation();
  const { budgetId, categoryId } = useLocalSearchParams<{
    budgetId: string;
    categoryId: string;
  }>();
  const budgetQuery = useBudgetDetailsQuery(budgetId);
  const budget = budgetQuery.data;
  const category = budget?.categories.find((item) => item.id === categoryId);
  const expensesQuery = useCategoryExpensesQuery(categoryId, Boolean(category));
  const goToBudget = () =>
    router.dismissTo({ pathname: '/budgets/[budgetId]', params: { budgetId } });

  if (!budget || !category) {
    return (
      <Screen>
        <BackLink label={budget?.name ?? t('Budget details')} onPress={goToBudget} />
        <Card>
          {budgetQuery.isPending ? (
            <LoadingState label={t('Loading category…')} />
          ) : budget ? (
            <ErrorState error={null} fallback="Category not found in this budget." />
          ) : (
            <ErrorState
              error={budgetQuery.error}
              fallback="Unable to load budget."
              onRetry={() => void budgetQuery.refetch()}
            />
          )}
        </Card>
      </Screen>
    );
  }

  return (
    <Screen onRefresh={() => Promise.all([budgetQuery.refetch(), expensesQuery.refetch()])}>
      <BackLink label={budget.name} onPress={goToBudget} />
      <CategorySummary budget={budget} category={category} onDeleted={goToBudget} />
      <CategoryExpenses budget={budget} category={category} query={expensesQuery} />
    </Screen>
  );
}

type CategorySummaryProps = {
  budget: BudgetDetails;
  category: BudgetCategory;
  onDeleted: () => void;
};

function CategorySummary({ budget, category, onDeleted }: CategorySummaryProps) {
  const { t } = useTranslation();
  const [formOpen, setFormOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const deleteMutation = useDeleteCategoryMutation(budget.id, {
    onSuccess: () => {
      setDeleteOpen(false);
      onDeleted();
    },
  });

  return (
    <Card style={styles.header}>
      <View style={styles.titleRow}>
        <IconTile>
          <CategoryGroupIcon groupSlug={category.groupSlug} color={colors.primary} />
        </IconTile>
        <View style={styles.title}>
          <Text weight="semibold" color={colors.mutedForeground} style={styles.eyebrow}>
            {t('Category details')}
          </Text>
          <Text size="3xl" weight="semibold" accessibilityRole="header">
            {category.name}
          </Text>
          <Text color={colors.mutedForeground}>{budget.name}</Text>
        </View>
        <ActionMenu
          name={category.name}
          actions={[
            { label: t('Edit'), icon: Pencil, onSelect: () => setFormOpen(true) },
            {
              label: t('Delete'),
              icon: Trash2,
              onSelect: () => {
                deleteMutation.reset();
                setDeleteOpen(true);
              },
            },
          ]}
        />
      </View>
      <SpendingSummary
        label={t('Category spent')}
        planned={category.plannedAmount}
        spent={category.spentAmount}
        remaining={Number(category.plannedAmount) - Number(category.spentAmount)}
        currency={budget.currency}
      />
      <CategoryFormDialog
        budgetId={budget.id}
        currency={budget.currency}
        category={category}
        open={formOpen}
        onClose={() => setFormOpen(false)}
      />
      <DeleteDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title={t('Delete category?')}
        description={`“${category.name}” ${t('will be removed from this budget together with all its expenses.')}`}
        confirmLabel={t('Delete category')}
        mutation={deleteMutation}
        errorFallback="Unable to delete category."
        onConfirm={() => deleteMutation.mutate(category.id)}
      />
    </Card>
  );
}

type CategoryExpensesProps = {
  budget: BudgetDetails;
  category: BudgetCategory;
  query: ReturnType<typeof useCategoryExpensesQuery>;
};

function CategoryExpenses({ budget, category, query }: CategoryExpensesProps) {
  const { t, language } = useTranslation();
  // The expense stays set while a dialog fades out, so its content does not change on the way.
  const [form, setForm] = useState<{ open: boolean; expense?: Expense }>({ open: false });
  const [deletion, setDeletion] = useState<{ open: boolean; expense?: Expense }>({ open: false });
  const closeForm = () => setForm((current) => ({ ...current, open: false }));
  const closeDeletion = () => setDeletion((current) => ({ ...current, open: false }));
  const deleteMutation = useDeleteExpenseMutation(budget.id, category.id, {
    onSuccess: closeDeletion,
  });

  return (
    <View style={styles.expenses}>
      <Text size="2xl" weight="semibold" accessibilityRole="header">
        {t('Expenses')}
      </Text>
      <Button title={t('Add expense')} icon={Plus} onPress={() => setForm({ open: true })} />
      <Card>
        {query.isPending ? (
          <LoadingState label={t('Loading expenses…')} />
        ) : !query.data ? (
          <ErrorState
            error={query.error}
            fallback="Unable to load expenses."
            onRetry={() => void query.refetch()}
          />
        ) : query.data.length === 0 ? (
          <EmptyState
            icon={ReceiptText}
            title={t('No expenses yet')}
            description={t('Expenses for this category will appear here once they are added.')}
          />
        ) : (
          query.data.map((expense, index) => (
            <View key={expense.id} style={index > 0 && styles.divider}>
              <ExpenseRow
                groupSlug={category.groupSlug}
                title={expense.note || t('Expense')}
                details={formatDate(expense.spentAt)}
              >
                <Text size="base" weight="semibold">
                  {formatMoney(expense.amount, budget.currency, language)}
                </Text>
                <ActionMenu
                  name={expense.note || formatDate(expense.spentAt)}
                  actions={[
                    {
                      label: t('Edit'),
                      icon: Pencil,
                      onSelect: () => setForm({ open: true, expense }),
                    },
                    {
                      label: t('Delete'),
                      icon: Trash2,
                      onSelect: () => {
                        deleteMutation.reset();
                        setDeletion({ open: true, expense });
                      },
                    },
                  ]}
                />
              </ExpenseRow>
            </View>
          ))
        )}
      </Card>
      <ExpenseFormDialog
        budget={budget}
        categoryId={category.id}
        expense={form.expense}
        open={form.open}
        onClose={closeForm}
      />
      <DeleteDialog
        open={deletion.open}
        onClose={closeDeletion}
        title={t('Delete expense?')}
        description={t('This expense will be permanently removed from the category.')}
        confirmLabel={t('Delete expense')}
        mutation={deleteMutation}
        errorFallback="Unable to delete expense."
        onConfirm={() => {
          if (deletion.expense) deleteMutation.mutate(deletion.expense.id);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { gap: 20, padding: 20, borderRadius: 16 },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  title: { flex: 1, gap: 4 },
  eyebrow: { textTransform: 'uppercase', letterSpacing: 2.2 },
  expenses: { gap: 16 },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
});
