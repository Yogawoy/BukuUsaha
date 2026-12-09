import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import {
  AlertCircle,
  Briefcase,
  Check,
  ChevronLeft,
  ChevronRight,
  ReceiptText,
  ShoppingBag,
  Sprout,
  Store,
  TrendingUp,
  UtensilsCrossed,
  type LucideIcon,
} from 'lucide-react-native';
import {
  AuthMeshBackdrop,
  type AuthBackdropVariant,
} from '../../components/auth/AuthAmbientBackdrop';
import { CurrencyInput, FloatingLabelInput } from '../../components/ui';
import { useLogout } from '../../features/auth/hooks';
import { useCreateBusiness } from '../../features/businesses/hooks';
import { formatIDR } from '../../lib/format';
import { COLORS, FONTS } from '../../lib/tokens';
import { useBusinessStore } from '../../stores/useBusinessStore';
import type { BusinessCategory, BusinessStage } from '../../types/domain';

type WizardStep = 1 | 2 | 3;
type TargetPeriodMode = 'daily' | 'monthly';

const STEP_BACKDROP_VARIANT: Record<WizardStep, AuthBackdropVariant> = {
  1: 'setup-1',
  2: 'setup-2',
  3: 'setup-3',
};

const WIZARD_SPRING = {
  mass: 1,
  damping: 25,
  stiffness: 160,
  overshootClamping: false,
} as const;

interface SelectionOptionCardProps {
  icon: LucideIcon;
  title: string;
  hint: string;
  selected: boolean;
  onPress: () => void;
  disabled?: boolean;
}

/**
 * Clean, single-palette tactile selection card (monochrome slate when idle,
 * Deep Emerald #0B6B4F when selected) with physical bottom-lip button affordance
 * and clear right-side radio circle indicator.
 */
function SelectionOptionCard({
  icon: IconComponent,
  title,
  hint,
  selected,
  onPress,
  disabled = false,
}: SelectionOptionCardProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="radio"
      accessibilityLabel={`${title}, ${hint}`}
      accessibilityState={{ selected, disabled }}
      style={styles.optionPressable}
    >
      {({ pressed }) => (
        <View
          style={[
            styles.optionCard,
            selected ? styles.optionCardSelected : styles.optionCardIdle,
            pressed && !selected ? styles.optionCardPressed : null,
            pressed ? styles.optionCardPressedOffset : null,
          ]}
        >
          <View
            style={[
              styles.optionIconCircle,
              selected
                ? styles.optionIconCircleSelected
                : styles.optionIconCircleIdle,
            ]}
          >
            <IconComponent
              size={20}
              color={selected ? '#FFFFFF' : '#334155'}
              strokeWidth={2}
            />
          </View>

          <View style={styles.optionTextColumn}>
            <Text
              numberOfLines={1}
              style={[
                styles.optionTitle,
                selected ? styles.optionTitleSelected : null,
              ]}
            >
              {title}
            </Text>
            <Text
              numberOfLines={1}
              style={[
                styles.optionHint,
                selected ? styles.optionHintSelected : null,
              ]}
            >
              {hint}
            </Text>
          </View>

          <View
            style={[
              styles.optionRadioCircle,
              selected
                ? styles.optionRadioCircleSelected
                : styles.optionRadioCircleIdle,
            ]}
          >
            {selected ? (
              <Check size={13} color="#FFFFFF" strokeWidth={2.8} />
            ) : null}
          </View>
        </View>
      )}
    </Pressable>
  );
}

interface CategoryOptionItem {
  value: BusinessCategory;
  title: string;
  hint: string;
  icon: LucideIcon;
}

interface StageOptionItem {
  value: BusinessStage;
  title: string;
  hint: string;
  icon: LucideIcon;
}

