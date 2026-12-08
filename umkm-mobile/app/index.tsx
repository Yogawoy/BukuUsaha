import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../lib/tokens';

export default function IndexTransitionScreen() {
  return (
    <SafeAreaView
      className="flex-1 bg-canvas items-center justify-center px-4"
      style={{ flex: 1, backgroundColor: COLORS.bgCanvas }}
    >
      <View className="items-center">
        <ActivityIndicator size="small" color={COLORS.brandPrimary} />
        <Text className="font-inter-medium text-label-control text-secondary mt-3">
          Menyiapkan ruang kerja UMKM...
        </Text>
      </View>
    </SafeAreaView>
  );
}
