import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  AlertCircle,
  Briefcase,
  ShoppingBag,
  UtensilsCrossed,
  Wrench,
  type LucideIcon,
} from 'lucide-react-native';
import {
  Button,
  CurrencyInput,
  SectionCard,
  TagBadge,
  TextInputField,
} from '../../components/ui';
import { useLogout } from '../../features/auth/hooks';
import { useCreateBusiness } from '../../features/businesses/hooks';
import { COLORS } from '../../lib/tokens';
import { useAuthStore } from '../../stores/useAuthStore';
import type { BusinessCategory } from '../../types/domain';

interface CategoryOption {
  value: BusinessCategory;
  title: string;
  examples: string;
  icon: LucideIcon;
}

const CATEGORY_ROWS: [CategoryOption[], CategoryOption[]] = [
  [
    {
      value: 'FNB',
      title: 'Kuliner / F&B',
      examples: 'Warung makan, kopi, bakery',
      icon: UtensilsCrossed,
    },
    {
      value: 'RETAIL',
      title: 'Retail / Dagang',
      examples: 'Kelontong, fesyen, reseller',
      icon: ShoppingBag,
    },
  ],
  [
    {
      value: 'SERVICE',
      title: 'Jasa / Layanan',
      examples: 'Laundry, bengkel, potong rambut',
      icon: Wrench,
    },
    {
      value: 'OTHER',
      title: 'Lainnya',
      examples: 'Produksi, agribisnis, umum',
      icon: Briefcase,
    },
  ],
];

