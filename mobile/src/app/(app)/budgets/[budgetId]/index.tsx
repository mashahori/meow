import { router, useLocalSearchParams } from 'expo-router';
import { CalendarDays, CircleDollarSign, Pencil, Plus, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { BudgetActions } from '@/components/budget-actions';
import { CategoryFormDialog } from '@/components/category-form-dialog';
import { CategoryGroupIcon } from '@/components/category-group-icon';
import { BackLink, Screen } from '@/components/screen';
import { SpendingSummary } from '@/components/spending-summary';
import { ActionMenu } from '@/components/ui/action-menu';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, EmptyState, ErrorState, IconTile, LoadingState } from '@/components/ui/card';
import { DeleteDialog } from '@/components/ui/dialog';
import { ProgressBar } from '@/components/ui/progress-bar';
import { Text } from '@/components/ui/text';
import { useTranslation } from '@/contexts/language-context';
import { useDeleteCategoryMutation } from '@/hooks/use-budget-categories';
import { useBudgetDetailsQuery } from '@/hooks/use-budgets';
import type { BudgetCategory, BudgetDetails } from '@/lib/budget-api';
import { formatDate } from '@/lib/date-format';
import { formatMoney } from '@/lib/number-format';
import { colors } from '@/theme';

export default function BudgetDetailsScreen() {
  const { t, language } = useTranslation();
  const { budgetId } = useLocalSearchParams<{ budgetId: string }>();
  const budgetQuery = useBudgetDetailsQuery(budgetId);
  const budget = budgetQuery.data;
  const isArchived = budget?.status === 'archived';
  const goToList = () => router.dismissTo(isArchived ? '/archived-budgets' : '/budgets');

  if (!budget) {
    return (
      <Screen>
        <BackLink label={t('All budgets')} onPress={goToList} />
        <Card>
          {budgetQuery.isPending ? (
            <LoadingState label={t('Loading budget…')} />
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
    <Screen onRefresh={budgetQuery.refetch}>
      <BackLink label={t(isArchived ? 'Budget archive' : 'All budgets')} onPress={goToList} />
      <Card style={styles.header}>
        <View style={styles.titleRow}>
          <View style={styles.title}>
            <Text weight="semibold" color={colors.mutedForeground} style={styles.eyebrow}>
              {t('Budget details')}
            </Text>
            <Text size="3xl" weight="semibold" accessibilityRole="header">
              {budget.name}
            </Text>
            <Badge
              label={t(budget.isActive ? 'Active' : isArchived ? 'Archived' : 'Inactive')}
              muted={!budget.isActive}
            />
          </View>
          <BudgetActions
            budget={budget}
            onCloned={(clonedBudget) =>
              router.push({
                pathname: '/budgets/[budgetId]',
                params: { budgetId: clonedBudget.id },
              })
            }
            onDeleted={goToList}
          />
        </View>
        <View>
          <Text color={colors.mutedForeground}>{t('Starting amount')}</Text>
          <Text size="2xl" weight="semibold">
            {formatMoney(budget.initialAmount, budget.currency, language)}
          </Text>
        </View>
        <View style={styles.period}>
          <CalendarDays size={20} color={colors.primary} />
          <View style={styles.shrink}>
            <Text color={colors.mutedForeground}>{t('Budget period')}</Text>
            <Text weight="medium">
              {formatDate(budget.startDate)} — {formatDate(budget.endDate)}
            </Text>
          </View>
        </View>
        <SpendingSummary
          label={t('Budget spent')}
          planned={budget.plannedAmount}
          spent={budget.spentAmount}
          remaining={budget.remainingAmount}
          currency={budget.currency}
        />
      </Card>
      <BudgetCategories budget={budget} />
    </Screen>
  );
}

function BudgetCategories({ budget }: { budget: BudgetDetails }) {
  const { t } = useTranslation();
  // The category stays set while a dialog fades out, so its text does not change on the way.
  const [form, setForm] = useState<{ open: boolean; category?: BudgetCategory }>({ open: false });
  const [deletion, setDeletion] = useState<{ open: boolean; category?: BudgetCategory }>({
    open: false,
  });
  const closeForm = () => setForm((current) => ({ ...current, open: false }));
  const closeDeletion = () => setDeletion((current) => ({ ...current, open: false }));
  const deleteMutation = useDeleteCategoryMutation(budget.id, { onSuccess: closeDeletion });

  return (
    <View style={styles.categories}>
      <Text size="2xl" weight="semibold" accessibilityRole="header">
        {t('Budget categories')}
      </Text>
      <Button title={t('Create category')} icon={Plus} onPress={() => setForm({ open: true })} />
      {budget.categories.length === 0 ? (
        <Card style={styles.dashed}>
          <EmptyState
            icon={CircleDollarSign}
            title={t('No categories yet')}
            description={t('Categories for this budget will appear here once they are added.')}
          />
        </Card>
      ) : (
        budget.categories.map((category) => (
          <CategoryCard
            key={category.id}
            budget={budget}
            category={category}
            onEdit={() => setForm({ open: true, category })}
            onDelete={() => {
              deleteMutation.reset();
              setDeletion({ open: true, category });
            }}
          />
        ))
      )}
      <CategoryFormDialog
        budgetId={budget.id}
        currency={budget.currency}
        category={form.category}
        open={form.open}
        onClose={closeForm}
      />
      <DeleteDialog
        open={deletion.open}
        onClose={closeDeletion}
        title={t('Delete category?')}
        description={`“${deletion.category?.name}” ${t('will be removed from this budget together with all its expenses.')}`}
        confirmLabel={t('Delete category')}
        mutation={deleteMutation}
        errorFallback="Unable to delete category."
        onConfirm={() => {
          if (deletion.category) deleteMutation.mutate(deletion.category.id);
        }}
      />
    </View>
  );
}

type CategoryCardProps = {
  budget: BudgetDetails;
  category: BudgetCategory;
  onEdit: () => void;
  onDelete: () => void;
};

function CategoryCard({ budget, category, onEdit, onDelete }: CategoryCardProps) {
  const { t, language } = useTranslation();

  return (
    <Card>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={`${t('Open expenses')} ${category.name}`}
        onPress={() =>
          router.push({
            pathname: '/budgets/[budgetId]/[categoryId]',
            params: { budgetId: budget.id, categoryId: category.id },
          })
        }
        style={({ pressed }) => [styles.category, pressed && { opacity: 0.7 }]}
      >
        <View style={styles.categoryHeader}>
          <IconTile>
            <CategoryGroupIcon groupSlug={category.groupSlug} />
          </IconTile>
          <View style={styles.categoryText}>
            <Text size="base" weight="semibold">
              {category.name}
            </Text>
            <Text color={colors.mutedForeground}>
              {t('Planned')}{' '}
              <Text weight="semibold">
                {formatMoney(category.plannedAmount, budget.currency, language)}
              </Text>
            </Text>
            <Text color={colors.mutedForeground}>
              {formatMoney(category.spentAmount, budget.currency, language)} {t('spent')}
            </Text>
          </View>
        </View>
        <ProgressBar
          label={`${category.name}: ${t('Spent')}`}
          spent={Number(category.spentAmount)}
          planned={Number(category.plannedAmount)}
        />
      </Pressable>
      <View style={styles.categoryActions}>
        <ActionMenu
          name={category.name}
          actions={[
            { label: t('Edit'), icon: Pencil, onSelect: onEdit },
            { label: t('Delete'), icon: Trash2, onSelect: onDelete },
          ]}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  header: { gap: 20, padding: 20, borderRadius: 16 },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  title: { flex: 1, gap: 8 },
  eyebrow: { textTransform: 'uppercase', letterSpacing: 2.2 },
  period: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: colors.muted,
  },
  shrink: { flexShrink: 1 },
  categories: { gap: 16 },
  dashed: { borderStyle: 'dashed', boxShadow: 'none' },
  category: { gap: 16, padding: 20 },
  categoryHeader: { flexDirection: 'row', gap: 12, paddingRight: 36 },
  categoryText: { flex: 1, gap: 2 },
  categoryActions: { position: 'absolute', top: 14, right: 12 },
});
