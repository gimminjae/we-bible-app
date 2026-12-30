import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider, usePathname } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import 'react-native-reanimated';
import 'react-native-url-polyfill/auto';

import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';
import { ThemeVerseNotificationSync } from '@/components/theme-verse-notification-sync';
import { AppSettingsProvider, useAppSettings } from '@/contexts/app-settings';
import { appColors, featureColors } from '@/constants/app-design';
import { AuthProvider, useAuth } from '@/contexts/auth-context';
import { ToastProvider } from '@/contexts/toast-context';
import '@/global.css';
import { dismissNavigationAd, recordRoute, startNavigationAds } from '@/lib/navigation-ads';
import type { PreparedNativeAd } from '@/lib/native-ad';
import { NativeAdModal } from '@/components/ads/native-ad-modal';
import { useI18n } from '@/utils/i18n';

const queryClient = new QueryClient();

export const unstable_settings = {
  anchor: '(tabs)',
};

function NavigationAdHost() {
  const [card, setCard] = useState<PreparedNativeAd | null>(null);
  const { t } = useI18n();
  const pathname = usePathname();
  useEffect(() => startNavigationAds(setCard), []);
  useEffect(() => { recordRoute(pathname); }, [pathname]);

  return card ? (
    <NativeAdModal title={t('common.advertisement')} prepared={card} onClose={dismissNavigationAd} />
  ) : null;
}

function RootLayoutContent() {
  const { t } = useI18n();
  const { theme } = useAppSettings();
  const { currentUser, dataUserId } = useAuth();
  const ready = !!currentUser && currentUser.id === dataUserId;
  const navigationTheme = {
    ...(theme === 'dark' ? DarkTheme : DefaultTheme),
    colors: {
      ...(theme === 'dark' ? DarkTheme.colors : DefaultTheme.colors),
      primary: featureColors.bible[theme].ink,
      background: appColors[theme].background,
      card: appColors[theme].surface,
      text: appColors[theme].text,
      border: appColors[theme].border,
    },
  };

  return (
    <GluestackUIProvider mode={theme}>
      <ThemeProvider value={navigationTheme}>
        <ToastProvider>
          <Stack>
            <Stack.Protected guard={!ready}>
              <Stack.Screen name="login" options={{ headerShown: false }} />
            </Stack.Protected>
            <Stack.Protected guard={ready}>
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              <Stack.Screen name="church-reading" options={{ headerShown: false, gestureEnabled: false }} />
              <Stack.Screen name="native-reader" options={{ headerShown: false, title: t('common.readerTitle') }} />
              <Stack.Screen name="modal" options={{ presentation: 'modal', title: t('common.modalTitle') }} />
            </Stack.Protected>
            <Stack.Screen name="auth/callback" options={{ headerShown: false }} />
          </Stack>
          {ready && <NavigationAdHost />}
        </ToastProvider>
        <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
      </ThemeProvider>
    </GluestackUIProvider>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <SQLiteProvider databaseName="we-bible.db">
          <AppSettingsProvider>
            <AuthProvider>
              <ThemeVerseNotificationSync />
              <RootLayoutContent />
            </AuthProvider>
          </AppSettingsProvider>
        </SQLiteProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
