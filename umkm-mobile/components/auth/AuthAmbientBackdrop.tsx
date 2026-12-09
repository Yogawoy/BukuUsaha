import React, { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  Extrapolation,
  SharedValue,
  interpolate,
  useAnimatedStyle,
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

export type AuthBackdropVariant =
  | 'login'
  | 'register'
  | 'setup-1'
  | 'setup-2'
  | 'setup-3';

const VARIANT_CONFIG: Record<
  AuthBackdropVariant,
  {
    meshColors: readonly [string, string, string, string];
    topOrb: { cx: string; cy: string; color: string; opacity: string };
    bottomOrb: { cx: string; cy: string; color: string; opacity: string };
    startRotateDeg: number;
  }
> = {
  login: {
    meshColors: ['#C4E7DA', '#EAF6F1', '#F9FCFB', '#D7EFE6'],
    topOrb: { cx: '52', cy: '88', color: '#92D6BE', opacity: '0.36' },
    bottomOrb: { cx: '344', cy: '774', color: '#ACE1CE', opacity: '0.4' },
    startRotateDeg: -34,
  },
  register: {
    meshColors: ['#C1E3EC', '#E9F5F7', '#F9FCFB', '#D4EDE6'],
    topOrb: { cx: '338', cy: '94', color: '#8ED0E0', opacity: '0.35' },
    bottomOrb: { cx: '48', cy: '770', color: '#ABE0D1', opacity: '0.4' },
    startRotateDeg: 34,
  },
  'setup-1': {
    meshColors: ['#C4E7DA', '#EAF6F1', '#F9FCFB', '#D7EFE6'],
    topOrb: { cx: '48', cy: '82', color: '#92D6BE', opacity: '0.36' },
    bottomOrb: { cx: '346', cy: '778', color: '#ACE1CE', opacity: '0.4' },
    startRotateDeg: -24,
  },
  'setup-2': {
    meshColors: ['#C1E3EC', '#E9F5F7', '#F9FCFB', '#D4EDE6'],
    topOrb: { cx: '195', cy: '78', color: '#8ED0E0', opacity: '0.35' },
    bottomOrb: { cx: '52', cy: '774', color: '#ABE0D1', opacity: '0.4' },
    startRotateDeg: 0,
  },
  'setup-3': {
    meshColors: ['#BEE6D6', '#E6F6EF', '#F8FCFA', '#D1EDE0'],
    topOrb: { cx: '340', cy: '86', color: '#88D3B8', opacity: '0.37' },
    bottomOrb: { cx: '332', cy: '776', color: '#AFE3CF', opacity: '0.42' },
    startRotateDeg: 24,
  },
};

const VERTICAL_GRID_XS = [36, 84, 132, 180, 228, 276, 324, 372] as const;
const HORIZONTAL_GRID_SPECS = [
  { y: 44, opacity: '0.072' },
  { y: 88, opacity: '0.062' },
  { y: 132, opacity: '0.048' },
  { y: 176, opacity: '0.032' },
  { y: 220, opacity: '0.016' },
] as const;

export interface AuthMeshBackdropProps {
  variant: AuthBackdropVariant;
}

/**
 * Full-screen Soft Mesh Mint-White canvas + Architectural Blueprint Grid,
 * Sculptural Corner Ribbons, and Guilloche Wave Contours matching Onboarding.
 * Keeps the central form input area ultra-bright and clear for input legibility.
 */
export const AuthMeshBackdrop = memo(function AuthMeshBackdrop({
  variant,
}: AuthMeshBackdropProps) {
  const cfg = VARIANT_CONFIG[variant];
  const topOrbId = `authTopOrb_${variant}`;
  const bottomOrbId = `authBottomOrb_${variant}`;

  return (
    <View
      pointerEvents="none"
      renderToHardwareTextureAndroid
      shouldRasterizeIOS
      style={StyleSheet.absoluteFill}
    >
      <LinearGradient
        colors={[
          cfg.meshColors[0],
          cfg.meshColors[1],
          cfg.meshColors[2],
          cfg.meshColors[3],
        ]}
        locations={[0, 0.3, 0.68, 1]}
        start={{ x: 0.08, y: 0 }}
        end={{ x: 0.92, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 390 844"
        preserveAspectRatio="xMidYMid slice"
        style={StyleSheet.absoluteFill}
      >
        <Defs>
          <RadialGradient id={topOrbId} cx="50%" cy="50%" rx="50%" ry="50%">
            <Stop
              offset="0%"
              stopColor={cfg.topOrb.color}
              stopOpacity={cfg.topOrb.opacity}
            />
            <Stop offset="100%" stopColor={cfg.topOrb.color} stopOpacity="0" />
          </RadialGradient>

          <RadialGradient id={bottomOrbId} cx="50%" cy="50%" rx="50%" ry="50%">
            <Stop
              offset="0%"
              stopColor={cfg.bottomOrb.color}
              stopOpacity={cfg.bottomOrb.opacity}
            />
            <Stop
              offset="100%"
              stopColor={cfg.bottomOrb.color}
              stopOpacity="0"
            />
          </RadialGradient>

          <SvgLinearGradient id="authVGrid" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor="#0B6B4F" stopOpacity="0.078" />
            <Stop offset="55%" stopColor="#0B6B4F" stopOpacity="0.036" />
            <Stop offset="100%" stopColor="#0B6B4F" stopOpacity="0" />
          </SvgLinearGradient>

          <SvgLinearGradient id="authTopRibbon" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor="#10A37F" stopOpacity="0.15" />
            <Stop offset="60%" stopColor="#0B6B4F" stopOpacity="0.05" />
            <Stop offset="100%" stopColor="#0B6B4F" stopOpacity="0" />
          </SvgLinearGradient>

          <SvgLinearGradient id="authBotRibbon" x1="0" y1="1" x2="1" y2="0">
            <Stop offset="0%" stopColor="#0B6B4F" stopOpacity="0.14" />
            <Stop offset="60%" stopColor="#10A37F" stopOpacity="0.05" />
            <Stop offset="100%" stopColor="#10A37F" stopOpacity="0" />
          </SvgLinearGradient>
        </Defs>

        {/* Ambient Corner Mesh Glows */}
        <Ellipse
          cx={cfg.topOrb.cx}
          cy={cfg.topOrb.cy}
          rx="220"
          ry="185"
          fill={`url(#${topOrbId})`}
        />
        <Ellipse
          cx={cfg.bottomOrb.cx}
          cy={cfg.bottomOrb.cy}
          rx="235"
          ry="195"
          fill={`url(#${bottomOrbId})`}
        />

        {/* Sculptural Corner Ribbons */}
        <Path
          d="M 190 -20 C 275 12, 345 85, 410 185 L 410 -20 Z"
          fill="url(#authTopRibbon)"
        />
        <Path
          d="M -20 705 C 85 738, 175 792, 265 864 L -20 864 Z"
          fill="url(#authBotRibbon)"
        />

        {/* Fading Upper Architectural Blueprint Grid */}
        <G>
          {VERTICAL_GRID_XS.map((x) => (
            <Line
              key={`avg_${x}`}
              x1={x}
              y1="0"
              x2={x}
              y2="256"
              stroke="url(#authVGrid)"
              strokeWidth="1"
            />
          ))}
          {HORIZONTAL_GRID_SPECS.map((row) => (
            <Line
              key={`ahg_${row.y}`}
              x1="0"
              y1={row.y}
              x2="390"
              y2={row.y}
              stroke="#0B6B4F"
              strokeOpacity={row.opacity}
              strokeWidth="1"
            />
          ))}

          <Circle cx="84" cy="88" r="2" fill="#0B6B4F" fillOpacity="0.18" />
          <Circle cx="276" cy="88" r="2" fill="#10A37F" fillOpacity="0.22" />
          <Circle cx="324" cy="132" r="2" fill="#0B6B4F" fillOpacity="0.16" />

          <Path
            d="M 128 132 H 136 M 132 128 V 136"
            stroke="#0B6B4F"
            strokeOpacity="0.2"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <Path
            d="M 224 88 H 232 M 228 84 V 92"
            stroke="#10A37F"
            strokeOpacity="0.22"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </G>

        {/* Upper & Lower Guilloche Wave Contours */}
        <G fill="none">
          <Path
            d="M -25 224 C 95 152, 225 268, 415 138"
            stroke="#0B6B4F"
            strokeOpacity="0.1"
            strokeWidth="1.15"
          />
          <Path
            d="M -25 242 C 108 168, 235 282, 415 158"
            stroke="#10A37F"
            strokeOpacity="0.13"
            strokeWidth="1.05"
          />
          <Path
            d="M -25 112 C 125 182, 265 55, 415 124"
            stroke="#10A37F"
            strokeOpacity="0.085"
            strokeWidth="1"
            strokeDasharray="5 7"
          />

          <Path
            d="M -25 762 C 120 718, 265 824, 415 748"
            stroke="#0B6B4F"
            strokeOpacity="0.08"
            strokeWidth="1.05"
          />
          <Path
            d="M -25 784 C 130 738, 275 840, 415 770"
            stroke="#10A37F"
            strokeOpacity="0.105"
            strokeWidth="1"
          />
        </G>
      </Svg>
    </View>
  );
});

const MemoizedArtworkSvg = memo(function MemoizedArtworkSvg({
  xml,
}: {
  xml: string;
}) {
  return <SvgXml xml={xml} width="100%" height="100%" />;
});

export interface AuthIllustrationStageProps {
  xml: string;
  variant: AuthBackdropVariant;
  height: number;
  width: number;
  stageProgress: SharedValue<number>;
}

/**
 * Dimensional illustration stage with rotating architectural orbit ring,
 * luminous radial halo, 3D floor contact shadow, and depth-portal SVG entrance.
 */
export const AuthIllustrationStage = memo(function AuthIllustrationStage({
  xml,
  variant,
  height,
  width,
  stageProgress,
}: AuthIllustrationStageProps) {
  const startDeg = VARIANT_CONFIG[variant].startRotateDeg;

  const orbitAnimatedStyle = useAnimatedStyle(() => {
    'worklet';
    const rotateDeg = interpolate(
      stageProgress.value,
      [0, 1],
      [startDeg, 0],
      Extrapolation.CLAMP,
    );
    const scale = interpolate(
      stageProgress.value,
      [0, 1],
      [0.82, 1],
      Extrapolation.CLAMP,
    );
    const opacity = interpolate(
      stageProgress.value,
      [0, 1],
      [0.2, 1],
      Extrapolation.CLAMP,
    );

    return {
      opacity,
      transform: [{ scale }, { rotate: `${rotateDeg}deg` }],
    };
  });

  const artworkAnimatedStyle = useAnimatedStyle(() => {
    'worklet';
    const scale = interpolate(
      stageProgress.value,
      [0, 1],
      [0.85, 1],
      Extrapolation.CLAMP,
    );
    const translateY = interpolate(
      stageProgress.value,
      [0, 1],
      [18, 0],
      Extrapolation.CLAMP,
    );
    const opacity = interpolate(
      stageProgress.value,
      [0, 0.5, 1],
      [0, 0.82, 1],
      Extrapolation.CLAMP,
    );

    return {
      opacity,
      transform: [{ translateY }, { scale }],
    };
  });

  const floorAnimatedStyle = useAnimatedStyle(() => {
    'worklet';
    const scaleX = interpolate(
      stageProgress.value,
      [0, 1],
      [0.65, 1],
      Extrapolation.CLAMP,
    );
    const opacity = interpolate(
      stageProgress.value,
      [0, 1],
      [0.2, 1],
      Extrapolation.CLAMP,
    );

    return {
      opacity,
      transform: [{ scaleX }],
    };
  });

  const auraWidth = width + 54;
  const auraHeight = height + 22;
  const dialSize = Math.min(auraWidth, auraHeight);
  const glowId = `authStageGlow_${variant}`;
  const floorId = `authStageFloor_${variant}`;

  return (
    <View style={[styles.stageRoot, { height: auraHeight }]}>
      {/* Soft Luminous Radial Halo */}
      <View
        pointerEvents="none"
        style={[
          styles.centeredAbsolute,
          { width: auraWidth, height: auraHeight },
        ]}
      >
        <Svg width="100%" height="100%" viewBox="0 0 260 200">
          <Defs>
            <RadialGradient
              id={glowId}
              cx="130"
              cy="98"
              rx="108"
              ry="82"
              gradientUnits="userSpaceOnUse"
            >
              <Stop offset="0%" stopColor="#B8E6D4" stopOpacity="0.48" />
              <Stop offset="62%" stopColor="#D6EFE5" stopOpacity="0.2" />
              <Stop offset="92%" stopColor="#EAF6F1" stopOpacity="0" />
              <Stop offset="100%" stopColor="#EAF6F1" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Ellipse cx="130" cy="98" rx="112" ry="84" fill={`url(#${glowId})`} />
        </Svg>
      </View>

      {/* Rotating Concentric Orbit Rings & Spark Accents */}
      <Animated.View
        pointerEvents="none"
        renderToHardwareTextureAndroid
        shouldRasterizeIOS
        style={[
          styles.centeredAbsolute,
          { width: dialSize, height: dialSize },
          orbitAnimatedStyle,
        ]}
      >
        <Svg width="100%" height="100%" viewBox="0 0 220 220">
          <Circle
            cx="110"
            cy="110"
            r="96"
            fill="none"
            stroke="#0B6B4F"
            strokeOpacity="0.12"
            strokeWidth="1"
            strokeDasharray="5 7"
          />
          <Circle
            cx="110"
            cy="110"
            r="72"
            fill="none"
            stroke="#10A37F"
            strokeOpacity="0.18"
            strokeWidth="1.15"
          />
          <Path
            d="M110 10 L113.5 15 L110 20 L106.5 15 Z"
            fill="#10A37F"
            fillOpacity="0.32"
          />
          <Path
            d="M206 110 L201 113.5 L196 110 L201 106.5 Z"
            fill="#0B6B4F"
            fillOpacity="0.24"
          />
          <Circle cx="36" cy="52" r="3.2" fill="#10A37F" fillOpacity="0.26" />
          <Circle cx="182" cy="172" r="3.6" fill="#0B6B4F" fillOpacity="0.2" />
        </Svg>
      </Animated.View>

      {/* 3D Elliptical Ground Contact Shadow */}
      <Animated.View
        pointerEvents="none"
        renderToHardwareTextureAndroid
        shouldRasterizeIOS
        style={[
          styles.floorShadowBox,
          { width: Math.round(width * 0.88) },
          floorAnimatedStyle,
        ]}
      >
        <Svg width="100%" height="24" viewBox="0 0 200 24">
          <Defs>
            <RadialGradient id={floorId} cx="50%" cy="50%" rx="50%" ry="50%">
              <Stop offset="0%" stopColor="#064E3B" stopOpacity="0.17" />
              <Stop offset="65%" stopColor="#0B6B4F" stopOpacity="0.06" />
              <Stop offset="100%" stopColor="#EAF6F1" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Ellipse cx="100" cy="12" rx="94" ry="10" fill={`url(#${floorId})`} />
        </Svg>
      </Animated.View>

      {/* Foreground Harmonized Vector Illustration */}
      <Animated.View
        renderToHardwareTextureAndroid
        shouldRasterizeIOS
        style={[{ width, height }, artworkAnimatedStyle]}
      >
        <MemoizedArtworkSvg xml={xml} />
      </Animated.View>
    </View>
  );
});

const styles = StyleSheet.create({
  stageRoot: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centeredAbsolute: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  floorShadowBox: {
    position: 'absolute',
    bottom: 2,
    alignItems: 'center',
  },
});
