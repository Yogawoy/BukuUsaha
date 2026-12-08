import React from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ReceiptText } from 'lucide-react-native';
import { AppHeader } from '../../components/business';
import { EmptyState, HeroCard, SectionCard } from '../../components/ui';
import { useActiveBusiness } from '../../features/businesses/hooks';
import { formatIDR } from '../../lib/format';
import { COLORS } from '../../lib/tokens';

export default function HomeTabShellScreen() {
  const { activeBusiness, isLoading } = useActiveBusiness();

  if (isLoading || !activeBusiness) {
    return (
      <SafeAreaView
        className="flex-1 bg-canvas items-center justify-center px-4"
        style={{ flex: 1, backgroundColor: COLORS.bgCanvas }}
      >
        <ActivityIndicator size="small" color={COLORS.brandPrimary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      className="flex-1 bg-canvas"
      style={{ flex: 1, backgroundColor: COLORS.bgCanvas }}
      edges={['top']}
    >
      <AppHeader />

      <ScrollView
        className="flex-1 bg-canvas"
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View className="mb-5">
          <HeroCard
            label="Target Omzet Bulanan"
            amount={activeBusiness.monthlyRevenueTarget}
            metrics={[
              {
                label: 'Biaya Tetap',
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
          <EmptyState
            icon={ReceiptText}
            title="Belum Ada Transaksi"
            description="Ringkasan pemasukan dan pengeluaran akan tampil di sini."
          />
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
