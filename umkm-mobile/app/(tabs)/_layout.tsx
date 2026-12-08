import React from 'react';
import { Tabs } from 'expo-router/js-tabs';
import { CurvedTabBar } from '../../components/navigation/CurvedTabBar';
import { COLORS } from '../../lib/tokens';

export default function MainTabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <CurvedTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: COLORS.bgCanvas },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Beranda' }} />
      <Tabs.Screen name="transactions" options={{ title: 'Transaksi' }} />
      <Tabs.Screen name="advisor" options={{ title: 'AI Advisor' }} />
      <Tabs.Screen name="calculator" options={{ title: 'Kalkulator' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profil' }} />
    </Tabs>
  );
}