const CATEGORY_OPTIONS: readonly CategoryOptionItem[] = [
  {
    value: 'FNB',
    title: 'Kuliner & Minuman',
    hint: 'Kopi, warung makan, katering',
    icon: UtensilsCrossed,
  },
  {
    value: 'RETAIL',
    title: 'Toko & Retail',
    hint: 'Kelontong, pakaian, reseller',
    icon: ShoppingBag,
  },
  {
    value: 'SERVICE',
    title: 'Jasa & Layanan',
    hint: 'Laundry, bengkel, barbershop',
    icon: Briefcase,
  },
  {
    value: 'OTHER',
    title: 'Usaha Lainnya',
    hint: 'Produksi & usaha umum',
    icon: Store,
  },
];

const BUSINESS_STAGE_OPTIONS: readonly StageOptionItem[] = [
  {
    value: 'STARTING',
    title: 'Baru Merintis',
    hint: 'Hitung modal & harga jual awal',
    icon: Sprout,
  },
  {
    value: 'GROWING_MESSY',
    title: 'Sudah Berjalan',
    hint: 'Rapikan catatan kas masuk & keluar',
    icon: ReceiptText,
  },
  {
    value: 'SCALING_PROFIT',
    title: 'Ingin Naikkan Profit',
    hint: 'Cek produk paling untung & omzet',
    icon: TrendingUp,
  },
];

