import { Link, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts } from '@/theme';
import { LanguageSwitcher } from './language-switcher';
import { Text } from './ui/text';

type AuthScreenProps = {
  eyebrow: string;
  title: string;
  description?: string;
  children: ReactNode;
};

export function AuthScreen({ eyebrow, title, description, children }: AuthScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.screen}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 },
        ]}
      >
        <View style={styles.card}>
          <View style={styles.language}>
            <LanguageSwitcher />
          </View>
          <View style={styles.header}>
            <Text weight="semibold" color={colors.mutedForeground} style={styles.eyebrow}>
              {eyebrow}
            </Text>
            <Text size="4xl" weight="semibold" accessibilityRole="header">
              {title}
            </Text>
            {description ? <Text color={colors.mutedForeground}>{description}</Text> : null}
          </View>
          {children}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

type AuthFooterProps = { question: string; action: string; href: Href };

export function AuthFooter({ question, action, href }: AuthFooterProps) {
  return (
    <View style={styles.footer}>
      <Text color={colors.mutedForeground}>{question}</Text>
      <Link href={href} replace style={styles.link}>
        {action}
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 16 },
  card: {
    width: '100%',
    maxWidth: 448,
    alignSelf: 'center',
    gap: 20,
    paddingHorizontal: 24,
    paddingVertical: 32,
    borderRadius: 32,
    backgroundColor: colors.card,
    boxShadow: '0 12px 40px -16px rgba(0, 0, 0, 0.14)',
  },
  language: { flexDirection: 'row', justifyContent: 'flex-end' },
  header: { gap: 12, marginBottom: 8 },
  eyebrow: { textTransform: 'uppercase', letterSpacing: 2.2 },
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
    marginTop: 12,
  },
  link: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    lineHeight: 20,
    color: colors.primary,
  },
});
