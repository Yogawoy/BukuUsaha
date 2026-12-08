import React from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LayoutDashboard } from 'lucide-react-native';
import {
  AppHeader,
  BUSINESS_CATEGORY_FULL_LABELS,
} from '../../components/business';
import { HeroCard, SectionCard, TagBadge } from '../../components/ui';
import { useActiveBusiness } from '../../features/businesses/hooks';
import { formatIDR } from '../../lib/format';
import { COLORS } from '../../lib/tokens';

export default function HomeTabShellScreen() {
  const { activeBusiness, isLoading } = useActiveBusiness();

  if (isLoading || !activeBusiness) {
    return (
      <SafeAreaView className="flex-1 bg-canvas items-center justify-center px-4">
        <ActivityIndicator size="small" color={COLORS.brandPrimary} />
        <Text className="font-inter-medium text-label-control text-secondary mt-3">
          Memuat profil UMKM aktif...
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <AppHeader title="Beranda" />

      <ScrollView
        className="flex-1 bg-canvas"
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View className="mb-5">
          <HeroCard
            label={`Target Omzet Bulanan (${activeBusiness.name})`}
            amount={activeBusiness.monthlyRevenueTarget}
            comparisonText={`Kategori ${BUSINESS_CATEGORY_FULL_LABELS[activeBusiness.category]}`}
            metrics={[
              {
                label: 'Biaya Tetap Bulanan',
                value: formatIDR(activeBusiness.monthlyFixedCost),
              },
              {
                label: 'Modal Awal',
                value: formatIDR(activeBusiness.initialCapital),
              },
            ]}
          />
        </View>

        <SectionCard>
          <View className="flex-row items-center justify-between mb-2.5">
            <View className="flex-row items-center gap-2.5 flex-1 pr-2">
              <View className="w-9 h-9 rounded-[8px] bg-brand-soft border border-brand-soft-border items-center justify-center">
                <LayoutDashboard
                  size={18}
                  color={COLORS.brandPrimary}
                  strokeWidth={2}
                />
              </View>
              <Text
                className="font-inter-semibold text-title-section text-primary flex-1"
                numberOfLines={1}
              >
                Beranda {activeBusiness.name}
              </Text>
            </View>
            <TagBadge label="Stage 5" variant="neutral" />
          </View>

          <Text className="font-sans text-body-regular text-secondary">
            Shell tab Beranda telah terhubung ke BusinessSwitcher. Ringkasan keuangan Harian, Mingguan, Bulanan beserta kartu Proactive AI Insight akan dibangun pada Stage 5.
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
});
