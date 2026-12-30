import {
  CalendarDays,
  ChartNoAxesColumn,
  ChevronLeft,
  ChevronRight,
  Receipt,
  Star,
  Wallet,
  type LucideIcon,
} from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { DailyChart } from '@/components/charts/daily-chart';
import { DonutChart } from '@/components/charts/donut-chart';
import { PlanChart } from '@/components/charts/plan-chart';
import { PageHeader, Screen } from '@/components/screen';
import { Button, IconButton } from '@/components/ui/button';
import { Card, EmptyState, ErrorState, IconTile, LoadingState } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import { useTranslation } from '@/contexts/language-context';
import { useStatisticsQuery } from '@/hooks/use-statistics';
import { formatMonthLabel, getCurrentMonth, shiftMonth } from '@/lib/calendar';
import { getCategoryGroupName } from '@/lib/category-groups';
import { formatDate } from '@/lib/date-format';
import { formatMoney, formatPercent } from '@/lib/number-format';
import type { CurrencyStatistics } from '@/lib/statistics-api';
import { chartColors, colors } from '@/theme';

export default function StatisticsScreen() {
  const { t, language } = useTranslation();
  const currentMonth = getCurrentMonth();
  const [month, setMonth] = useState(currentMonth);
  const [selectedCurrency, setSelectedCurrency] = useState<string>();
  const statisticsQuery = useStatisticsQuery(month);
  const currencies = statisticsQuery.data?.currencies ?? [];
  const stats = currencies.find((item) => item.currency === selectedCurrency) ?? currencies[0];

  return (
    <Screen onRefresh={statisticsQuery.refetch}>
      <PageHeader
        title={t('Statistics')}
        description={t('Expenses across all your budgets for the selected month.')}
      />
      <Card style={styles.monthSwitcher}>
        <IconButton
          icon={ChevronLeft}
          accessibilityLabel={t('Previous month')}
          onPress={() => setMonth((current) => shiftMonth(current, -1))}
        />
        <Text weight="medium" accessibilityLiveRegion="polite">
          {formatMonthLabel(month, language)}
        </Text>
        <IconButton
          icon={ChevronRight}
          accessibilityLabel={t('Next month')}
          disabled={month >= currentMonth}
          onPress={() => setMonth((current) => shiftMonth(current, 1))}
        />
      </Card>
      {statisticsQuery.isPending ? (
        <Card>
          <LoadingState label={t('Loading statistics…')} />
        </Card>
      ) : !statisticsQuery.data ? (
        <Card>
          <ErrorState
            error={statisticsQuery.error}
            fallback="Unable to load statistics."
            onRetry={() => void statisticsQuery.refetch()}
          />
        </Card>
      ) : !stats ? (
        <Card>
          <EmptyState
            icon={ChartNoAxesColumn}
            title={t('No expenses for this month')}
            description={t(
              'Expenses from all your budgets for the selected month will appear here.',
            )}
          />
        </Card>
      ) : (
        <>
          {currencies.length > 1 ? (
            <View style={styles.currencies} accessibilityLabel={t('Currency')}>
              {currencies.map(({ currency }) => (
                <Button
                  key={currency}
                  title={currency}
                  size="sm"
                  variant={currency === stats.currency ? 'default' : 'outline'}
                  selected={currency === stats.currency}
                  onPress={() => setSelectedCurrency(currency)}
                />
              ))}
            </View>
          ) : null}
          <StatisticsContent key={`${month}-${stats.currency}`} stats={stats} />
        </>
      )}
    </Screen>
  );
}

