import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Sparkles } from 'lucide-react-native';
import { AppHeader } from '../../components/business';
import { EmptyState, SectionCard } from '../../components/ui';
import { useActiveBusiness } from '../../features/businesses/hooks';
import { COLORS } from '../../lib/tokens';

export default function AdvisorTabShellScreen() {
  const { activeBusiness } = useActiveBusiness();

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
        <SectionCard>
          <EmptyState
            icon={Sparkles}
            title="AI Advisor"
            description={`Tanyakan analisis laba, HPP, dan strategi untuk ${activeBusiness?.name ?? 'usaha Anda'}.`}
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
