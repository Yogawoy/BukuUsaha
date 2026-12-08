import React from 'react';
import { Stack } from 'expo-router';
import { COLORS } from '../../lib/tokens';

export default function OnboardingLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: COLORS.bgCanvas },
      }}
    />
  );
}
