import { Archive } from 'lucide-react-native';
import { BudgetList } from '@/components/budget-list';
import { PageHeader, Screen } from '@/components/screen';
import { useTranslation } from '@/contexts/language-context';
import { useBudgetsQuery } from '@/hooks/use-budgets';

export default function ArchivedBudgetsScreen() {
  const { t } = useTranslation();
  const budgetsQuery = useBudgetsQuery();

  return (
    <Screen onRefresh={budgetsQuery.refetch}>
      <PageHeader
        title={t('Budget archive')}
        description={t('Budgets you have moved to the archive.')}
      />
      <BudgetList
        query={budgetsQuery}
        filter={(budget) => budget.status === 'archived'}
        empty={{
          icon: Archive,
          title: t('No archived budgets'),
          description: t('Budgets moved to the archive will appear here.'),
        }}
      />
    </Screen>
  );
}
