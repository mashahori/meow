import { StyleSheet, View } from 'react-native';
import { useTranslation } from '@/contexts/language-context';
import type { Budget } from '@/lib/budget-api';
import { formatMoney } from '@/lib/number-format';
import { colors } from '@/theme';
import { ProgressBar } from './ui/progress-bar';
import { Text } from './ui/text';

type SpendingSummaryProps = {
  label: string;
  planned: string;
  spent: string;
  remaining: string | number;
  currency: Budget['currency'];
};

export function SpendingSummary({
  label,
  planned,
  spent,
  remaining,
  currency,
}: SpendingSummaryProps) {
  const { t, language } = useTranslation();
  const items = [
    { title: t('Planned'), amount: planned },
    { title: t('Spent'), amount: spent },
    { title: t('Remaining'), amount: remaining },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.items}>
        {items.map(({ title, amount }) => (
          <View key={title} style={styles.item}>
            <Text color={colors.mutedForeground}>{title}</Text>
            <Text size="2xl" weight="semibold" numberOfLines={1} adjustsFontSizeToFit>
              {formatMoney(amount, currency, language)}
            </Text>
          </View>
        ))}
      </View>
      <ProgressBar label={label} spent={Number(spent)} planned={Number(planned)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 20, paddingTop: 20, borderTopWidth: 1, borderTopColor: colors.border },
  items: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 16 },
  item: { width: '50%', gap: 2, paddingRight: 12 },
});