export default function CreateFirstBusinessScreen() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const logoutMutation = useLogout();
  const createBusinessMutation = useCreateBusiness();

  const [name, setName] = useState('');
  const [category, setCategory] = useState<BusinessCategory>('FNB');
  const [initialCapital, setInitialCapital] = useState<number>(0);
  const [monthlyFixedCost, setMonthlyFixedCost] = useState<number>(0);
  const [monthlyRevenueTarget, setMonthlyRevenueTarget] = useState<number>(0);

  const [nameError, setNameError] = useState<string | undefined>(undefined);
  const [formError, setFormError] = useState<string | null>(null);

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync();
      router.replace('/(auth)/login');
    } catch {
      // Logout fallback handled by store clear
    }
  };

  const handleSaveAndStart = async () => {
    setFormError(null);
    const trimmedName = name.trim();

    if (trimmedName.length < 2) {
      setNameError('Nama UMKM minimal 2 karakter.');
      return;
    }

    try {
      await createBusinessMutation.mutateAsync({
        name: trimmedName,
        category,
        initialCapital,
        monthlyFixedCost,
        monthlyRevenueTarget,
      });
      router.replace('/(tabs)');
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Gagal menyimpan profil UMKM. Silakan coba kembali.';
      setFormError(message);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          className="flex-1 bg-canvas"
          contentContainerClassName="px-4 pt-4 pb-10"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Top Bar: Step Badge & Logout Action */}
          <View className="flex-row items-center justify-between mb-3">
            <TagBadge
              label={user?.name ? `Akun: ${user.name}` : 'Langkah Awal'}
              variant="brand"
            />

            <Pressable
              onPress={handleLogout}
              disabled={logoutMutation.isPending}
              accessibilityRole="button"
              accessibilityLabel="Keluar dari akun"
              hitSlop={{ top: 6, bottom: 6, left: 8, right: 8 }}
              className="min-h-[44px] px-2.5 -mr-2.5 justify-center rounded-[8px]"
            >
              {({ pressed }) => (
                <Text
                  className={`font-inter-semibold text-label-control ${
                    pressed ? 'text-semantic-danger/80' : 'text-semantic-danger'
                  }`}
                >
                  Keluar
                </Text>
              )}
            </Pressable>
          </View>

          {/* Header */}
          <View className="mb-5">
            <Text className="font-inter-bold text-title-screen text-primary">
              Daftarkan UMKM Pertama Anda
            </Text>
            <Text className="font-sans text-body-regular text-secondary mt-1">
              Profil ini menjadi dasar perhitungan titik impas (BEP), tolok ukur margin sehat, dan konteks analisis AI Advisor.
            </Text>
          </View>

          {formError ? (
            <View
              accessibilityLiveRegion="polite"
              className="mb-4 rounded-[10px] bg-[#FEF2F2] border border-[#FECACA] px-3.5 py-3 flex-row items-start gap-2.5"
            >
              <View className="mt-0.5">
                <AlertCircle
                  size={16}
                  color={COLORS.semanticDanger}
                  strokeWidth={2}
                />
              </View>
              <Text className="flex-1 font-inter-medium text-label-control text-semantic-danger">
                {formError}
              </Text>
            </View>
          ) : null}

          {/* Section 1: Identity & 2x2 Category Grid */}
          <SectionCard className="mb-5">
            <View className="gap-4">
              <TextInputField
                label="Nama UMKM"
                required
                value={name}
                onChangeText={(text) => {
                  setName(text);
                  if (nameError) {
                    setNameError(undefined);
                  }
                  if (formError) {
                    setFormError(null);
                  }
                }}
                placeholder="Contoh: Kedai Kopi Senja"
                autoCapitalize="words"
                returnKeyType="next"
                error={nameError}
              />

              <View>
                <View className="flex-row items-center mb-2">
                  <Text className="font-inter-medium text-label-control text-primary">
                    Kategori Usaha
                  </Text>
                  <Text className="font-inter-semibold text-label-control text-semantic-danger ml-1">
                    *
                  </Text>
                </View>

                <View className="gap-3" accessibilityRole="radiogroup">
                  {CATEGORY_ROWS.map((row, rowIndex) => (
                    <View key={`row-${rowIndex}`} className="flex-row gap-3">
                      {row.map((option) => {
                        const isSelected = category === option.value;
                        const IconComponent = option.icon;

                        return (
                          <Pressable
                            key={option.value}
                            onPress={() => setCategory(option.value)}
                            accessibilityRole="radio"
                            accessibilityLabel={`${option.title}, ${option.examples}`}
                            accessibilityState={{ selected: isSelected }}
                            className="flex-1"
                          >
                            {({ pressed }) => (
                              <View
                                style={[
                                  styles.categoryTile,
                                  isSelected
                                    ? styles.categoryTileSelected
                                    : styles.categoryTileDefault,
                                  pressed && !isSelected
                                    ? styles.categoryTilePressed
                                    : null,
                                ]}
                              >
                                <View
                                  className={`w-9 h-9 rounded-[8px] items-center justify-center mb-2.5 ${
                                    isSelected ? 'bg-white/80' : 'bg-subtle'
                                  }`}
                                >
                                  <IconComponent
                                    size={18}
                                    color={
                                      isSelected
                                        ? COLORS.brandPrimary
                                        : COLORS.textSecondary
                                    }
                                    strokeWidth={2}
                                  />
                                </View>

                                <Text
                                  className={`font-inter-semibold text-title-item ${
                                    isSelected ? 'text-brand-primary' : 'text-primary'
                                  }`}
                                >
                                  {option.title}
                                </Text>

                                <Text className="font-sans text-caption-meta text-secondary mt-0.5">
                                  {option.examples}
                                </Text>
                              </View>
                            )}
                          </Pressable>
                        );
                      })}
                    </View>
                  ))}
                </View>
              </View>
            </View>
          </SectionCard>

          {/* Section 2: Initial Financial Context */}
          <SectionCard className="mb-6">
            <View className="gap-4">
              <View>
                <Text className="font-inter-semibold text-title-section text-primary">
                  Konteks Finansial Awal
                </Text>
                <Text className="font-sans text-caption-meta text-secondary mt-0.5">
                  Angka ini dapat Anda perbarui kapan saja melalui profil UMKM.
                </Text>
              </View>

              <CurrencyInput
                label="Modal Awal (Opsional)"
                value={initialCapital}
                onChangeValue={setInitialCapital}
                helperText="Biarkan 0 jika usaha sudah berjalan tanpa pencatatan modal awal."
              />

              <CurrencyInput
                label="Estimasi Biaya Tetap Bulanan"
                value={monthlyFixedCost}
                onChangeValue={setMonthlyFixedCost}
                helperText="Total sewa tempat, listrik, air, internet, dan gaji tetap per bulan untuk hitung BEP."
              />

              <CurrencyInput
                label="Target Omzet Bulanan"
                value={monthlyRevenueTarget}
                onChangeValue={setMonthlyRevenueTarget}
                helperText="Target penjualan kotor per bulan sebagai acuan progres usaha."
              />
            </View>
          </SectionCard>

          <Button
            label="Simpan dan Mulai"
            variant="primary"
            fullWidth
            loading={createBusinessMutation.isPending}
            onPress={handleSaveAndStart}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  categoryTile: {
    minHeight: 104,
    borderRadius: 10,
    padding: 12,
  },
  categoryTileDefault: {
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
    backgroundColor: COLORS.bgSurface,
  },
  categoryTileSelected: {
    borderWidth: 1.5,
    borderColor: COLORS.brandPrimary,
    backgroundColor: COLORS.brandSoft,
  },
  categoryTilePressed: {
    backgroundColor: COLORS.bgSubtle,
  },
});
