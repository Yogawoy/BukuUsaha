import '../global.css';

import React, { useEffect, useState } from 'react';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from '@expo-google-fonts/inter';
import { QueryClientProvider, useQueryClient } from '@tanstack/react-query';
import {
  Stack,
  useRootNavigationState,
  useRouter,
  useSegments,
} from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useBusinesses } from '../features/businesses/hooks';
import { queryClient } from '../lib/queryClient';
import { RepositoryError } from '../lib/repository';
import { COLORS } from '../lib/tokens';
import { useAuthStore } from '../stores/useAuthStore';
import { useBusinessStore } from '../stores/useBusinessStore';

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

    // 1. Unauthenticated user -> must stay in /(auth)
    if (!token) {
      if (!inAuthGroup) {
        router.replace('/(auth)/login');
      }
      return;
    }

    // 2. Recover cleanly if persisted token no longer matches a valid local/API user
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

    // 3. Wait until business list finishes initial fetch
    if (businessesQuery.isPending || !businessesQuery.data) {
      return;
    }

    const businesses = businessesQuery.data;

    // 4. Onboarding Guard: 0 UMKM -> force /(onboarding)/create-business
    if (businesses.length === 0) {
      if (activeBusinessId !== null) {
        void setActiveBusinessId(null);
      }
      if (!inOnboardingGroup) {
        router.replace('/(onboarding)/create-business');
      }
      return;
    }

    // 5. Has >= 1 UMKM -> ensure activeBusinessId is valid, then redirect out of auth/onboarding/index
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
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <AuthBusinessGuard />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: COLORS.bgCanvas },
          }}
        />
      </SafeAreaProvider>
    </QueryClientProvider>
  );
}
