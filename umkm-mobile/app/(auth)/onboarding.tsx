import React, { memo, useCallback, useMemo, useRef, useState } from 'react';
import {
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  Extrapolation,
  SharedValue,
  cancelAnimation,
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  Line,
  LinearGradient as SvgLinearGradient,
  Path,
  RadialGradient,
  Stop,
  SvgXml,
} from 'react-native-svg';
import {
  CHAT_BOT_SVG,
  MULTI_DEVICE_SVG,
  SITE_STATS_SVG,
} from '../../components/onboarding/storysetIllustrations';
import { setHasSeenOnboarding } from '../../lib/onboardingStorage';
import { COLORS, FONTS } from '../../lib/tokens';

/**
 * Silky critically-damped spring config (smooth acceleration on frame 1,
 * continuous velocity on rapid taps or swipe release, zero bounce wobble).
 */
const SILKY_SPRING_CONFIG = {
  mass: 1,
  damping: 26,
  stiffness: 145,
  overshootClamping: false,
  restDisplacementThreshold: 0.001,
  restSpeedThreshold: 0.001,
} as const;

interface MeshOrbSpec {
  cx: string;
  cy: string;
  rx: string;
  ry: string;
  color: string;
  opacity: string;
}

interface OnboardingSlide {
  id: string;
  title: string;
  description: string;
  svgXml: string;
  svgWidthRatio: number;
  meshColors: readonly [string, string, string, string];
  topOrb: MeshOrbSpec;
  bottomOrb: MeshOrbSpec;
}

const ONBOARDING_SLIDES: readonly OnboardingSlide[] = [
  {
    id: 'multi-umkm',
    title: 'Kelola Banyak UMKM\ndalam Satu Akun',
    description:
      'Pisahkan pembukuan kuliner, retail, dan jasa tanpa laporan saling tercampur.',
    svgXml: MULTI_DEVICE_SVG,
    svgWidthRatio: 0.9,
    meshColors: ['#C4E7DA', '#EAF6F1', '#F8FCFA', '#D6EFE5'],
    topOrb: {
      cx: '44',
      cy: '92',
      rx: '225',
      ry: '190',
      color: '#93D6BE',
      opacity: '0.38',
    },
    bottomOrb: {
      cx: '348',
      cy: '772',
      rx: '240',
      ry: '205',
      color: '#ACE1CE',
      opacity: '0.42',
    },
  },
  {
    id: 'hpp-bep',
    title: 'Hitung HPP, Margin\n& BEP Otomatis',
    description:
      'Ketahui modal per produk, harga jual aman, dan target balik modal secara akurat.',
    svgXml: SITE_STATS_SVG,
    svgWidthRatio: 0.96,
    meshColors: ['#C1E3EC', '#E8F4F7', '#F8FBFC', '#D4EDE6'],
    topOrb: {
      cx: '346',
      cy: '104',
      rx: '230',
      ry: '195',
      color: '#8ED0E0',
      opacity: '0.36',
    },
    bottomOrb: {
      cx: '46',
      cy: '766',
      rx: '235',
      ry: '200',
      color: '#ABE0D1',
      opacity: '0.4',
    },
  },
  {
    id: 'ai-advisor',
    title: 'Konsultan Bisnis AI\nBerbasis Data Asli',
    description:
      'Analisis laba rugi dan rekomendasi strategi langsung dari catatan UMKM Anda.',
    svgXml: CHAT_BOT_SVG,
    svgWidthRatio: 0.9,
    meshColors: ['#BEE6D6', '#E6F6EF', '#F8FCFA', '#D1EDE0'],
    topOrb: {
      cx: '195',
      cy: '84',
      rx: '245',
      ry: '185',
      color: '#88D3B8',
      opacity: '0.37',
    },
    bottomOrb: {
      cx: '336',
      cy: '776',
      rx: '245',
      ry: '208',
      color: '#AFE3CF',
      opacity: '0.44',
    },
  },
];

interface SlideMeshLayerProps {
  index: number;
  stepProgress: SharedValue<number>;
  meshColors: readonly [string, string, string, string];
  topOrb: MeshOrbSpec;
  bottomOrb: MeshOrbSpec;
}