export default function CreateFirstBusinessScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const { width: windowWidth } = useWindowDimensions();
  const logoutMutation = useLogout();
  const createBusinessMutation = useCreateBusiness();
  const setActiveBusinessId = useBusinessStore(
    (state) => state.setActiveBusinessId
  );

  const [step, setStep] = useState<WizardStep>(1);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<BusinessCategory | null>(null);
  const [businessStage, setBusinessStage] = useState<BusinessStage | null>(
    null
  );
  const [targetMode, setTargetMode] = useState<TargetPeriodMode>('daily');
  const [targetAmount, setTargetAmount] = useState<number>(0);

  const [nameError, setNameError] = useState<string | undefined>(undefined);
  const [formError, setFormError] = useState<string | null>(null);
  const [submittingAction, setSubmittingAction] = useState<
    'save' | 'skip' | null
  >(null);

  const progressRatioSV = useSharedValue(1 / 3);
  const progressTrackWidthSV = useSharedValue(Math.max(240, windowWidth - 40));
  const headerProgressSV = useSharedValue(1);
  const bodyProgressSV = useSharedValue(1);

  const triggerStepEntrance = useCallback(() => {
    if (reducedMotion) {
      headerProgressSV.value = withTiming(1, { duration: 140 });
      bodyProgressSV.value = withTiming(1, { duration: 140 });
      return;
    }

    headerProgressSV.value = 0;
    bodyProgressSV.value = 0;

    headerProgressSV.value = withSpring(1, WIZARD_SPRING);
    bodyProgressSV.value = withDelay(45, withSpring(1, WIZARD_SPRING));
  }, [bodyProgressSV, headerProgressSV, reducedMotion]);

  useEffect(() => {
    triggerStepEntrance();
  }, [triggerStepEntrance]);

  useEffect(() => {
    progressRatioSV.value = withTiming(step / 3, {
      duration: 220,
      easing: Easing.out(Easing.cubic),
    });
  }, [progressRatioSV, step]);

  const goToStep = useCallback(
    (nextStep: WizardStep) => {
      Keyboard.dismiss();
      setFormError(null);
      setStep(nextStep);
      triggerStepEntrance();
    },
    [triggerStepEntrance]
  );

  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        if (step > 1 && !createBusinessMutation.isPending) {
          goToStep((step - 1) as WizardStep);
          return true;
        }
        return false;
      }
    );

    return () => subscription.remove();
  }, [createBusinessMutation.isPending, goToStep, step]);

  const animatedProgressFillStyle = useAnimatedStyle(() => {
    'worklet';
    return {
      width: Math.max(0, progressTrackWidthSV.value * progressRatioSV.value),
    };
  });

  const animatedHeaderStyle = useAnimatedStyle(() => {
    'worklet';
    return {
      opacity: headerProgressSV.value,
      transform: [
        {
          translateY: interpolate(
            headerProgressSV.value,
            [0, 1],
            [12, 0],
            Extrapolation.CLAMP
          ),
        },
      ],
    };
  });

  const animatedBodyStyle = useAnimatedStyle(() => {
    'worklet';
    return {
      opacity: bodyProgressSV.value,
      transform: [
        {
          translateY: interpolate(
            bodyProgressSV.value,
            [0, 1],
            [18, 0],
            Extrapolation.CLAMP
          ),
        },
        {
          scale: interpolate(
            bodyProgressSV.value,
            [0, 1],
            [0.985, 1],
            Extrapolation.CLAMP
          ),
        },
      ],
    };
  });

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync();
      router.replace('/(auth)/login');
    } catch {
      // Session cleanup handled inside useLogout
    }
  };

  const handleNextFromStep1 = () => {
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setNameError('Nama usaha minimal 2 karakter.');
      return;
    }
    if (!category) {
      return;
    }
    setNameError(undefined);
    goToStep(2);
  };

  const handleNextFromStep2 = () => {
    if (!businessStage) {
      return;
    }
    goToStep(3);
  };

  const convertedMonthlyTarget =
    targetAmount > 0
      ? targetMode === 'daily'
        ? targetAmount * 30
        : targetAmount
      : 0;

  const averageDailyTarget =
    targetAmount > 0 ? Math.round(targetAmount / 30) : 0;

  const handleSubmitWizard = async (
    monthlyRevenueTargetValue: number,
    action: 'save' | 'skip'
  ) => {
    const trimmedName = name.trim();
    if (trimmedName.length < 2) {
      setNameError('Nama usaha minimal 2 karakter.');
      goToStep(1);
      return;
    }
    if (!category) {
      goToStep(1);
      return;
    }
    if (!businessStage) {
      goToStep(2);
      return;
    }

    Keyboard.dismiss();
    setFormError(null);
    setSubmittingAction(action);

    try {
      const created = await createBusinessMutation.mutateAsync({
        name: trimmedName,
        category,
        businessStage,
        initialCapital: 0,
        monthlyFixedCost: 0,
        monthlyRevenueTarget: monthlyRevenueTargetValue,
      });

      await setActiveBusinessId(created.id);
      router.replace('/(tabs)');
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Gagal menyimpan profil UMKM. Silakan coba kembali.';
      setFormError(message);
    } finally {
      setSubmittingAction(null);
    }
  };

  const isSubmitting = createBusinessMutation.isPending;
  const isStep1Disabled = name.trim().length === 0 || category === null;
  const isStep2Disabled = businessStage === null;
  const isPrimaryDisabled =
    isSubmitting ||
    (step === 1 && isStep1Disabled) ||
    (step === 2 && isStep2Disabled);

  const handlePrimaryFooterPress = () => {
    if (step === 1) {
      handleNextFromStep1();
      return;
    }
    if (step === 2) {
      handleNextFromStep2();
      return;
    }
    void handleSubmitWizard(convertedMonthlyTarget, 'save');
  };

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <AuthMeshBackdrop variant={STEP_BACKDROP_VARIANT[step]} />

      <View
        style={[
          styles.safeContainer,
          {
            paddingTop: insets.top,
            paddingBottom: Math.max(insets.bottom, 12),
          },
        ]}
      >
        <KeyboardAvoidingView
          style={styles.flexOne}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          {/* Top Brand Header */}
          <View style={styles.brandHeader}>
            <View style={styles.brandLogoRow}>
              <View style={styles.brandLogoBadge}>
                <Sprout size={18} color="#0B6B4F" strokeWidth={2.2} />
              </View>
              <Text style={styles.brandTitleText}>BukuUsaha</Text>
            </View>

            <Pressable
              onPress={handleLogout}
              disabled={logoutMutation.isPending || isSubmitting}
              accessibilityRole="button"
              accessibilityLabel="Keluar dari akun"
              hitSlop={{ top: 6, bottom: 6, left: 8, right: 8 }}
              style={styles.logoutPressable}
            >
              {({ pressed }) => (
                <Text
                  style={[
                    styles.logoutText,
                    pressed ? styles.logoutTextPressed : null,
                  ]}
                >
                  Keluar
                </Text>
              )}
            </Pressable>
          </View>

          {/* Full-Width Animated Progress Bar */}
          <View style={styles.progressWrap}>
            <View
              onLayout={(e) => {
                const measured = e.nativeEvent.layout.width;
                if (measured > 0) {
                  progressTrackWidthSV.value = measured;
                }
              }}
              style={styles.progressTrack}
            >
              <Animated.View
                style={[styles.progressFill, animatedProgressFillStyle]}
              />
            </View>
          </View>

          {/* Scrollable Step Body */}
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {formError ? (
              <View
                accessibilityLiveRegion="polite"
                style={styles.errorAlertRow}
              >
                <AlertCircle
                  size={16}
                  color={COLORS.semanticDanger}
                  strokeWidth={2}
                />
                <Text style={styles.errorAlertText}>{formError}</Text>
              </View>
            ) : null}

            {/* LANGKAH 1: Form Gabungan (Input di Atas Kategori) Tepat di Atas Tombol Lanjut */}
            {step === 1 ? (
              <View>
                <Animated.View style={animatedHeaderStyle}>
                  <Text style={styles.headline}>Mulai Profil Usaha</Text>
                </Animated.View>

                <Animated.View style={animatedBodyStyle}>
                  <View style={styles.nameInputWrap}>
                    <FloatingLabelInput
                      label="Nama Usaha"
                      placeholder="Contoh: Kedai Kopi Senja"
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
                      autoCapitalize="words"
                      returnKeyType="done"
                      onSubmitEditing={() => {
                        if (!isStep1Disabled) {
                          handleNextFromStep1();
                        }
                      }}
                      error={nameError}
                    />
                  </View>

                  <View style={styles.selectPromptRow}>
                    <Text style={styles.selectPromptLabel}>
                      Pilih Kategori Usaha
                    </Text>
                    <Text
                      style={[
                        styles.selectPromptHint,
                        category ? styles.selectPromptHintActive : null,
                      ]}
                    >
                      {category ? '1 dipilih' : 'Pilih salah satu'}
                    </Text>
                  </View>

                  <View
                    accessibilityRole="radiogroup"
                    style={styles.step1CardsStack}
                  >
                    {CATEGORY_OPTIONS.map((item) => (
                      <SelectionOptionCard
                        key={item.value}
                        icon={item.icon}
                        title={item.title}
                        hint={item.hint}
                        selected={category === item.value}
                        onPress={() => {
                          setCategory(item.value);
                          if (formError) {
                            setFormError(null);
                          }
                        }}
                      />
                    ))}
                  </View>
                </Animated.View>
              </View>
            ) : null}

            {/* LANGKAH 2: Kondisi Usaha Saat Ini */}
            {step === 2 ? (
              <View>
                <Animated.View style={animatedHeaderStyle}>
                  <Text style={styles.headline}>Kondisi Usaha Saat Ini</Text>
                </Animated.View>

                <Animated.View style={animatedBodyStyle}>
                  <View style={styles.selectPromptRowStep2}>
                    <Text style={styles.selectPromptLabel}>
                      Pilih Kondisi Usaha
                    </Text>
                    <Text
                      style={[
                        styles.selectPromptHint,
                        businessStage ? styles.selectPromptHintActive : null,
                      ]}
                    >
                      {businessStage ? '1 dipilih' : 'Pilih salah satu'}
                    </Text>
                  </View>

                  <View
                    accessibilityRole="radiogroup"
                    style={styles.step2CardsStack}
                  >
                    {BUSINESS_STAGE_OPTIONS.map((item) => (
                      <SelectionOptionCard
                        key={item.value}
                        icon={item.icon}
                        title={item.title}
                        hint={item.hint}
                        selected={businessStage === item.value}
                        onPress={() => {
                          setBusinessStage(item.value);
                          if (formError) {
                            setFormError(null);
                          }
                        }}
                      />
                    ))}
                  </View>
                </Animated.View>
              </View>
            ) : null}

            {/* LANGKAH 3: Target Penjualan */}
            {step === 3 ? (
              <View>
                <Animated.View style={animatedHeaderStyle}>
                  <Text style={styles.headline}>Target Penjualan</Text>
                  <Text style={styles.shortHintSubtitle}>
                    Opsional, dapat diubah kapan saja.
                  </Text>
                </Animated.View>

                <Animated.View style={animatedBodyStyle}>
                  <View
                    accessibilityRole="tablist"
                    style={styles.segmentedTrack}
                  >
                    <Pressable
                      onPress={() => setTargetMode('daily')}
                      disabled={isSubmitting}
                      accessibilityRole="tab"
                      accessibilityLabel="Target penjualan per hari"
                      accessibilityState={{ selected: targetMode === 'daily' }}
                      style={styles.segmentedTabPressable}
                    >
                      <View
                        style={[
                          styles.segmentedTabInner,
                          targetMode === 'daily'
                            ? styles.segmentedTabActive
                            : null,
                        ]}
                      >
                        <Text
                          style={[
                            styles.segmentedTabText,
                            targetMode === 'daily'
                              ? styles.segmentedTabTextActive
                              : styles.segmentedTabTextIdle,
                          ]}
                        >
                          Per Hari
                        </Text>
                      </View>
                    </Pressable>

                    <Pressable
                      onPress={() => setTargetMode('monthly')}
                      disabled={isSubmitting}
                      accessibilityRole="tab"
                      accessibilityLabel="Target penjualan per bulan"
                      accessibilityState={{
                        selected: targetMode === 'monthly',
                      }}
                      style={styles.segmentedTabPressable}
                    >
                      <View
                        style={[
                          styles.segmentedTabInner,
                          targetMode === 'monthly'
                            ? styles.segmentedTabActive
                            : null,
                        ]}
                      >
                        <Text
                          style={[
                            styles.segmentedTabText,
                            targetMode === 'monthly'
                              ? styles.segmentedTabTextActive
                              : styles.segmentedTabTextIdle,
                          ]}
                        >
                          Per Bulan
                        </Text>
                      </View>
                    </Pressable>
                  </View>

                  <CurrencyInput
                    label={
                      targetMode === 'daily' ? 'Target Harian' : 'Target Bulanan'
                    }
                    value={targetAmount}
                    onChangeValue={setTargetAmount}
                    placeholder={
                      targetMode === 'daily' ? '500.000' : '15.000.000'
                    }
                    editable={!isSubmitting}
                  />

                  {targetAmount > 0 ? (
                    <View style={styles.mintPreviewBox}>
                      <Text style={styles.mintPreviewText}>
                        {targetMode === 'daily'
                          ? `Setara ${formatIDR(convertedMonthlyTarget)} / bulan`
                          : `Rata-rata ${formatIDR(averageDailyTarget)} / hari`}
                      </Text>
                    </View>
                  ) : null}

                  <Pressable
                    onPress={() => {
                      void handleSubmitWizard(0, 'skip');
                    }}
                    disabled={isSubmitting}
                    accessibilityRole="button"
                    accessibilityLabel="Lewati, atur nanti"
                    style={styles.skipLinkPressable}
                  >
                    {({ pressed }) => (
                      <Text
                        style={[
                          styles.skipLinkText,
                          pressed ? styles.skipLinkTextPressed : null,
                          isSubmitting ? styles.skipLinkTextDisabled : null,
                        ]}
                      >
                        {submittingAction === 'skip'
                          ? 'Menyimpan...'
                          : 'Lewati, Atur Nanti'}
                      </Text>
                    )}
                  </Pressable>
                </Animated.View>
              </View>
            ) : null}
          </ScrollView>

          {/* Dual Footer Navigation */}
          <View style={styles.footerBar}>
            {step > 1 ? (
              <Pressable
                onPress={() => {
                  if (!isSubmitting) {
                    goToStep((step - 1) as WizardStep);
                  }
                }}
                disabled={isSubmitting}
                accessibilityRole="button"
                accessibilityLabel="Kembali"
                style={styles.footerButtonFlex}
              >
                {({ pressed }) => (
                  <View
                    style={[
                      styles.backFooterButton,
                      pressed && !isSubmitting
                        ? styles.backFooterButtonPressed
                        : null,
                      isSubmitting ? styles.footerButtonDisabled : null,
                    ]}
                  >
                    <ChevronLeft size={18} color="#0F172A" strokeWidth={2.2} />
                    <Text style={styles.backFooterButtonText}>Kembali</Text>
                  </View>
                )}
              </Pressable>
            ) : null}

            <Pressable
              onPress={handlePrimaryFooterPress}
              disabled={isPrimaryDisabled}
              accessibilityRole="button"
              accessibilityLabel={step === 3 ? 'Selesai dan Mulai' : 'Lanjut'}
              accessibilityState={{
                disabled: isPrimaryDisabled,
                busy: submittingAction === 'save',
              }}
              style={styles.footerButtonFlex}
            >
              {({ pressed }) => (
                <View
                  style={[
                    styles.nextFooterButton,
                    pressed && !isPrimaryDisabled
                      ? styles.nextFooterButtonPressed
                      : null,
                    isPrimaryDisabled ? styles.footerButtonDisabled : null,
                  ]}
                >
                  {submittingAction === 'save' ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <>
                      <Text style={styles.nextFooterButtonText}>
                        {step === 3 ? 'Selesai & Mulai' : 'Lanjut'}
                      </Text>
                      <ChevronRight
                        size={18}
                        color="#FFFFFF"
                        strokeWidth={2.2}
                      />
                    </>
                  )}
                </View>
              )}
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#EAF6F1',
  },
  safeContainer: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  flexOne: {
    flex: 1,
  },
  brandHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 6,
    paddingBottom: 10,
    minHeight: 50,
  },
  brandLogoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  brandLogoBadge: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBE5D8',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#064E3B',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  brandTitleText: {
    fontFamily: FONTS.bold,
    fontSize: 16,
    lineHeight: 22,
    letterSpacing: -0.2,
    color: '#0F172A',
  },
  logoutPressable: {
    minHeight: 44,
    paddingHorizontal: 8,
    marginRight: -8,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutText: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    lineHeight: 18,
    color: '#475569',
  },
  logoutTextPressed: {
    color: '#0F172A',
  },
  progressWrap: {
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
  progressTrack: {
    width: '100%',
    height: 4,
    borderRadius: 4,
    backgroundColor: 'rgba(11, 107, 79, 0.14)',
    overflow: 'hidden',
  },
  progressFill: {
    height: 4,
    borderRadius: 4,
    backgroundColor: '#0B6B4F',
  },
  scrollView: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 56,
  },
  errorAlertRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  errorAlertText: {
    flex: 1,
    fontFamily: FONTS.medium,
    fontSize: 12.5,
    lineHeight: 18,
    color: COLORS.semanticDanger,
  },
  headline: {
    fontFamily: FONTS.bold,
    fontSize: 22,
    lineHeight: 29,
    letterSpacing: -0.4,
    color: '#0F172A',
  },
  shortHintSubtitle: {
    marginTop: 4,
    fontFamily: FONTS.regular,
    fontSize: 13,
    lineHeight: 19,
    color: '#64748B',
  },
  nameInputWrap: {
    marginTop: 14,
  },
  selectPromptRow: {
    marginTop: 18,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectPromptRowStep2: {
    marginTop: 18,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectPromptLabel: {
    fontFamily: FONTS.semibold,
    fontSize: 13.5,
    lineHeight: 19,
    color: '#0F172A',
  },
  selectPromptHint: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    lineHeight: 16,
    color: '#64748B',
    fontVariant: ['tabular-nums'],
  },
  selectPromptHintActive: {
    fontFamily: FONTS.semibold,
    color: '#0B6B4F',
  },
  step1CardsStack: {
    gap: 10,
  },
  step2CardsStack: {
    gap: 12,
  },
  optionPressable: {
    width: '100%',
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 14,
    gap: 12,
    minHeight: 66,
  },
  optionCardIdle: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderBottomWidth: 2.5,
    borderColor: '#D5E6DF',
    borderBottomColor: '#B8D4C8',
    shadowColor: '#064E3B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.055,
    shadowRadius: 10,
    elevation: 2,
  },
  optionCardSelected: {
    backgroundColor: '#EAF7F1',
    borderWidth: 1.5,
    borderBottomWidth: 2.5,
    borderColor: '#0B6B4F',
    borderBottomColor: '#064E3B',
    shadowColor: '#064E3B',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.13,
    shadowRadius: 12,
    elevation: 4,
  },
  optionCardPressed: {
    backgroundColor: '#F5FBF8',
  },
  optionCardPressedOffset: {
    transform: [{ translateY: 1 }],
  },
  optionIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionIconCircleIdle: {
    backgroundColor: '#EFF5F2',
  },
  optionIconCircleSelected: {
    backgroundColor: '#0B6B4F',
  },
  optionTextColumn: {
    flex: 1,
  },
  optionTitle: {
    fontFamily: FONTS.semibold,
    fontSize: 14.5,
    lineHeight: 20,
    color: '#0F172A',
  },
  optionTitleSelected: {
    color: '#064E3B',
  },
  optionHint: {
    marginTop: 1.5,
    fontFamily: FONTS.regular,
    fontSize: 12,
    lineHeight: 16.5,
    color: '#64748B',
  },
  optionHintSelected: {
    color: '#0B6B4F',
  },
  optionRadioCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionRadioCircleIdle: {
    borderWidth: 1.5,
    borderColor: '#94A3B8',
    backgroundColor: '#FFFFFF',
  },
  optionRadioCircleSelected: {
    borderWidth: 1.5,
    borderColor: '#0B6B4F',
    backgroundColor: '#0B6B4F',
  },
  segmentedTrack: {
    marginTop: 20,
    marginBottom: 16,
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.68)',
    borderWidth: 1,
    borderColor: '#D4E7DE',
    borderRadius: 10,
    padding: 4,
  },
  segmentedTabPressable: {
    flex: 1,
  },
  segmentedTabInner: {
    minHeight: 44,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentedTabActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#064E3B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 5,
    elevation: 2,
  },
  segmentedTabText: {
    fontSize: 13,
    lineHeight: 18,
  },
  segmentedTabTextIdle: {
    fontFamily: FONTS.medium,
    color: '#64748B',
  },
  segmentedTabTextActive: {
    fontFamily: FONTS.semibold,
    color: '#0B6B4F',
  },
  mintPreviewBox: {
    marginTop: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#B7E4D5',
    borderRadius: 10,
    paddingVertical: 11,
    paddingHorizontal: 14,
    shadowColor: '#064E3B',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  mintPreviewText: {
    fontFamily: FONTS.semibold,
    fontSize: 13,
    lineHeight: 19,
    color: '#0B6B4F',
    fontVariant: ['tabular-nums'],
  },
  skipLinkPressable: {
    marginTop: 14,
    minHeight: 44,
    alignSelf: 'center',
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipLinkText: {
    fontFamily: FONTS.semibold,
    fontSize: 13,
    lineHeight: 18,
    color: '#475569',
  },
  skipLinkTextPressed: {
    color: '#0F172A',
  },
  skipLinkTextDisabled: {
    opacity: 0.5,
  },
  footerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 6,
    backgroundColor: 'transparent',
  },
  footerButtonFlex: {
    flex: 1,
  },
  backFooterButton: {
    height: 50,
    minHeight: 50,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBE0D7',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    shadowColor: '#064E3B',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  backFooterButtonPressed: {
    backgroundColor: '#F3FAF7',
  },
  backFooterButtonText: {
    fontFamily: FONTS.semibold,
    fontSize: 14,
    lineHeight: 20,
    color: '#0F172A',
  },
  nextFooterButton: {
    height: 50,
    minHeight: 50,
    borderRadius: 12,
    backgroundColor: '#0B6B4F',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    shadowColor: '#064E3B',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
  },
  nextFooterButtonPressed: {
    backgroundColor: '#064E3B',
  },
  nextFooterButtonText: {
    fontFamily: FONTS.semibold,
    fontSize: 14,
    lineHeight: 20,
    color: '#FFFFFF',
  },
  footerButtonDisabled: {
    opacity: 0.5,
  },
});
