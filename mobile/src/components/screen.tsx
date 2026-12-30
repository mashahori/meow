import { ArrowLeft, ArrowUp } from 'lucide-react-native';
import { useRef, useState, type ReactNode } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewInstance,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from '@/contexts/language-context';
import { colors } from '@/theme';
import { IconButton } from './ui/button';
import { Text } from './ui/text';

const SCROLL_TOP_THRESHOLD = 400;

type ScreenProps = {
  children: ReactNode;
  onRefresh?: () => Promise<unknown>;
};

export function Screen({ children, onRefresh }: ScreenProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const scrollView = useRef<ScrollViewInstance>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  const refresh = async () => {
    setRefreshing(true);
    try {
      await onRefresh?.();
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        ref={scrollView}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 32 }]}
        scrollEventThrottle={100}
        onScroll={({ nativeEvent }) =>
          setShowScrollTop(nativeEvent.contentOffset.y > SCROLL_TOP_THRESHOLD)
        }
        refreshControl={
          onRefresh ? (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => void refresh()}
              tintColor={colors.primary}
              colors={[colors.primary]}
            />
          ) : undefined
        }
      >
        {children}
      </ScrollView>
      {showScrollTop ? (
        <IconButton
          icon={ArrowUp}
          color={colors.mutedForeground}
          accessibilityLabel={t('Back to top')}
          onPress={() => scrollView.current?.scrollTo({ y: 0, animated: true })}
          style={[styles.scrollTop, { bottom: insets.bottom + 24 }]}
        />
      ) : null}
    </View>
  );
}

export function PageHeader({ title, description }: { title: string; description: string }) {
  return (
    <View style={styles.pageHeader}>
      <Text size="3xl" weight="semibold" accessibilityRole="header">
        {title}
      </Text>
      <Text color={colors.mutedForeground}>{description}</Text>
    </View>
  );
}

export function BackLink({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="link" hitSlop={10} onPress={onPress} style={styles.backLink}>
      <ArrowLeft size={16} color={colors.mutedForeground} />
      <Text weight="medium" color={colors.mutedForeground} numberOfLines={1} style={styles.shrink}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { width: '100%', maxWidth: 720, alignSelf: 'center', padding: 20, gap: 24 },
  pageHeader: { gap: 8 },
  backLink: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: 8 },
  shrink: { flexShrink: 1 },
  scrollTop: {
    position: 'absolute',
    right: 24,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.card,
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.18)',
  },
});