const SlideMeshLayer = memo(function SlideMeshLayer({
  index,
  stepProgress,
  meshColors,
  topOrb,
  bottomOrb,
}: SlideMeshLayerProps) {
  const animatedOpacityStyle = useAnimatedStyle(() => {
    'worklet';
    if (index === 0) {
      return { opacity: 1 };
    }
    const opacity = interpolate(
      stepProgress.value,
      [index - 1, index, index + 1],
      [0, 1, 0],
      Extrapolation.CLAMP,
    );
    return { opacity };
  });

  const topOrbId = `meshTopOrb_${index}`;
  const bottomOrbId = `meshBottomOrb_${index}`;

  return (
    <Animated.View
      pointerEvents="none"
      renderToHardwareTextureAndroid
      shouldRasterizeIOS
      style={[StyleSheet.absoluteFill, animatedOpacityStyle]}
    >
      <LinearGradient
        colors={[meshColors[0], meshColors[1], meshColors[2], meshColors[3]]}
        locations={[0, 0.38, 0.7, 1]}
        start={{ x: 0.08, y: 0 }}
        end={{ x: 0.92, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 390 844"
        preserveAspectRatio="none"
        style={StyleSheet.absoluteFill}
      >
        <Defs>
          <RadialGradient id={topOrbId} cx="50%" cy="50%" rx="50%" ry="50%">
            <Stop
              offset="0%"
              stopColor={topOrb.color}
              stopOpacity={topOrb.opacity}
            />
            <Stop offset="100%" stopColor={topOrb.color} stopOpacity="0" />
          </RadialGradient>

          <RadialGradient id={bottomOrbId} cx="50%" cy="50%" rx="50%" ry="50%">
            <Stop
              offset="0%"
              stopColor={bottomOrb.color}
              stopOpacity={bottomOrb.opacity}
            />
            <Stop offset="100%" stopColor={bottomOrb.color} stopOpacity="0" />
          </RadialGradient>
        </Defs>

        <Ellipse
          cx={topOrb.cx}
          cy={topOrb.cy}
          rx={topOrb.rx}
          ry={topOrb.ry}
          fill={`url(#${topOrbId})`}
        />
        <Ellipse
          cx={bottomOrb.cx}
          cy={bottomOrb.cy}
          rx={bottomOrb.rx}
          ry={bottomOrb.ry}
          fill={`url(#${bottomOrbId})`}
        />
      </Svg>
    </Animated.View>
  );
});

const VERTICAL_GRID_XS = [36, 84, 132, 180, 228, 276, 324, 372, 420, 468, 516] as const;
const HORIZONTAL_GRID_SPECS = [
  { y: 48, opacity: '0.075' },
  { y: 96, opacity: '0.068' },
  { y: 144, opacity: '0.056' },
  { y: 192, opacity: '0.042' },
  { y: 240, opacity: '0.028' },
  { y: 288, opacity: '0.014' },
] as const;

const FintechPanoramicPattern = memo(function FintechPanoramicPattern() {
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox="0 0 540 844"
      preserveAspectRatio="xMidYMid slice"
    >
      <Defs>
        <SvgLinearGradient id="vGridFade" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0%" stopColor="#0B6B4F" stopOpacity="0.08" />
          <Stop offset="52%" stopColor="#0B6B4F" stopOpacity="0.04" />
          <Stop offset="100%" stopColor="#0B6B4F" stopOpacity="0" />
        </SvgLinearGradient>

        <SvgLinearGradient id="topRibbonGrad" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0%" stopColor="#10A37F" stopOpacity="0.16" />
          <Stop offset="55%" stopColor="#0B6B4F" stopOpacity="0.06" />
          <Stop offset="100%" stopColor="#0B6B4F" stopOpacity="0" />
        </SvgLinearGradient>

        <SvgLinearGradient id="bottomRibbonGrad" x1="0" y1="1" x2="1" y2="0">
          <Stop offset="0%" stopColor="#0B6B4F" stopOpacity="0.15" />
          <Stop offset="55%" stopColor="#10A37F" stopOpacity="0.05" />
          <Stop offset="100%" stopColor="#10A37F" stopOpacity="0" />
        </SvgLinearGradient>
      </Defs>

      <Path
        d="M 270 -20 C 370 10, 460 95, 560 210 L 560 -20 Z"
        fill="url(#topRibbonGrad)"
      />
      <Path
        d="M -20 690 C 95 725, 195 785, 300 864 L -20 864 Z"
        fill="url(#bottomRibbonGrad)"
      />

      <G>
        {VERTICAL_GRID_XS.map((x) => (
          <Line
            key={`vg_${x}`}
            x1={x}
            y1="0"
            x2={x}
            y2="336"
            stroke="url(#vGridFade)"
            strokeWidth="1"
          />
        ))}
        {HORIZONTAL_GRID_SPECS.map((row) => (
          <Line
            key={`hg_${row.y}`}
            x1="0"
            y1={row.y}
            x2="540"
            y2={row.y}
            stroke="#0B6B4F"
            strokeOpacity={row.opacity}
            strokeWidth="1"
          />
        ))}

        <Circle cx="84" cy="96" r="2.2" fill="#0B6B4F" fillOpacity="0.18" />
        <Circle cx="228" cy="96" r="2.2" fill="#10A37F" fillOpacity="0.22" />
        <Circle cx="372" cy="144" r="2.2" fill="#0B6B4F" fillOpacity="0.18" />
        <Circle cx="468" cy="96" r="2.2" fill="#10A37F" fillOpacity="0.2" />
        <Circle cx="132" cy="192" r="2" fill="#0B6B4F" fillOpacity="0.14" />

        <Path
          d="M 176 144 H 184 M 180 140 V 148"
          stroke="#0B6B4F"
          strokeOpacity="0.22"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <Path
          d="M 320 96 H 328 M 324 92 V 100"
          stroke="#10A37F"
          strokeOpacity="0.24"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <Path
          d="M 416 192 H 424 M 420 188 V 196"
          stroke="#0B6B4F"
          strokeOpacity="0.18"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </G>

      <G fill="none">
        <Path
          d="M -30 292 C 115 205, 275 348, 570 168"
          stroke="#0B6B4F"
          strokeOpacity="0.11"
          strokeWidth="1.2"
        />
        <Path
          d="M -30 312 C 130 222, 285 362, 570 192"
          stroke="#10A37F"
          strokeOpacity="0.14"
          strokeWidth="1.1"
        />
        <Path
          d="M -30 332 C 145 240, 295 376, 570 216"
          stroke="#0B6B4F"
          strokeOpacity="0.09"
          strokeWidth="1"
        />
        <Path
          d="M -30 138 C 160 225, 340 65, 570 152"
          stroke="#10A37F"
          strokeOpacity="0.09"
          strokeWidth="1"
          strokeDasharray="6 8"
        />
      </G>

      <G fill="none">
        <Path
          d="M -30 742 C 155 692, 345 815, 570 726"
          stroke="#0B6B4F"
          strokeOpacity="0.085"
          strokeWidth="1.1"
        />
        <Path
          d="M -30 766 C 165 714, 355 832, 570 750"
          stroke="#10A37F"
          strokeOpacity="0.11"
          strokeWidth="1"
        />
        <Path
          d="M -30 790 C 175 736, 365 848, 570 774"
          stroke="#0B6B4F"
          strokeOpacity="0.07"
          strokeWidth="1"
        />
      </G>
    </Svg>
  );
});

interface SharedPortalStageBackdropProps {
  width: number;
  height: number;
  stepProgress: SharedValue<number>;
}

/**
 * Hardware-rasterized rotating center portal behind the active SVG.
 * Uses smooth C1-continuous cosine wave `(1 - cos(2 * pi * p)) * 0.5`
 * so derivative is 0 at every resting step (zero kink at step boundaries).
 */
const SharedPortalStageBackdrop = memo(function SharedPortalStageBackdrop({
  width,
  height,
  stepProgress,
}: SharedPortalStageBackdropProps) {
  const glowBloomStyle = useAnimatedStyle(() => {
    'worklet';
    const smoothPulse = (1 - Math.cos(stepProgress.value * Math.PI * 2)) * 0.5;
    return {
      opacity: 0.88 + 0.12 * smoothPulse,
      transform: [{ scale: 1 + 0.1 * smoothPulse }],
    };
  });

  const orbitDialStyle = useAnimatedStyle(() => {
    'worklet';
    const smoothPulse = (1 - Math.cos(stepProgress.value * Math.PI * 2)) * 0.5;
    const rotateDeg = stepProgress.value * 64;
    return {
      transform: [
        { scale: 1 + 0.07 * smoothPulse },
        { rotate: `${rotateDeg}deg` },
      ],
    };
  });

  const floorContactStyle = useAnimatedStyle(() => {
    'worklet';
    const smoothPulse = (1 - Math.cos(stepProgress.value * Math.PI * 2)) * 0.5;
    return {
      opacity: 1 - 0.28 * smoothPulse,
      transform: [{ scaleX: 1 - 0.16 * smoothPulse }],
    };
  });

  const dialSize = Math.min(width, height);

  return (
    <View
      pointerEvents="none"
      style={[styles.sharedPortalContainer, { width, height }]}
    >
      <Animated.View
        renderToHardwareTextureAndroid
        shouldRasterizeIOS
        style={[StyleSheet.absoluteFill, glowBloomStyle]}
      >
        <Svg width="100%" height="100%" viewBox="0 0 320 300">
          <Defs>
            <RadialGradient id="portalGlow" cx="50%" cy="48%" rx="48%" ry="46%">
              <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.82" />
              <Stop offset="52%" stopColor="#CDECE0" stopOpacity="0.42" />
              <Stop offset="100%" stopColor="#EAF6F1" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Ellipse cx="160" cy="142" rx="150" ry="134" fill="url(#portalGlow)" />
        </Svg>
      </Animated.View>

      <Animated.View
        renderToHardwareTextureAndroid
        shouldRasterizeIOS
        style={[{ width: dialSize, height: dialSize }, orbitDialStyle]}
      >
        <Svg width="100%" height="100%" viewBox="0 0 300 300">
          <Circle
            cx="150"
            cy="150"
            r="122"
            fill="none"
            stroke="#0B6B4F"
            strokeOpacity="0.12"
            strokeWidth="1.1"
            strokeDasharray="6 8"
          />
          <Circle
            cx="150"
            cy="150"
            r="90"
            fill="none"
            stroke="#10A37F"
            strokeOpacity="0.18"
            strokeWidth="1.2"
          />
          <Path
            d="M150 22 L154 28 L150 34 L146 28 Z"
            fill="#10A37F"
            fillOpacity="0.34"
          />
          <Path
            d="M272 150 L266 154 L260 150 L266 146 Z"
            fill="#0B6B4F"
            fillOpacity="0.26"
          />
          <Circle cx="58" cy="72" r="4" fill="#10A37F" fillOpacity="0.28" />
          <Circle cx="238" cy="232" r="4.5" fill="#0B6B4F" fillOpacity="0.22" />
        </Svg>
      </Animated.View>

      <Animated.View
        renderToHardwareTextureAndroid
        shouldRasterizeIOS
        style={[
          styles.floorShadowWrapper,
          { width: Math.min(260, width * 0.8) },
          floorContactStyle,
        ]}
      >
        <Svg width="100%" height="36" viewBox="0 0 260 36">
          <Defs>
            <RadialGradient id="portalFloor" cx="50%" cy="50%" rx="50%" ry="50%">
              <Stop offset="0%" stopColor="#064E3B" stopOpacity="0.18" />
              <Stop offset="65%" stopColor="#0B6B4F" stopOpacity="0.06" />
              <Stop offset="100%" stopColor="#EAF6F1" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Ellipse cx="130" cy="18" rx="122" ry="15" fill="url(#portalFloor)" />
        </Svg>
      </Animated.View>
    </View>
  );
});

interface IllustrationGraphicProps {
  xml: string;
}

const MemoizedStorysetSvg = memo(function MemoizedStorysetSvg({
  xml,
}: IllustrationGraphicProps) {
  return <SvgXml xml={xml} width="100%" height="100%" />;
});

interface PinnedPortalSceneProps {
  item: OnboardingSlide;
  index: number;
  stageWidth: number;
  illustrationHeight: number;
  stepProgress: SharedValue<number>;
}

/**
 * Memoized & GPU-texture-cached scene:
 * Zero React re-renders during page transitions, pure 2D GPU quad transforms
 * (scale + translateY + opacity) for locked 60/120fps smoothness on Android & iOS.
 */
const PinnedPortalScene = memo(function PinnedPortalScene({
  item,
  index,
  stageWidth,
  illustrationHeight,
  stepProgress,
}: PinnedPortalSceneProps) {
  const illustrationPortalStyle = useAnimatedStyle(() => {
    'worklet';
    const delta = stepProgress.value - index;

    const opacity =
      delta >= 0
        ? interpolate(
            delta,
            [0, 0.28, 0.68],
            [1, 0.62, 0],
            Extrapolation.CLAMP,
          )
        : interpolate(
            delta,
            [-0.84, -0.35, 0],
            [0, 0.68, 1],
            Extrapolation.CLAMP,
          );

    const scale =
      delta >= 0
        ? interpolate(delta, [0, 0.74], [1, 1.11], Extrapolation.CLAMP)
        : interpolate(delta, [-0.88, 0], [0.84, 1], Extrapolation.CLAMP);

    const translateY =
      delta >= 0
        ? interpolate(delta, [0, 0.74], [0, -18], Extrapolation.CLAMP)
        : interpolate(delta, [-0.88, 0], [22, 0], Extrapolation.CLAMP);

    return {
      opacity,
      transform: [{ translateY }, { scale }],
    };
  });

  const titlePortalStyle = useAnimatedStyle(() => {
    'worklet';
    const delta = stepProgress.value - index;

    const opacity =
      delta >= 0
        ? interpolate(delta, [0, 0.56], [1, 0], Extrapolation.CLAMP)
        : interpolate(delta, [-0.78, -0.06], [0, 1], Extrapolation.CLAMP);

    const translateY =
      delta >= 0
        ? interpolate(delta, [0, 0.6], [0, -16], Extrapolation.CLAMP)
        : interpolate(delta, [-0.8, 0], [18, 0], Extrapolation.CLAMP);

    return {
      opacity,
      transform: [{ translateY }],
    };
  });

  const descriptionPortalStyle = useAnimatedStyle(() => {
    'worklet';
    const delta = stepProgress.value - index;

    const opacity =
      delta >= 0
        ? interpolate(delta, [0.04, 0.62], [1, 0], Extrapolation.CLAMP)
        : interpolate(delta, [-0.66, 0], [0, 1], Extrapolation.CLAMP);

    const translateY =
      delta >= 0
        ? interpolate(delta, [0.04, 0.64], [0, -13], Extrapolation.CLAMP)
        : interpolate(delta, [-0.68, 0], [16, 0], Extrapolation.CLAMP);

    return {
      opacity,
      transform: [{ translateY }],
    };
  });

  const svgWidth = Math.min(350, Math.round(stageWidth * item.svgWidthRatio));

  return (
    <View pointerEvents="none" style={styles.pinnedSceneOverlay}>
      <View
        style={[
          styles.illustrationStageSlot,
          { height: illustrationHeight + 28 },
        ]}
      >
        <Animated.View
          renderToHardwareTextureAndroid
          shouldRasterizeIOS
          style={[
            styles.svgForegroundWrapper,
            { width: svgWidth, height: illustrationHeight },
            illustrationPortalStyle,
          ]}
        >
          <MemoizedStorysetSvg xml={item.svgXml} />
        </Animated.View>
      </View>

      <View style={styles.textBlock}>
        <Animated.Text style={[styles.slideTitle, titlePortalStyle]}>
          {item.title}
        </Animated.Text>

        <Animated.Text
          style={[styles.slideDescription, descriptionPortalStyle]}
        >
          {item.description}
        </Animated.Text>
      </View>
    </View>
  );
});

interface ProgressBarSegmentProps {
  index: number;
  stepProgress: SharedValue<number>;
}

const ProgressBarSegment = memo(function ProgressBarSegment({
  index,
  stepProgress,
}: ProgressBarSegmentProps) {
  const animatedSegmentStyle = useAnimatedStyle(() => {
    'worklet';
    const inputRange = [index - 1, index, index + 1];

    const width = interpolate(
      stepProgress.value,
      inputRange,
      [8, 28, 8],
      Extrapolation.CLAMP,
    );
    const backgroundColor = interpolateColor(
      stepProgress.value,
      inputRange,
      ['#9EC2B5', COLORS.brandPrimary, '#9EC2B5'],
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
});

export default function OnboardingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();

  const [currentIndex, setCurrentIndex] = useState(0);
  const targetIndexRef = useRef(0);
  const dragStartProgressRef = useRef(0);

  const stageWidth = windowWidth > 0 ? windowWidth : 360;
  const illustrationHeight = Math.round(
    Math.min(304, Math.max(216, windowHeight * 0.37)),
  );

  const stepProgress = useSharedValue(0);
  const ctaPressScale = useSharedValue(1);

  const animateToStep = useCallback(
    (nextIndex: number, initialVelocity = 0) => {
      const clamped = Math.max(
        0,
        Math.min(ONBOARDING_SLIDES.length - 1, nextIndex),
      );

      if (reducedMotion) {
        stepProgress.value = withTiming(clamped, { duration: 150 });
      } else {
        // Start UI-thread spring FIRST before any JS state commit
        stepProgress.value = withSpring(clamped, {
          ...SILKY_SPRING_CONFIG,
          velocity: initialVelocity,
        });
      }

      if (targetIndexRef.current !== clamped) {
        targetIndexRef.current = clamped;
        setCurrentIndex(clamped);
      }
    },
    [reducedMotion, stepProgress],
  );

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, gesture) =>
          Math.abs(gesture.dx) > 8 &&
          Math.abs(gesture.dx) > Math.abs(gesture.dy),
        onPanResponderGrant: () => {
          cancelAnimation(stepProgress);
          dragStartProgressRef.current = stepProgress.value;
        },
        onPanResponderMove: (_, gesture) => {
          const dragSpan = Math.max(220, stageWidth * 0.78);
          const rawNext = dragStartProgressRef.current - gesture.dx / dragSpan;
          const maxIdx = ONBOARDING_SLIDES.length - 1;
          // Soft rubber-band resistance at boundaries
          let bounded = rawNext;
          if (rawNext < 0) {
            bounded = 0;
          } else if (rawNext > maxIdx) {
            bounded = maxIdx;
          }
          stepProgress.value = bounded;
        },
        onPanResponderRelease: (_, gesture) => {
          const maxIdx = ONBOARDING_SLIDES.length - 1;
          const dragSpan = Math.max(220, stageWidth * 0.78);
          const progressVelocity = (-gesture.vx * 1000) / dragSpan;
          let destination = Math.round(stepProgress.value);

          if (gesture.vx < -0.28 || gesture.dx < -stageWidth * 0.2) {
            destination = Math.min(
              maxIdx,
              Math.floor(dragStartProgressRef.current) + 1,
            );
          } else if (gesture.vx > 0.28 || gesture.dx > stageWidth * 0.2) {
            destination = Math.max(
              0,
              Math.ceil(dragStartProgressRef.current) - 1,
            );
          }

          animateToStep(
            destination,
            Math.max(-3.5, Math.min(3.5, progressVelocity)),
          );
        },
        onPanResponderTerminate: () => {
          animateToStep(Math.round(stepProgress.value), 0);
        },
      }),
    [animateToStep, stageWidth, stepProgress],
  );

  const panoramicDepthStyle = useAnimatedStyle(() => {
    'worklet';
    const maxIdx = ONBOARDING_SLIDES.length - 1;
    const translateY = interpolate(
      stepProgress.value,
      [0, maxIdx],
      [0, -18],
      Extrapolation.CLAMP,
    );
    const translateX = interpolate(
      stepProgress.value,
      [0, maxIdx],
      [0, -36],
      Extrapolation.CLAMP,
    );

    return {
      transform: [{ translateX }, { translateY }],
    };
  });

  const ctaAnimatedStyle = useAnimatedStyle(() => {
    'worklet';
    return {
      transform: [{ scale: ctaPressScale.value }],
    };
  });

  const isLastSlide = currentIndex === ONBOARDING_SLIDES.length - 1;
  const primaryLabel = isLastSlide ? 'Mulai' : 'Lanjut';

  const handleSkip = () => {
    void setHasSeenOnboarding();
    router.push('/(auth)/login');
  };

  const handlePrimaryPress = () => {
    if (targetIndexRef.current >= ONBOARDING_SLIDES.length - 1) {
      void setHasSeenOnboarding();
      router.push('/(auth)/login');
      return;
    }

    animateToStep(targetIndexRef.current + 1, 0);
  };

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />

      {/* Layer 1: GPU-Cached Soft Mesh Mint-White Gradients */}
      {ONBOARDING_SLIDES.map((slide, index) => (
        <SlideMeshLayer
          key={`mesh_${slide.id}`}
          index={index}
          stepProgress={stepProgress}
          meshColors={slide.meshColors}
          topOrb={slide.topOrb}
          bottomOrb={slide.bottomOrb}
        />
      ))}

      {/* Layer 2: GPU-Cached Fintech Architectural Pattern */}
      <Animated.View
        pointerEvents="none"
        renderToHardwareTextureAndroid
        shouldRasterizeIOS
        style={[
          styles.panoramicPatternWrapper,
          { width: stageWidth + 48 },
          panoramicDepthStyle,
        ]}
      >
        <FintechPanoramicPattern />
      </Animated.View>

      {/* Layer 3: Foreground Interactive Content */}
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
                      : '#334155',
                  },
                ]}
              >
                Lewati
              </Text>
            )}
          </Pressable>
        </View>

        {/* Pinned Non-Slide Depth Portal Stage */}
        <View
          style={styles.portalStageArea}
          {...panResponder.panHandlers}
        >
          <View style={styles.sharedBackdropPositioner} pointerEvents="none">
            <View
              style={[
                styles.illustrationStageSlot,
                { height: illustrationHeight + 28 },
              ]}
            >
              <SharedPortalStageBackdrop
                width={Math.min(360, Math.round(stageWidth * 0.94))}
                height={illustrationHeight + 28}
                stepProgress={stepProgress}
              />
            </View>
            <View style={styles.portalTextSpacer} />
          </View>

          {ONBOARDING_SLIDES.map((slide, index) => (
            <PinnedPortalScene
              key={slide.id}
              item={slide}
              index={index}
              stageWidth={stageWidth}
              illustrationHeight={illustrationHeight}
              stepProgress={stepProgress}
            />
          ))}
        </View>

        {/* Clean Open Footer */}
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
                stepProgress={stepProgress}
              />
            ))}
          </View>

          <Animated.View style={ctaAnimatedStyle}>
            <Pressable
              onPress={handlePrimaryPress}
              onPressIn={() => {
                ctaPressScale.value = withSpring(0.975, {
                  damping: 18,
                  stiffness: 320,
                });
              }}
              onPressOut={() => {
                ctaPressScale.value = withSpring(1, {
                  damping: 16,
                  stiffness: 280,
                });
              }}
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
          </Animated.View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#EAF6F1',
  },
  panoramicPatternWrapper: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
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
    color: '#475569',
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
  portalStageArea: {
    flex: 1,
    justifyContent: 'center',
  },
  sharedBackdropPositioner: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  sharedPortalContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  floorShadowWrapper: {
    position: 'absolute',
    bottom: 6,
    alignItems: 'center',
  },
  portalTextSpacer: {
    height: 140,
    marginTop: 22,
  },
  pinnedSceneOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  illustrationStageSlot: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  svgForegroundWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  textBlock: {
    width: '100%',
    height: 140,
    alignItems: 'center',
    justifyContent: 'flex-start',
    marginTop: 22,
    paddingHorizontal: 4,
  },
  slideTitle: {
    fontFamily: FONTS.bold,
    fontSize: 25,
    lineHeight: 33,
    letterSpacing: -0.4,
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  slideDescription: {
    marginTop: 10,
    fontFamily: FONTS.regular,
    fontSize: 14,
    lineHeight: 21,
    color: '#475569',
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
    shadowColor: '#064E3B',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 4,
  },
  primaryCtaText: {
    fontFamily: FONTS.semibold,
    fontSize: 15,
    lineHeight: 20,
    color: COLORS.white,
  },
});
