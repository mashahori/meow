import { router } from 'expo-router';
import { WalletCards } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from '@/contexts/language-context';
import type { Budget } from '@/lib/budget-api';
import { formatDate } from '@/lib/date-format';
import { colors } from '@/theme';
import { BudgetActions } from './budget-actions';
import { Badge } from './ui/badge';
import { Card, IconTile } from './ui/card';
import { Text } from './ui/text';

export function BudgetCard({ budget }: { budget: Budget }) {
  const { t } = useTranslation();

  return (
    <Card>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={budget.name}
        onPress={() =>
          router.push({ pathname: '/budgets/[budgetId]', params: { budgetId: budget.id } })
        }
        style={({ pressed }) => [styles.link, pressed && { opacity: 0.7 }]}
      >
        <View style={styles.header}>
          <IconTile>
            <WalletCards size={20} color={colors.primary} />
          </IconTile>
          <View style={styles.title}>
            <Text size="xl" weight="semibold">
              {budget.name}
            </Text>
            {budget.isActive ? (
              <Badge label={t('Active')} />
            ) : budget.status === 'archived' ? (
              <Badge label={t('Archived')} muted />
            ) : null}
          </View>
        </View>
        <View style={styles.dates}>
          <View style={styles.date}>
            <Text color={colors.mutedForeground}>{t('Start date')}</Text>
            <Text weight="medium">{formatDate(budget.startDate)}</Text>
          </View>
          <View style={styles.date}>
            <Text color={colors.mutedForeground}>{t('End date')}</Text>
            <Text weight="medium">{formatDate(budget.endDate)}</Text>
          </View>
        </View>
      </Pressable>
      <View style={styles.actions}>
        <BudgetActions budget={budget} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  link: { gap: 24, padding: 20 },
  header: { flexDirection: 'row', gap: 12, paddingRight: 36 },
  title: { flex: 1, gap: 8 },
  dates: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  date: { flexShrink: 1 },
  actions: { position: 'absolute', top: 14, right: 12 },
});
