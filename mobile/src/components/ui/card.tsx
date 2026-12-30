import type { LucideIcon } from 'lucide-react-native';
import { ActivityIndicator, StyleSheet, View, type ViewProps } from 'react-native';
import { useTranslation } from '@/contexts/language-context';
import { getErrorMessage } from '@/lib/error-message';
import { colors } from '@/theme';
import { Button } from './button';
import { Text } from './text';

export function Card({ style, ...props }: ViewProps) {
  return <View style={[styles.card, style]} {...props} />;
}

export function LoadingState({ label }: { label: string }) {
  return (
    <View style={[styles.state, styles.loading]} accessibilityLiveRegion="polite">
      <ActivityIndicator color={colors.primary} />
      <Text weight="medium" color={colors.mutedForeground}>
        {label}
      </Text>
    </View>
  );
}

type ErrorStateProps = {
  error: unknown;
  fallback: string;
  onRetry?: () => void;
};

export function ErrorState({ error, fallback, onRetry }: ErrorStateProps) {
  const { t } = useTranslation();

  return (
    <View style={styles.state}>
      <Text
        weight="medium"
        color={colors.destructive}
        accessibilityRole="alert"
        style={styles.centered}
      >
        {getErrorMessage(error, t, fallback)}
      </Text>
      {onRetry ? (
        <Button title={t('Try again')} variant="outline" size="sm" onPress={onRetry} />
      ) : null}
    </View>
  );
}

type EmptyStateProps = {
  icon?: LucideIcon;
  title: string;
  description: string;
};

export function EmptyState({ icon: Icon, title, description }: EmptyStateProps) {
  return (
    <View style={styles.state}>
      {Icon ? <Icon size={36} color={colors.mutedForeground} /> : null}
      <Text size="xl" weight="semibold" style={styles.centered}>
        {title}
      </Text>
      <Text color={colors.mutedForeground} style={styles.centered}>
        {description}
      </Text>
    </View>
  );
}

export function IconTile({ children }: ViewProps) {
  return <View style={styles.tile}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: colors.card,
    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
  },
  state: {
    minHeight: 160,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 24,
    paddingVertical: 32,
  },
  loading: { flexDirection: 'row' },
  centered: { textAlign: 'center' },
  tile: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: colors.muted,
  },
});
