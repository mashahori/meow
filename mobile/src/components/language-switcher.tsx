import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from '@/contexts/language-context';
import { colors } from '@/theme';
import { Text } from './ui/text';

export function LanguageSwitcher() {
  const { language, setLanguage, t } = useTranslation();

  return (
    <View
      style={styles.container}
      accessibilityRole="radiogroup"
      accessibilityLabel={t('Language')}
    >
      {(['ru', 'en'] as const).map((option) => {
        const selected = language === option;
        return (
          <Pressable
            key={option}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            hitSlop={6}
            onPress={() => setLanguage(option)}
            style={[styles.option, selected && { backgroundColor: colors.primary }]}
          >
            <Text
              size="xs"
              weight="semibold"
              color={selected ? colors.primaryForeground : colors.mutedForeground}
            >
              {option.toUpperCase()}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    gap: 4,
    padding: 4,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.card,
  },
  option: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6 },
});
