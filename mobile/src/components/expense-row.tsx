import { ReceiptText } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { colors } from '@/theme';
import { CategoryGroupIcon } from './category-group-icon';
import { IconTile } from './ui/card';
import { Text } from './ui/text';

type ExpenseRowProps = {
  groupSlug: string | null;
  title: string;
  details: string;
  children: ReactNode;
};

export function ExpenseRow({ groupSlug, title, details, children }: ExpenseRowProps) {
  return (
    <View style={styles.row}>
      <IconTile>
        <CategoryGroupIcon groupSlug={groupSlug} fallback={ReceiptText} />
      </IconTile>
      <View style={styles.text}>
        <Text weight="semibold" numberOfLines={1}>
          {title}
        </Text>
        <Text size="xs" color={colors.mutedForeground} numberOfLines={1}>
          {details}
        </Text>
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  text: { flex: 1, minWidth: 0, gap: 2 },
});
