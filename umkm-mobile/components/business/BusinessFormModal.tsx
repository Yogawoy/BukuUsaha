import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { AlertCircle, X } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  useCreateBusiness,
  useUpdateBusiness,
} from '../../features/businesses/hooks';
import { COLORS } from '../../lib/tokens';
import type { Business, BusinessCategory } from '../../types/domain';
import { Button, CurrencyInput, TextInputField } from '../ui';
import { BUSINESS_CATEGORY_GRID_ROWS } from './categoryMeta';

export interface BusinessFormModalProps {
  visible: boolean;
  mode: 'create' | 'edit';
  initialBusiness?: Business | null;
  onClose: () => void;
  onSuccess?: (business: Business) => void;
}

export function BusinessFormModal({
  visible,
  mode,
  initialBusiness,
  onClose,
  onSuccess,
}: BusinessFormModalProps) {
  const insets = useSafeAreaInsets();
  const createBusinessMutation = useCreateBusiness();
  const updateBusinessMutation = useUpdateBusiness();

  const [name, setName] = useState('');
  const [category, setCategory] = useState<BusinessCategory>('FNB');
  const [initialCapital, setInitialCapital] = useState<number>(0);
  const [monthlyFixedCost, setMonthlyFixedCost] = useState<number>(0);
  const [monthlyRevenueTarget, setMonthlyRevenueTarget] = useState<number>(0);

  const [nameError, setNameError] = useState<string | undefined>(undefined);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) {
      return;
    }

    if (mode === 'edit' && initialBusiness) {
      setName(initialBusiness.name);
      setCategory(initialBusiness.category);
      setInitialCapital(initialBusiness.initialCapital);
      setMonthlyFixedCost(initialBusiness.monthlyFixedCost);
      setMonthlyRevenueTarget(initialBusiness.monthlyRevenueTarget);
    } else {
      setName('');
      setCategory('FNB');
      setInitialCapital(0);
      setMonthlyFixedCost(0);
      setMonthlyRevenueTarget(0);
    }

    setNameError(undefined);
    setFormError(null);
  }, [visible, mode, initialBusiness]);

  const isSubmitting =
    createBusinessMutation.isPending || updateBusinessMutation.isPending;

  const handleSubmit = async () => {
    setFormError(null);
    const trimmedName = name.trim();

    if (trimmedName.length < 2) {
      setNameError('Nama UMKM minimal 2 karakter.');
      return;
    }

    try {
      let saved: Business;
      if (mode === 'edit' && initialBusiness) {
        saved = await updateBusinessMutation.mutateAsync({
          businessId: initialBusiness.id,
          input: {
            name: trimmedName,
            category,
            initialCapital,
            monthlyFixedCost,
            monthlyRevenueTarget,
          },
        });
      } else {
        saved = await createBusinessMutation.mutateAsync({
          name: trimmedName,
          category,
          initialCapital,
          monthlyFixedCost,
          monthlyRevenueTarget,
        });
      }

      onSuccess?.(saved);
      onClose();
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Gagal menyimpan data UMKM. Silakan coba kembali.';
      setFormError(message);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.backdrop}>
          <Pressable
            style={styles.backdropDismissArea}
            onPress={isSubmitting ? undefined : onClose}
            accessibilityRole="button"
            accessibilityLabel="Tutup form UMKM"
          />

          <View
            className="bg-surface rounded-t-2xl border-t border-default"
            style={[
              styles.sheetContainer,
              { paddingBottom: Math.max(insets.bottom, 16) },
            ]}
          >
            {/* Sheet Handle & Header */}
            <View className="px-4 pt-3 pb-3 border-b border-default">
              <View className="w-10 h-1 rounded-[2px] bg-border-default self-center mb-3" />

              <View className="flex-row items-center justify-between">
                <View className="flex-1 pr-3">
                  <Text className="font-inter-bold text-title-section text-primary">
                    {mode === 'edit' ? 'Edit Profil UMKM' : 'Tambah UMKM Baru'}
                  </Text>
                  <Text className="font-sans text-caption-meta text-secondary mt-0.5">
                    {mode === 'edit'
                      ? 'Perbarui identitas, biaya tetap, atau target omzet usaha ini.'
                      : 'Setiap UMKM memiliki laporan dan riwayat AI terpisah.'}
                  </Text>
                </View>

                <Pressable
                  onPress={isSubmitting ? undefined : onClose}
                  accessibilityRole="button"
                  accessibilityLabel="Tutup modal"
                  className="min-h-[44px] min-w-[44px] -mr-2 items-center justify-center rounded-[8px]"
                >
                  <X size={20} color={COLORS.textSecondary} strokeWidth={2} />
                </Pressable>
              </View>
            </View>

            {/* Form Body */}
            <ScrollView
              contentContainerStyle={styles.scrollContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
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
                  placeholder="Contoh: Laundry Bersih Kilat"
                  autoCapitalize="words"
                  error={nameError}
                />

                {/* 2x2 Category Selector */}
                <View>
                  <View className="flex-row items-center mb-2">
                    <Text className="font-inter-medium text-label-control text-primary">
                      Kategori Usaha
                    </Text>
                    <Text className="font-inter-semibold text-label-control text-semantic-danger ml-1">
                      *
                    </Text>
                  </View>

                  <View className="gap-2.5" accessibilityRole="radiogroup">
                    {BUSINESS_CATEGORY_GRID_ROWS.map((row, rowIndex) => (
                      <View key={`modal-cat-row-${rowIndex}`} className="flex-row gap-2.5">
                        {row.map((option) => {
                          const isSelected = category === option.value;
                          const IconComponent = option.icon;

                          return (
                            <Pressable
                              key={option.value}
                              onPress={() => setCategory(option.value)}
                              accessibilityRole="radio"
                              accessibilityLabel={option.title}
                              accessibilityState={{ selected: isSelected }}
                              className="flex-1"
                            >
                              {({ pressed }) => (
                                <View
                                  style={[
                                    styles.categoryCard,
                                    isSelected
                                      ? styles.categoryCardSelected
                                      : styles.categoryCardDefault,
                                    pressed && !isSelected
                                      ? styles.categoryCardPressed
                                      : null,
                                  ]}
                                >
                                  <View
                                    className={`w-8 h-8 rounded-[8px] items-center justify-center mb-2 ${
                                      isSelected ? 'bg-white/85' : 'bg-subtle'
                                    }`}
                                  >
                                    <IconComponent
                                      size={17}
                                      color={
                                        isSelected
                                          ? COLORS.brandPrimary
                                          : COLORS.textSecondary
                                      }
                                      strokeWidth={2}
                                    />
                                  </View>

                                  <Text
                                    className={`font-inter-semibold text-label-control ${
                                      isSelected
                                        ? 'text-brand-primary'
                                        : 'text-primary'
                                    }`}
                                  >
                                    {option.title}
                                  </Text>

                                  <Text
                                    className="font-sans text-caption-meta text-secondary mt-0.5"
                                    numberOfLines={1}
                                  >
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

                <CurrencyInput
                  label="Modal Awal"
                  value={initialCapital}
                  onChangeValue={setInitialCapital}
                />

                <CurrencyInput
                  label="Estimasi Biaya Tetap Bulanan"
                  value={monthlyFixedCost}
                  onChangeValue={setMonthlyFixedCost}
                  helperText="Digunakan sebagai dasar perhitungan BEP bulanan."
                />

                <CurrencyInput
                  label="Target Omzet Bulanan"
                  value={monthlyRevenueTarget}
                  onChangeValue={setMonthlyRevenueTarget}
                />
              </View>

              <View className="flex-row gap-3 mt-6">
                <View className="flex-1">
                  <Button
                    label="Batal"
                    variant="outline"
                    fullWidth
                    disabled={isSubmitting}
                    onPress={onClose}
                  />
                </View>
                <View className="flex-1">
                  <Button
                    label={mode === 'edit' ? 'Simpan Perubahan' : 'Simpan UMKM'}
                    variant="primary"
                    fullWidth
                    loading={isSubmitting}
                    onPress={handleSubmit}
                  />
                </View>
              </View>
            </ScrollView>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'flex-end',
  },
  backdropDismissArea: {
    flex: 1,
  },
  sheetContainer: {
    maxHeight: '90%',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
  },
  categoryCard: {
    minHeight: 92,
    borderRadius: 10,
    padding: 10,
  },
  categoryCardDefault: {
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
    backgroundColor: COLORS.bgSurface,
  },
  categoryCardSelected: {
    borderWidth: 1.5,
    borderColor: COLORS.brandPrimary,
    backgroundColor: COLORS.brandSoft,
  },
  categoryCardPressed: {
    backgroundColor: COLORS.bgSubtle,
  },
});
