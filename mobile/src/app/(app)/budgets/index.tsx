import { CalendarDays } from 'lucide-react-native';
import { CreateBudgetButton } from '@/components/budget-form-dialog';
import { BudgetList } from '@/components/budget-list';
import { PageHeader, Screen } from '@/components/screen';
import { useTranslation } from '@/contexts/language-context';
import { useBudgetsQuery } from '@/hooks/use-budgets';

export default function BudgetsScreen() {
  const { t } = useTranslation();
  const budgetsQuery = useBudgetsQuery();

  return (
    <Screen onRefresh={budgetsQuery.refetch}>
      <PageHeader title={t('Budgets')} description={t('Plan and control your expenses.')} />
      <CreateBudgetButton />
      <BudgetList
        query={budgetsQuery}
        filter={(budget) => budget.status === 'active'}
        empty={{
          icon: CalendarDays,
          title: t('No budgets yet'),
          description: t('Your budgets will appear here once they are created.'),
        }}
      />
    </Screen>
  );
}
