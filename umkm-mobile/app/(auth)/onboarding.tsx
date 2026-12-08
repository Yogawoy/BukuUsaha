import React, { useRef, useState } from 'react';
import {
  FlatList,
  ListRenderItemInfo,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import {
  Check,
  ShoppingBag,
  Sparkles,
  UtensilsCrossed,
  Wrench,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  Extrapolation,
  SharedValue,
  interpolate,
  interpolateColor,
  runOnJS,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import Svg, { Defs, LinearGradient as SvgGradient, Path, Stop } from 'react-native-svg';
import { COLORS, FONTS } from '../../lib/tokens';

type PreviewVariant = 'multi-umkm' | 'hpp-bep' | 'ai-advisor';

interface OnboardingSlide {
  id: PreviewVariant;
  title: string;
  description: string;
}

const ONBOARDING_SLIDES: readonly OnboardingSlide[] = [
  {
    id: 'multi-umkm',
    title: 'Kelola Banyak UMKM\ndalam Satu Akun',
    description:
      'Pisahkan pembukuan kuliner, retail, dan jasa tanpa laporan saling tercampur.',
  },
  {
    id: 'hpp-bep',
    title: 'Hitung HPP, Margin\n& BEP Otomatis',
    description:
      'Ketahui modal per produk, harga jual aman, dan target balik modal secara akurat.',
  },
  {
    id: 'ai-advisor',
    title: 'Konsultan Bisnis AI\nBerbasis Data Asli',
    description:
      'Analisis laba rugi dan rekomendasi strategi langsung dari catatan UMKM Anda.',
  },
];

function MultiUmkmPreviewCard() {
  return (
    <View style={styles.previewStack}>
      {/* DESIGN.md Hero-First Hierarchy: 1 Deep Forest Emerald Hero Card */}
      <LinearGradient
        colors={[COLORS.brandPrimary, COLORS.brandDark]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.activeBusinessCard}
      >
        <View style={styles.businessHeaderRow}>
          <View style={styles.activeIconBox}>
            <UtensilsCrossed size={17} color={COLORS.white} strokeWidth={2} />
          </View>

          <View style={styles.businessTitleCol}>
            <Text style={styles.activeBusinessName}>Kopi Senja</Text>
            <Text style={styles.activeBusinessCategory}>Kuliner</Text>
          </View>

          <View style={styles.activeBadge}>
            <Check size={12} color="#A7F3D0" strokeWidth={2.5} />
            <Text style={styles.activeBadgeText}>Aktif</Text>
          </View>
        </View>

        <View style={styles.activeMetricDivider} />

        <View style={styles.activeMetricRow}>
          <Text style={styles.activeMetricLabel}>Laba Bersih Bulan Ini</Text>
          <Text style={styles.activeMetricValue}>Rp 8.450.000</Text>
        </View>
      </LinearGradient>

      {/* DESIGN.md bg-surface (#FFFFFF) + border-default (#E2E8F0) Operational Rows */}
      <View style={styles.surfaceListCard}>
        <View style={styles.subtleIconBox}>
          <ShoppingBag size={16} color={COLORS.textSecondary} strokeWidth={2} />
        </View>
        <Text style={styles.surfaceItemTitle}>Toko Berkah</Text>
        <View style={styles.neutralTag}>
          <Text style={styles.neutralTagText}>Retail</Text>
        </View>
      </View>

      <View style={styles.surfaceListCard}>
        <View style={styles.subtleIconBox}>
          <Wrench size={16} color={COLORS.textSecondary} strokeWidth={2} />
        </View>
        <Text style={styles.surfaceItemTitle}>Laundry Bersih</Text>
        <View style={styles.neutralTag}>
          <Text style={styles.neutralTagText}>Jasa</Text>
        </View>
      </View>
    </View>
  );
}

function HppBepPreviewCard() {
  return (
    <View style={styles.previewStack}>
      <View style={styles.whiteMainCard}>
        <View style={styles.cardTopBetween}>
          <View style={styles.flexShrinkCol}>
            <Text style={styles.eyebrowText}>SIMULASI PRODUK</Text>
            <Text style={styles.productTitleText}>Es Kopi Susu Aren</Text>
          </View>

          <View style={styles.positiveBadge}>
            <Text style={styles.positiveBadgeText}>Margin +37,5%</Text>
          </View>
        </View>

        <View style={styles.metricPairRow}>
          <View style={styles.neutralMetricTile}>
            <Text style={styles.tileLabelNeutral}>HPP / Unit</Text>
            <Text style={styles.tileValueDark}>Rp 12.500</Text>
          </View>

          <View style={styles.brandSoftMetricTile}>
            <Text style={styles.tileLabelBrand}>Harga Jual</Text>
            <Text style={styles.tileValueBrand}>Rp 20.000</Text>
          </View>
        </View>

        {/* Cost vs Profit Ratio Bar */}
        <View style={styles.ratioSection}>
          <View style={styles.ratioBarTrack}>
            <View style={[styles.ratioSegmentCost, { flex: 625 }]} />
            <View style={[styles.ratioSegmentProfit, { flex: 375 }]} />
          </View>
          <View style={styles.ratioLegendRow}>
            <Text style={styles.ratioLegendText}>Modal 62,5%</Text>
            <Text style={styles.ratioLegendProfit}>Laba Rp 7.500 / cup</Text>
          </View>
        </View>

        <View style={styles.cardBottomStrip}>
          <Text style={styles.bepLabel}>Titik Impas (BEP)</Text>
          <Text style={styles.bepValue}>160 cup / bulan</Text>
        </View>
      </View>
    </View>
  );
}

function AiAdvisorPreviewCard() {
  return (
    <View style={styles.previewStack}>
      {/* White Surface Trend Card (#FFFFFF + #E2E8F0 border + #10A37F brand-accent chart) */}
      <View style={styles.trendSurfaceCard}>
        <View>
          <Text style={styles.tileLabelNeutral}>Tren Laba Bersih</Text>
          <View style={styles.trendValueRow}>
            <Text style={styles.trendMainAmount}>Rp 8.450.000</Text>
            <View style={styles.positiveBadge}>
              <Text style={styles.positiveBadgeText}>+14,2%</Text>
            </View>
          </View>
        </View>

        <Svg width={78} height={34} viewBox="0 0 78 34">
          <Defs>
            <SvgGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor={COLORS.brandAccent} stopOpacity="0.22" />
              <Stop offset="100%" stopColor={COLORS.brandAccent} stopOpacity="0.0" />
            </SvgGradient>
          </Defs>
          <Path
            d="M2 28 L18 24 L34 25 L50 15 L64 11 L76 4 L76 32 L2 32 Z"
            fill="url(#sparkFill)"
          />
          <Path
            d="M2 28 L18 24 L34 25 L50 15 L64 11 L76 4"
            fill="none"
            stroke={COLORS.brandAccent}
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      </View>

      {/* DESIGN.md Proactive AI Insight Card: brand-soft (#E6F4EF) + brand-soft-border (#B7E4D5) */}
      <View style={styles.aiInsightCard}>
        <View style={styles.aiHeaderRow}>
          <View style={styles.aiBadgeIcon}>
            <Sparkles size={14} color={COLORS.white} strokeWidth={2.2} />
          </View>
          <Text style={styles.aiHeaderTitle}>Rekomendasi AI BukuUsaha</Text>
        </View>

        <Text style={styles.aiBodyCopy}>
          Margin Kopi Susu stabil di 37,5%. Jaga biaya bahan baku di bawah Rp 9.000 per cup agar target laba bulan ini tercapai.
        </Text>
      </View>
    </View>
  );
}

interface SlideItemProps {
  item: OnboardingSlide;
  index: number;
  slideWidth: number;
  scrollX: SharedValue<number>;
}

function OnboardingSlideItem({
  item,
  index,
  slideWidth,
  scrollX,
}: SlideItemProps) {
  const cardAnimatedStyle = useAnimatedStyle(() => {
    'worklet';
    const safeWidth = slideWidth > 0 ? slideWidth : 1;
    const inputRange = [
      (index - 1) * safeWidth,
      index * safeWidth,
      (index + 1) * safeWidth,
    ];

    const scale = interpolate(
      scrollX.value,
      inputRange,
      [0.93, 1, 0.93],
      Extrapolation.CLAMP,
    );
    const opacity = interpolate(
      scrollX.value,
      inputRange,
      [0.3, 1, 0.3],
      Extrapolation.CLAMP,
    );
    const translateX = interpolate(
      scrollX.value,
      inputRange,
      [-safeWidth * 0.08, 0, safeWidth * 0.08],
      Extrapolation.CLAMP,
    );

    return {
      opacity,
      transform: [{ translateX }, { scale }],
    };
  });

  const titleAnimatedStyle = useAnimatedStyle(() => {
    'worklet';
    const safeWidth = slideWidth > 0 ? slideWidth : 1;
    const inputRange = [
      (index - 1) * safeWidth,
      index * safeWidth,
      (index + 1) * safeWidth,
    ];

    const opacity = interpolate(
      scrollX.value,
      inputRange,
      [0.2, 1, 0.2],
      Extrapolation.CLAMP,
    );
    const translateY = interpolate(
      scrollX.value,
      inputRange,
      [10, 0, -10],
      Extrapolation.CLAMP,
    );

    return {
      opacity,
      transform: [{ translateY }],
    };
  });

  const descriptionAnimatedStyle = useAnimatedStyle(() => {
    'worklet';
    const safeWidth = slideWidth > 0 ? slideWidth : 1;
    const inputRange = [
      (index - 1) * safeWidth,
      index * safeWidth,
      (index + 1) * safeWidth,
    ];

    const opacity = interpolate(
      scrollX.value,
      inputRange,
      [0.2, 1, 0.2],
      Extrapolation.CLAMP,
    );
    const translateX = interpolate(
      scrollX.value,
      inputRange,
      [safeWidth * 0.14, 0, -safeWidth * 0.14],
      Extrapolation.CLAMP,
    );

    return {
      opacity,
      transform: [{ translateX }],
    };
  });

  return (
    <View style={[styles.slideContainer, { width: slideWidth }]}>
      <Animated.View style={[styles.previewStageWrapper, cardAnimatedStyle]}>
        {item.id === 'multi-umkm' ? <MultiUmkmPreviewCard /> : null}
        {item.id === 'hpp-bep' ? <HppBepPreviewCard /> : null}
        {item.id === 'ai-advisor' ? <AiAdvisorPreviewCard /> : null}
      </Animated.View>

      <View style={styles.textBlock}>
        <Animated.Text style={[styles.slideTitle, titleAnimatedStyle]}>
          {item.title}
        </Animated.Text>

        <Animated.Text
          style={[styles.slideDescription, descriptionAnimatedStyle]}
        >
          {item.description}
        </Animated.Text>
      </View>
    </View>
  );
}

interface ProgressBarSegmentProps {
  index: number;
  slideWidth: number;
  scrollX: SharedValue<number>;
}

function ProgressBarSegment({
  index,
  slideWidth,
  scrollX,
}: ProgressBarSegmentProps) {
  const animatedSegmentStyle = useAnimatedStyle(() => {
    'worklet';
    const safeWidth = slideWidth > 0 ? slideWidth : 1;
    const inputRange = [
      (index - 1) * safeWidth,
      index * safeWidth,
      (index + 1) * safeWidth,
    ];

    const width = interpolate(
      scrollX.value,
      inputRange,
      [8, 28, 8],
      Extrapolation.CLAMP,
    );
    const backgroundColor = interpolateColor(
      scrollX.value,
      inputRange,
      ['#CBD5E1', COLORS.brandPrimary, '#CBD5E1'],
    );

    return {
      width,
      backgroundColor,
    };
  });

  return (
    <Animated.View
      style={[styles.progressSegment, animatedSegmentStyle]}
    />
  );
}

export default function OnboardingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();

  const flatListRef = useRef<FlatList<OnboardingSlide>>(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  const slideWidth = windowWidth > 0 ? windowWidth : 360;

  const scrollX = useSharedValue(0);
  const activeSlideShared = useSharedValue(0);

  const onScroll = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollX.value = event.contentOffset.x;
      const safeWidth = slideWidth > 0 ? slideWidth : 1;
      const rawIndex = Math.round(event.contentOffset.x / safeWidth);
      const clampedIndex = Math.max(
        0,
        Math.min(ONBOARDING_SLIDES.length - 1, rawIndex),
      );
      if (clampedIndex !== activeSlideShared.value) {
        activeSlideShared.value = clampedIndex;
        runOnJS(setCurrentIndex)(clampedIndex);
      }
    },
  });

  const isLastSlide = currentIndex === ONBOARDING_SLIDES.length - 1;
  const primaryLabel = isLastSlide ? 'Mulai' : 'Lanjut';

  const handleSkip = () => {
    router.push('/(auth)/login');
  };

  const handlePrimaryPress = () => {
    if (isLastSlide) {
      router.push('/(auth)/login');
      return;
    }

    const nextIndex = Math.min(ONBOARDING_SLIDES.length - 1, currentIndex + 1);
    flatListRef.current?.scrollToOffset({
      offset: nextIndex * slideWidth,
      animated: true,
    });
  };

  const renderSlide = ({ item, index }: ListRenderItemInfo<OnboardingSlide>) => (
    <OnboardingSlideItem
      item={item}
      index={index}
      slideWidth={slideWidth}
      scrollX={scrollX}
    />
  );

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />

      <View
        style={[
          styles.contentContainer,
          {
            paddingTop: insets.top,
            paddingBottom: Math.max(insets.bottom, 12),
          },
        ]}
      >
        {/* Top Bar */}
        <View style={styles.topActionBar}>
          <Text style={styles.stepIndicatorText}>
            {`0${currentIndex + 1} / 0${ONBOARDING_SLIDES.length}`}
          </Text>

          <Pressable
            onPress={handleSkip}
            disabled={isLastSlide}
            accessibilityRole="button"
            accessibilityLabel="Lewati perkenalan"
            style={[
              styles.skipButton,
              { opacity: isLastSlide ? 0 : 1 },
            ]}
          >
            {({ pressed }) => (
              <Text
                style={[
                  styles.skipButtonText,
                  {
                    color: pressed
                      ? COLORS.brandPrimary
                      : COLORS.textSecondary,
                  },
                ]}
              >
                Lewati
              </Text>
            )}
          </Pressable>
        </View>

        {/* Horizontal Mini-UI Slides */}
        <View style={styles.carouselWrapper}>
          <Animated.FlatList
            ref={flatListRef}
            data={ONBOARDING_SLIDES}
            keyExtractor={(item) => item.id}
            renderItem={renderSlide}
            horizontal
            pagingEnabled
            bounces={false}
            overScrollMode="never"
            showsHorizontalScrollIndicator={false}
            scrollEventThrottle={16}
            onScroll={onScroll}
            style={styles.transparentList}
            getItemLayout={(_, index) => ({
              length: slideWidth,
              offset: slideWidth * index,
              index,
            })}
          />
        </View>

        {/* Progress Bars & Primary CTA */}
        <View style={styles.footerContainer}>
          <View
            accessible
            accessibilityLabel="Indikator halaman perkenalan"
            style={styles.progressRow}
          >
            {ONBOARDING_SLIDES.map((slide, index) => (
              <ProgressBarSegment
                key={slide.id}
                index={index}
                slideWidth={slideWidth}
                scrollX={scrollX}
              />
            ))}
          </View>

          <Pressable
            onPress={handlePrimaryPress}
            accessibilityRole="button"
            accessibilityLabel={primaryLabel}
          >
            {({ pressed }) => (
              <View
                style={[
                  styles.primaryCtaButton,
                  {
                    backgroundColor: pressed
                      ? COLORS.brandDark
                      : COLORS.brandPrimary,
                  },
                ]}
              >
                <Text style={styles.primaryCtaText}>{primaryLabel}</Text>
              </View>
            )}
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  /* DESIGN.md bg-canvas (#F6F8F9) */
  root: {
    flex: 1,
    backgroundColor: COLORS.bgCanvas,
  },
  contentContainer: {
    flex: 1,
  },
  topActionBar: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
  },
  stepIndicatorText: {
    fontFamily: FONTS.semibold,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.6,
    color: COLORS.textMuted,
    fontVariant: ['tabular-nums'],
  },
  skipButton: {
    minHeight: 44,
    minWidth: 60,
    paddingHorizontal: 8,
    borderRadius: 8,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  skipButtonText: {
    fontFamily: FONTS.semibold,
    fontSize: 13,
    lineHeight: 18,
  },
  carouselWrapper: {
    flex: 1,
  },
  transparentList: {
    flex: 1,
    backgroundColor: COLORS.bgCanvas,
  },
  slideContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  previewStageWrapper: {
    width: '100%',
    maxWidth: 336,
  },
  previewStack: {
    width: '100%',
    gap: 10,
  },

  /* Slide 1: Hero Card (#0B6B4F -> #064E3B) + White Surface Cards (#FFFFFF) */
  activeBusinessCard: {
    borderRadius: 12,
    padding: 16,
    shadowColor: COLORS.textPrimary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 14,
    elevation: 3,
  },
  businessHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  activeIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  businessTitleCol: {
    flex: 1,
  },
  activeBusinessName: {
    fontFamily: FONTS.semibold,
    fontSize: 15,
    lineHeight: 20,
    color: COLORS.white,
  },
  activeBusinessCategory: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    lineHeight: 16,
    color: '#A7F3D0',
    marginTop: 1,
  },
  activeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
  },
  activeBadgeText: {
    fontFamily: FONTS.semibold,
    fontSize: 11,
    lineHeight: 15,
    color: COLORS.white,
  },
  activeMetricDivider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    marginVertical: 12,
  },
  activeMetricRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  activeMetricLabel: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    lineHeight: 16,
    color: '#D1FAE5',
  },
  activeMetricValue: {
    fontFamily: FONTS.bold,
    fontSize: 15,
    lineHeight: 20,
    color: COLORS.white,
    fontVariant: ['tabular-nums'],
  },
  surfaceListCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.bgSurface,
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    shadowColor: COLORS.textPrimary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },
  subtleIconBox: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: COLORS.bgSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  surfaceItemTitle: {
    flex: 1,
    fontFamily: FONTS.semibold,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.textPrimary,
  },
  neutralTag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: COLORS.bgSubtle,
  },
  neutralTagText: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    lineHeight: 15,
    color: COLORS.textSecondary,
  },

  /* Slide 2: Clean White Calculation Card (#FFFFFF + #E2E8F0) */
  whiteMainCard: {
    backgroundColor: COLORS.bgSurface,
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
    borderRadius: 12,
    padding: 16,
    shadowColor: COLORS.textPrimary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
  },
  cardTopBetween: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  flexShrinkCol: {
    flex: 1,
  },
  eyebrowText: {
    fontFamily: FONTS.semibold,
    fontSize: 10,
    lineHeight: 14,
    letterSpacing: 0.6,
    color: COLORS.textMuted,
  },
  productTitleText: {
    fontFamily: FONTS.bold,
    fontSize: 16,
    lineHeight: 22,
    color: COLORS.textPrimary,
    marginTop: 2,
  },
  positiveBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: COLORS.brandSoft,
    borderWidth: 1,
    borderColor: COLORS.brandSoftBorder,
  },
  positiveBadgeText: {
    fontFamily: FONTS.semibold,
    fontSize: 11,
    lineHeight: 15,
    color: COLORS.semanticIncome,
    fontVariant: ['tabular-nums'],
  },
  metricPairRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  neutralMetricTile: {
    flex: 1,
    backgroundColor: COLORS.bgCanvas,
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
    borderRadius: 10,
    padding: 12,
  },
  brandSoftMetricTile: {
    flex: 1,
    backgroundColor: COLORS.brandSoft,
    borderWidth: 1,
    borderColor: COLORS.brandSoftBorder,
    borderRadius: 10,
    padding: 12,
  },
  tileLabelNeutral: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    lineHeight: 15,
    color: COLORS.textSecondary,
  },
  tileLabelBrand: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    lineHeight: 15,
    color: COLORS.brandPrimary,
  },
  tileValueDark: {
    fontFamily: FONTS.bold,
    fontSize: 16,
    lineHeight: 22,
    color: COLORS.textPrimary,
    marginTop: 4,
    fontVariant: ['tabular-nums'],
  },
  tileValueBrand: {
    fontFamily: FONTS.bold,
    fontSize: 16,
    lineHeight: 22,
    color: COLORS.brandPrimary,
    marginTop: 4,
    fontVariant: ['tabular-nums'],
  },
  ratioSection: {
    marginTop: 14,
  },
  ratioBarTrack: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    flexDirection: 'row',
    gap: 3,
  },
  ratioSegmentCost: {
    backgroundColor: COLORS.bgSubtle,
    borderRadius: 4,
  },
  ratioSegmentProfit: {
    backgroundColor: COLORS.brandPrimary,
    borderRadius: 4,
  },
  ratioLegendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  ratioLegendText: {
    fontFamily: FONTS.regular,
    fontSize: 11,
    lineHeight: 15,
    color: COLORS.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  ratioLegendProfit: {
    fontFamily: FONTS.semibold,
    fontSize: 11,
    lineHeight: 15,
    color: COLORS.brandPrimary,
    fontVariant: ['tabular-nums'],
  },
  cardBottomStrip: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderDefault,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bepLabel: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.textSecondary,
  },
  bepValue: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.textPrimary,
    fontVariant: ['tabular-nums'],
  },

  /* Slide 3: White Trend Surface + brand-soft Proactive AI Insight Card */
  trendSurfaceCard: {
    backgroundColor: COLORS.bgSurface,
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: COLORS.textPrimary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },
  trendValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  trendMainAmount: {
    fontFamily: FONTS.bold,
    fontSize: 17,
    lineHeight: 23,
    color: COLORS.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  aiInsightCard: {
    backgroundColor: COLORS.brandSoft,
    borderWidth: 1,
    borderColor: COLORS.brandSoftBorder,
    borderRadius: 12,
    padding: 16,
  },
  aiHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  aiBadgeIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: COLORS.brandPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  aiHeaderTitle: {
    fontFamily: FONTS.semibold,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.brandDark,
  },
  aiBodyCopy: {
    marginTop: 10,
    fontFamily: FONTS.medium,
    fontSize: 13,
    lineHeight: 20,
    color: COLORS.textPrimary,
  },

  /* Shared Slide Copy & Footer */
  textBlock: {
    width: '100%',
    alignItems: 'center',
    marginTop: 28,
  },
  slideTitle: {
    fontFamily: FONTS.bold,
    fontSize: 24,
    lineHeight: 32,
    letterSpacing: -0.4,
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  slideDescription: {
    marginTop: 10,
    fontFamily: FONTS.regular,
    fontSize: 14,
    lineHeight: 21,
    color: COLORS.textSecondary,
    textAlign: 'center',
    maxWidth: 300,
  },
  footerContainer: {
    paddingHorizontal: 24,
    paddingBottom: 6,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 18,
  },
  progressSegment: {
    height: 4,
    borderRadius: 4,
  },
  primaryCtaButton: {
    width: '100%',
    height: 52,
    minHeight: 52,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryCtaText: {
    fontFamily: FONTS.semibold,
    fontSize: 15,
    lineHeight: 20,
    color: COLORS.white,
  },
});
