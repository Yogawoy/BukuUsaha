import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Calculator } from 'lucide-react-native';
import {
  AppHeader,
  BUSINESS_CATEGORY_SHORT_LABELS,
} from '../../components/business';
import { SectionCard, TagBadge } from '../../components/ui';
import { useActiveBusiness } from '../../features/businesses/hooks';
import { formatIDR } from '../../lib/format';
import { COLORS, FONTS } from '../../lib/tokens';

export default function CalculatorTabShellScreen() {
  const { activeBusiness } = useActiveBusiness();

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <AppHeader title="Kalkulator" />

      <ScrollView
        className="flex-1 bg-canvas"
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <SectionCard>
          <View className="flex-row items-center justify-between mb-3">
            <View className="flex-row items-center gap-2.5 flex-1 pr-2">
              <View className="w-10 h-10 rounded-[10px] bg-brand-soft border border-brand-soft-border items-center justify-center">
                <Calculator
                  size={20}
                  color={COLORS.brandPrimary}
                  strokeWidth={2}
                />
              </View>
              <View className="flex-1">
                <Text
                  className="font-inter-bold text-title-section text-primary"
                  numberOfLines={1}
                >
                  {activeBusiness?.name ?? 'UMKM Aktif'}
                </Text>
                <Text className="font-sans text-caption-meta text-secondary">
                  Kalkulator HPP, Margin & Simulasi BEP
                </Text>
              </View>
            </View>

            {activeBusiness ? (
              <TagBadge
                label={BUSINESS_CATEGORY_SHORT_LABELS[activeBusiness.category]}
                variant="brand"
              />
            ) : null}
          </View>

          <Text className="font-sans text-body-regular text-secondary">
            Builder komponen HPP produk, rekomendasi harga jual, dan kalkulator titik impas (BEP) berbasis biaya tetap{' '}
            <Text
              className="font-inter-semibold text-primary"
              style={styles.tabularInline}
            >
              {formatIDR(activeBusiness?.monthlyFixedCost ?? 0)}
            </Text>
            /bulan milik{' '}
            <Text className="font-inter-semibold text-primary">
              {activeBusiness?.name ?? 'usaha aktif'}
            </Text>{' '}
            akan diaktifkan pada Stage 7.
          </Text>
        </SectionCard>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 112,
  },
  tabularInline: {
    fontFamily: FONTS.semibold,
    fontVariant: ['tabular-nums'],
  },
});
