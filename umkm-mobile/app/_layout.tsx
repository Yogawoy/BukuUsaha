import '../global.css';

import React, { useEffect, useState } from 'react';
import {
  Appearance,
  Platform,
  StatusBar as RNStatusBar,
  StyleSheet,
  View,
} from 'react-native';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from '@expo-google-fonts/inter';
import { QueryClientProvider, useQueryClient } from '@tanstack/react-query';
import {
  DefaultTheme,
  Stack,
  ThemeProvider,
  useRootNavigationState,
  useRouter,
  useSegments,
  type Theme,
} from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { colorScheme } from 'nativewind';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useBusinesses } from '../features/businesses/hooks';
import { queryClient } from '../lib/queryClient';
import { RepositoryError } from '../lib/repository';
import { COLORS } from '../lib/tokens';
import { useAuthStore } from '../stores/useAuthStore';
import { useBusinessStore } from '../stores/useBusinessStore';

function enforceLightColorScheme() {
  if (
    Platform.OS !== 'web' &&
    typeof Appearance?.setColorScheme === 'function'
  ) {
    try {
      Appearance.setColorScheme('light');
    } catch {
      // Ignore if platform blocks runtime Appearance override
    }
  }

  if (typeof colorScheme?.set === 'function') {
    try {
      colorScheme.set('light');
    } catch {
      // Ignore if colorScheme observable is not yet ready
    }
  }

  if (Platform.OS === 'android') {
    RNStatusBar.setBarStyle('dark-content');
  }

  if (Platform.OS !== 'web') {
    SystemUI.setBackgroundColorAsync('#F6F8F9').catch(() => {
      // Ignore if host environment blocks SystemUI background override
    });
  }
}

enforceLightColorScheme();

const AppLightTheme: Theme = {
  ...DefaultTheme,
  dark: false,
  colors: {
    ...DefaultTheme.colors,
    primary: '#0B6B4F',
    background: '#F6F8F9',
    card: '#FFFFFF',
    text: '#0F172A',
    border: '#E2E8F0',
    notification: '#DC2626',
  },
};

SplashScreen.preventAutoHideAsync().catch(() => {
  // Ignore error if splash screen is already prevented on fast refresh
});

function AuthBusinessGuard() {
  const router = useRouter();
  const segments = useSegments();
  const rootNavigationState = useRootNavigationState();
  const qc = useQueryClient();

  const token = useAuthStore((state) => state.token);
  const isAuthHydrated = useAuthStore((state) => state.isHydrated);
  const clearSession = useAuthStore((state) => state.clearSession);

  const activeBusinessId = useBusinessStore((state) => state.activeBusinessId);
  const isBusinessHydrated = useBusinessStore((state) => state.isHydrated);
  const setActiveBusinessId = useBusinessStore((state) => state.setActiveBusinessId);
  const clearActiveBusiness = useBusinessStore((state) => state.clearActiveBusiness);

  const businessesQuery = useBusinesses();

  useEffect(() => {
    if (!isAuthHydrated || !isBusinessHydrated || !rootNavigationState?.key) {
      return;
    }

    const topSegment = segments[0];
    const inAuthGroup = topSegment === '(auth)';
    const inOnboardingGroup = topSegment === '(onboarding)';
    const isRootIndex = !topSegment;

    if (!token) {
      if (!inAuthGroup) {
        router.replace('/(auth)/welcome');
      }
      return;
    }

    if (
      businessesQuery.isError &&
      businessesQuery.error instanceof RepositoryError &&
      businessesQuery.error.status === 401
    ) {
      Promise.all([clearSession(), clearActiveBusiness()])
        .then(() => {
          qc.clear();
        })
        .catch(() => {});
      return;
    }

    if (businessesQuery.isPending || !businessesQuery.data) {
      return;
    }

    const businesses = businessesQuery.data;

    if (businesses.length === 0) {
      if (activeBusinessId !== null) {
        void setActiveBusinessId(null);
      }
      if (!inOnboardingGroup) {
        router.replace('/(onboarding)/create-business');
      }
      return;
    }

    const hasValidActiveBusiness = Boolean(
      activeBusinessId && businesses.some((item) => item.id === activeBusinessId)
    );

    if (!hasValidActiveBusiness) {
      void setActiveBusinessId(businesses[0].id);
    }

    if (inAuthGroup || inOnboardingGroup || isRootIndex) {
      router.replace('/(tabs)');
    }
  }, [
    isAuthHydrated,
    isBusinessHydrated,
    rootNavigationState?.key,
    token,
    segments,
    businessesQuery.isPending,
    businessesQuery.isError,
    businessesQuery.error,
    businessesQuery.data,
    activeBusinessId,
    router,
    setActiveBusinessId,
    clearSession,
    clearActiveBusiness,
    qc,
  ]);

  return null;
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });
  const [startupTimedOut, setStartupTimedOut] = useState(false);

  const isAuthHydrated = useAuthStore((state) => state.isHydrated);
  const isBusinessHydrated = useBusinessStore((state) => state.isHydrated);

  useEffect(() => {
    enforceLightColorScheme();

    Promise.all([
      useAuthStore.getState().hydrate(),
      useBusinessStore.getState().hydrate(),
    ]).catch(() => {
      // Store hydration internally handles fallback states
    });

    const fallbackTimer = setTimeout(() => {
      setStartupTimedOut(true);
    }, 2500);

    return () => clearTimeout(fallbackTimer);
  }, []);

  const isFontsReady = fontsLoaded || Boolean(fontError);
  const isAppReady =
    (isFontsReady && isAuthHydrated && isBusinessHydrated) || startupTimedOut;

  useEffect(() => {
    if (isAppReady) {
      SplashScreen.hideAsync().catch(() => {
        // Ignore error if splash screen is already hidden
      });
    }
  }, [isAppReady]);

  return (
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider style={styles.rootSurface}>
        <ThemeProvider value={AppLightTheme}>
          <View style={styles.rootSurface}>
            <StatusBar style="dark" />
            <AuthBusinessGuard />
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: '#F6F8F9' },
              }}
            />
          </View>
        </ThemeProvider>
      </SafeAreaProvider>
    </QueryClientProvider>
  );
}

const styles = StyleSheet.create({
  rootSurface: {
    flex: 1,
    backgroundColor: '#F6F8F9',
  },
});
