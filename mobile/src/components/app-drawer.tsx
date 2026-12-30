import { router, usePathname } from 'expo-router';
import {
  Archive,
  ChartNoAxesColumn,
  Layers3,
  LayoutDashboard,
  LogOut,
  WalletCards,
  type LucideIcon,
} from 'lucide-react-native';
import { useEffect, useState } from 'react';
import {
  Animated,
  BackHandler,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from '@/contexts/language-context';
import { useAuth } from '@/hooks/use-auth';
import { getErrorMessage } from '@/lib/error-message';
import { colors } from '@/theme';
import { LanguageSwitcher } from './language-switcher';
import { FormError } from './ui/dialog';
import { Text } from './ui/text';

const DRAWER_WIDTH = 288;

const navigation = [
  { title: 'Dashboard', url: '/', icon: LayoutDashboard },
  { title: 'Budgets', url: '/budgets', icon: WalletCards },
  { title: 'Budget archive', url: '/archived-budgets', icon: Archive },
  { title: 'Statistics', url: '/statistics', icon: ChartNoAxesColumn },
] as const;

type DrawerProps = { open: boolean; onClose: () => void };

export function AppDrawer({ open, onClose }: DrawerProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const [progress] = useState(() => new Animated.Value(0));
  // Keeps the drawer mounted until the closing animation ends.
  const [visible, setVisible] = useState(open);
  if (open && !visible) setVisible(true);

  useEffect(() => {
    const animation = Animated.timing(progress, {
      toValue: open ? 1 : 0,
      duration: 200,
      useNativeDriver: Platform.OS !== 'web',
    });
    animation.start(({ finished }) => {
      if (finished && !open) setVisible(false);
    });
    return () => animation.stop();
  }, [open, progress]);

  useEffect(() => {
    if (!open) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => subscription.remove();
  }, [open, onClose]);

  if (!visible) return null;

  const translateX = progress.interpolate({ inputRange: [0, 1], outputRange: [-DRAWER_WIDTH, 0] });

  return (
    <View style={styles.overlay}>
      <Animated.View style={[styles.backdrop, { opacity: progress }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('Close')}
          style={styles.fill}
          onPress={onClose}
        />
      </Animated.View>
      <Animated.View
        accessibilityViewIsModal
        style={[
          styles.drawer,
          { paddingTop: insets.top, paddingBottom: insets.bottom, transform: [{ translateX }] },
        ]}
      >
        <DrawerContent onClose={onClose} />
      </Animated.View>
    </View>
  );
}

function DrawerContent({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation();
  const { user, signOut } = useAuth();
  const pathname = usePathname();
  const [signOutError, setSignOutError] = useState<unknown>(null);
  const [signingOut, setSigningOut] = useState(false);

  const open = (url: (typeof navigation)[number]['url']) => {
    onClose();
    if (pathname === url) return;
    // The dashboard stays at the bottom of the stack, so "back" from any section leads to it.
    if (pathname === '/') router.push(url);
    else router.dismissTo(url);
  };

  const handleSignOut = async () => {
    setSignOutError(null);
    setSigningOut(true);
    try {
      await signOut();
    } catch (error) {
      setSignOutError(error);
      setSigningOut(false);
    }
  };

  return (
    <>
      <View style={styles.brand}>
        <View style={styles.logo}>
          <Layers3 size={19} color={colors.primaryForeground} />
        </View>
        <Text size="base" weight="bold">
          Meow budget
        </Text>
      </View>
      <ScrollView contentContainerStyle={styles.navigation}>
        {navigation.map(({ title, url, icon }) => (
          <DrawerItem
            key={url}
            title={t(title)}
            icon={icon}
            active={pathname === url || (url !== '/' && pathname.startsWith(`${url}/`))}
            onPress={() => open(url)}
          />
        ))}
      </ScrollView>
      <View style={styles.footer}>
        <LanguageSwitcher />
        <Text color={colors.mutedForeground} numberOfLines={1} style={styles.email}>
          {user?.email}
        </Text>
        <DrawerItem
          title={t('Sign out')}
          icon={LogOut}
          disabled={signingOut}
          onPress={() => void handleSignOut()}
        />
        {signOutError ? (
          <FormError message={getErrorMessage(signOutError, t, 'Unable to sign out.')} />
        ) : null}
      </View>
    </>
  );
}

type DrawerItemProps = {
  title: string;
  icon: LucideIcon;
  active?: boolean;
  disabled?: boolean;
  onPress: () => void;
};

function DrawerItem({ title, icon: Icon, active = false, disabled, onPress }: DrawerItemProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.item,
        (active || pressed) && { backgroundColor: colors.accent },
        disabled && { opacity: 0.5 },
      ]}
    >
      <Icon size={18} color={colors.foreground} />
      <Text weight={active ? 'semibold' : 'regular'}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFill, zIndex: 10 },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: colors.backdrop },
  fill: { flex: 1 },
  drawer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: DRAWER_WIDTH,
    backgroundColor: colors.card,
    boxShadow: '0 0 24px rgba(0, 0, 0, 0.12)',
  },
  brand: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  logo: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
    backgroundColor: colors.primary,
  },
  navigation: { gap: 4, paddingHorizontal: 12, paddingVertical: 16 },
  item: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  footer: { gap: 8, padding: 16, borderTopWidth: 1, borderTopColor: colors.border },
  email: { paddingHorizontal: 12, paddingTop: 4 },
});
