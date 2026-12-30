import { NunitoSans_400Regular } from '@expo-google-fonts/nunito-sans/400Regular';
import { NunitoSans_500Medium } from '@expo-google-fonts/nunito-sans/500Medium';
import { NunitoSans_600SemiBold } from '@expo-google-fonts/nunito-sans/600SemiBold';
import { NunitoSans_700Bold } from '@expo-google-fonts/nunito-sans/700Bold';
import { focusManager, QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { SplashScreen, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { AppState, Platform, StyleSheet, View } from 'react-native';
import { Snowfall } from '@/components/snowfall';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/card';
import { AuthProvider } from '@/contexts/auth-context';
import { LanguageProvider, useTranslation } from '@/contexts/language-context';
import { useAuth } from '@/hooks/use-auth';
import { createQueryClient } from '@/lib/query-client';
import { colors } from '@/theme';

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [queryClient] = useState(createQueryClient);
  const [fontsLoaded, fontError] = useFonts({
    NunitoSans_400Regular,
    NunitoSans_500Medium,
    NunitoSans_600SemiBold,
    NunitoSans_700Bold,
  });

  // Refresh stale data when the app returns to the foreground.
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const subscription = AppState.addEventListener('change', (status) =>
      focusManager.setFocused(status === 'active'),
    );
    return () => subscription.remove();
  }, []);

  if (!fontsLoaded && !fontError) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <AuthProvider>
          <StatusBar style="dark" />
          <RootNavigator />
          <Snowfall />
        </AuthProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}

function RootNavigator() {
  const { user, isLoading, isUnavailable } = useAuth();

  useEffect(() => {
    if (!isLoading) SplashScreen.hide();
  }, [isLoading]);

  if (isLoading) return null;
  if (isUnavailable) return <ConnectionError />;

  return (
    <Stack
      screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}
    >
      <Stack.Protected guard={user !== null}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>
      <Stack.Protected guard={user === null}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
    </Stack>
  );
}

function ConnectionError() {
  const { t } = useTranslation();
  const { retry, isRetrying } = useAuth();

  return (
    <View style={styles.connectionError}>
      <EmptyState
        title={t('No connection')}
        description={t('Unable to connect to the server. Please check that it is available.')}
      />
      <Button title={t('Try again')} loading={isRetrying} onPress={() => void retry()} />
    </View>
  );
}

const styles = StyleSheet.create({
  connectionError: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: colors.background,
  },
});