function StatisticsContent({ stats }: { stats: CurrencyStatistics }) {
  const { t, language } = useTranslation();
  const formatAmount = (amount: string | number) => formatMoney(amount, stats.currency, language);
  const getGroupName = (slug: string | null) => t(slug ? getCategoryGroupName(slug) : 'Other');
  const largestExpense = stats.topExpenses[0];
  const groups = stats.groups.map((group, index) => ({
    key: group.slug ?? 'other',
    name: getGroupName(group.slug),
    value: Number(group.amount),
    percent: group.sharePercent,
    color: chartColors.groups[index % chartColors.groups.length],
  }));

  return (
    <>
      <Card style={styles.total}>
        <View style={styles.flex}>
          <Text color={colors.mutedForeground}>{t('Spent for the month')}</Text>
          <Text size="4xl" weight="semibold" numberOfLines={1} adjustsFontSizeToFit>
            {formatAmount(stats.summary.totalAmount)}
          </Text>
        </View>
        <IconTile>
          <Wallet size={22} color={colors.primary} />
        </IconTile>
      </Card>

      <StatCard
        icon={CalendarDays}
        label={t('On average per day')}
        value={formatAmount(stats.summary.averagePerDay)}
      />
      <StatCard
        icon={Receipt}
        label={t('Total expenses')}
        value={String(stats.summary.expenseCount)}
      />
      <StatCard
        icon={Star}
        label={t('Largest expense')}
        value={largestExpense ? formatAmount(largestExpense.amount) : '—'}
        hint={largestExpense?.categoryName}
      />

      <Section title={t('Share of expenses')}>
        <DonutChart data={groups}>
          <Text size="lg" weight="semibold" numberOfLines={1} adjustsFontSizeToFit>
            {formatAmount(stats.summary.totalAmount)}
          </Text>
          <Text size="xs">{t('total')}</Text>
        </DonutChart>
        <View style={styles.legend}>
          {groups.map((group) => (
            <View key={group.key} style={styles.legendRow}>
              <LegendLabel color={group.color} label={group.name} />
              <Text color={colors.mutedForeground}>{formatPercent(group.percent, language)}</Text>
            </View>
          ))}
        </View>
      </Section>

      <Section title={t('Expenses by groups')}>
        <View>
          {groups.map((group, index) => (
            <View key={group.key} style={[styles.listRow, index > 0 && styles.divider]}>
              <LegendLabel color={group.color} label={group.name} />
              <Text weight="semibold">{formatAmount(group.value)}</Text>
            </View>
          ))}
        </View>
      </Section>

      <Section title={t('Expenses by days')}>
        <DailyChart
          data={stats.daily.map(({ date, amount }) => ({ date, amount: Number(amount) }))}
          formatAmount={formatAmount}
        />
      </Section>

      <Section title={t('Top large expenses')}>
        <View>
          {stats.topExpenses.map((expense, index) => (
            <View key={expense.id} style={[styles.listRow, index > 0 && styles.divider]}>
              <View style={styles.flex}>
                <Text weight="semibold" numberOfLines={1}>
                  {expense.note || t('Expense')}
                </Text>
                <Text size="xs" color={colors.mutedForeground} numberOfLines={1}>
                  {formatDate(expense.spentAt)} · {expense.categoryName}
                </Text>
              </View>
              <Text weight="semibold">{formatAmount(expense.amount)}</Text>
            </View>
          ))}
        </View>
      </Section>

      <Section title={t('Plan and actual by groups')}>
        <View style={styles.planLegend}>
          <LegendLabel color={chartColors.plan} label={t('Plan')} />
          <LegendLabel color={chartColors.actual} label={t('Actual')} />
          <LegendLabel color={chartColors.overPlan} label={t('Over plan')} />
        </View>
        <PlanChart
          data={stats.groupPlans.map((group) => ({
            key: group.slug ?? 'other',
            name: getGroupName(group.slug),
            planned: Number(group.plannedAmount),
            spent: Number(group.spentAmount),
          }))}
          formatAmount={formatAmount}
        />
      </Section>
    </>
  );
}

type StatCardProps = { icon: LucideIcon; label: string; value: string; hint?: string };

function StatCard({ icon: Icon, label, value, hint }: StatCardProps) {
  return (
    <Card style={styles.stat}>
      <IconTile>
        <Icon size={18} color={colors.primary} />
      </IconTile>
      <View style={styles.flex}>
        <Text color={colors.mutedForeground}>{label}</Text>
        <Text size="2xl" weight="semibold">
          {value}
          {hint ? (
            <Text weight="medium" color={colors.mutedForeground}>
              {'  '}· {hint}
            </Text>
          ) : null}
        </Text>
      </View>
    </Card>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card style={styles.section}>
      <Text size="lg" weight="semibold" accessibilityRole="header">
        {title}
      </Text>
      {children}
    </Card>
  );
}

function LegendLabel({ color, label }: { color: string; label: string }) {
  return (
    <View style={styles.legendLabel}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={styles.shrink}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  shrink: { flexShrink: 1 },
  monthSwitcher: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 4,
  },
  currencies: { flexDirection: 'row', gap: 8 },
  total: { flexDirection: 'row', gap: 16, padding: 20, borderRadius: 16 },
  stat: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 20 },
  section: { gap: 16, padding: 20 },
  legend: { gap: 8 },
  legendRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 16 },
  legendLabel: { flexDirection: 'row', alignItems: 'center', flexShrink: 1, gap: 8 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    paddingVertical: 12,
  },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
  planLegend: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
});
