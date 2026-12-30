import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from '@/contexts/language-context';
import type { useBudgetsQuery } from '@/hooks/use-budgets';
import type { Budget } from '@/lib/budget-api';
import { BudgetCard } from './budget-card';
import { Card, EmptyState, ErrorState, LoadingState } from './ui/card';

type BudgetListProps = {
  query: ReturnType<typeof useBudgetsQuery>;
  filter: (budget: Budget) => boolean;
  empty: { icon?: LucideIcon; title: string; description: string };
};

export function BudgetList({ query, filter, empty }: BudgetListProps) {
  const { t } = useTranslation();

  if (query.isPending) {
    return (
      <Card>
        <LoadingState label={t('Loading budgets…')} />
      </Card>
    );
  }

  if (!query.data) {
    return (
      <Card>
        <ErrorState
          error={query.error}
          fallback="Unable to load budgets."
          onRetry={() => void query.refetch()}
        />
      </Card>
    );
  }

  const budgets = query.data.filter(filter);
  if (budgets.length === 0) {
    return (
      <Card>
        <EmptyState {...empty} />
      </Card>
    );
  }

  return (
    <View style={styles.list}>
      {budgets.map((budget) => (
        <BudgetCard key={budget.id} budget={budget} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({ list: { gap: 16 } });
