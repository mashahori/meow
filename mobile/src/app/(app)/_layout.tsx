import { Stack } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppDrawer } from '@/components/app-drawer';
import { AppHeader } from '@/components/app-header';
import { colors } from '@/theme';

export const unstable_settings = { anchor: 'index' };

export default function AppLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <View style={styles.container}>
      <AppHeader onOpenMenu={() => setDrawerOpen(true)} />
      <Stack
        screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}
      />
      <AppDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
});
