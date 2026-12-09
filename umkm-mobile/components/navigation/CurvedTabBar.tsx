import React, { useEffect, useMemo, useState } from 'react';
import {
  Keyboard,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import {
  Calculator,
  Home,
  ReceiptText,
  Sparkles,
  Store,
  type LucideIcon,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { G, Path, Rect } from 'react-native-svg';
import { COLORS, FONTS } from '../../lib/tokens';
import {
  FAB_DIAMETER,
  FAB_RADIUS,
  FAB_TOP_OFFSET,
  TAB_BAR_HEIGHT,
  TAB_BAR_HORIZONTAL_MARGIN,
  generateCurvedTabBarPath,
} from './curvedTabPath';

export * from './curvedTabPath';

interface SideTabConfig {
  routeName: string;
  label: string;
  icon: LucideIcon;
}

const LEFT_TABS: SideTabConfig[] = [
  { routeName: 'index', label: 'Beranda', icon: Home },
  { routeName: 'transactions', label: 'Transaksi', icon: ReceiptText },
];

const RIGHT_TABS: SideTabConfig[] = [
  { routeName: 'calculator', label: 'Kalkulator', icon: Calculator },
  { routeName: 'profile', label: 'Profil', icon: Store },
];

const CENTER_ROUTE_NAME = 'advisor';
const CENTER_SPACER_WIDTH = 96;

// Padded SVG canvas margins so 1px stroke and soft Android diffused shadow are never clipped
const SVG_PAD_X = 20;
const SVG_PAD_TOP = 4;
const SVG_PAD_BOTTOM = 34;

const ANDROID_DIFFUSED_SHADOW_LAYERS = [
  { dy: 2, spread: 1, opacity: 0.022 },
  { dy: 5, spread: 3, opacity: 0.019 },
  { dy: 8, spread: 6, opacity: 0.016 },
  { dy: 12, spread: 9, opacity: 0.013 },
  { dy: 16, spread: 13, opacity: 0.009 },
  { dy: 20, spread: 16, opacity: 0.006 },
] as const;

export function CurvedTabBar({
  state,
  emitter,
  navigateToTab,
}: BottomTabBarProps) {
  const { width: windowWidth } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const [measuredBarWidth, setMeasuredBarWidth] = useState<number | null>(null);

  useEffect(() => {
    setMeasuredBarWidth(null);
  }, [windowWidth]);

  useEffect(() => {
    const showEvent =
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent =
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showSub = Keyboard.addListener(showEvent, () => {
      setIsKeyboardVisible(true);
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      setIsKeyboardVisible(false);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const effectiveScreenWidth =
    measuredBarWidth !== null
      ? measuredBarWidth + TAB_BAR_HORIZONTAL_MARGIN * 2
      : windowWidth;

  const metrics = useMemo(
    () => generateCurvedTabBarPath(effectiveScreenWidth, TAB_BAR_HEIGHT),
    [effectiveScreenWidth]
  );

  if (isKeyboardVisible) {
    return null;
  }

  const activeRouteName = state.routes[state.index]?.name ?? 'index';
  const bottomOffset = Math.max(insets.bottom, 12);

  const findRouteByName = (name: string) =>
    state.routes.find((route) => route.name === name);

  const handleTabPress = (routeName: string) => {
    const targetRoute = findRouteByName(routeName);
    if (!targetRoute) {
      return;
    }

    const isFocused = activeRouteName === routeName;
    const event = emitter.emit({
      type: 'tabPress',
      target: targetRoute.key,
      canPreventDefault: true,
    });

    if (!isFocused && !event.defaultPrevented) {
      navigateToTab(targetRoute.key);
    }
  };

  const handleTabLongPress = (routeName: string) => {
    const targetRoute = findRouteByName(routeName);
    if (!targetRoute) {
      return;
    }
    emitter.emit({
      type: 'tabLongPress',
      target: targetRoute.key,
    });
  };

  const renderSideTab = (item: SideTabConfig) => {
    const isFocused = activeRouteName === item.routeName;
    const IconComponent = item.icon;
    const tintColor = isFocused ? '#0B6B4F' : '#94A3B8';

    return (
      <Pressable
        key={item.routeName}
        onPress={() => handleTabPress(item.routeName)}
        onLongPress={() => handleTabLongPress(item.routeName)}
        accessibilityRole="tab"
        accessibilityLabel={item.label}
        accessibilityState={{ selected: isFocused }}
        style={styles.sideTabButton}
      >
        {({ pressed }) => (
          <View
            style={[
              styles.sideTabInner,
              pressed ? styles.sideTabPressed : null,
            ]}
          >
            <IconComponent
              size={22}
              color={tintColor}
              strokeWidth={isFocused ? 2.2 : 1.8}
            />
            <Text
              numberOfLines={1}
              style={[
                styles.tabLabel,
                isFocused ? styles.tabLabelActive : styles.tabLabelInactive,
              ]}
            >
              {item.label}
            </Text>
          </View>
        )}
      </Pressable>
    );
  };

  const isAdvisorFocused = activeRouteName === CENTER_ROUTE_NAME;
  const svgCanvasWidth = metrics.barWidth + SVG_PAD_X * 2;
  const svgCanvasHeight = metrics.barHeight + SVG_PAD_TOP + SVG_PAD_BOTTOM;
  const baseShadowTopY = metrics.barHeight - metrics.cornerRadius;

  return (
    <View
      pointerEvents="box-none"
      onLayout={(e) => {
        const w = e.nativeEvent.layout.width;
        if (w > 0 && Math.abs(w - metrics.barWidth) > 0.5) {
          setMeasuredBarWidth(w);
        }
      }}
      style={[
        styles.barContainer,
        {
          bottom: bottomOffset,
        },
      ]}
    >
      {/* Curved Notched White Navbar Body + Seamless Diffused Shadow */}
      <View
        pointerEvents="none"
        style={[
          styles.svgBackdropWrap,
          {
            width: svgCanvasWidth,
            height: svgCanvasHeight,
          },
        ]}
      >
        <Svg
          width={svgCanvasWidth}
          height={svgCanvasHeight}
          viewBox={`0 0 ${svgCanvasWidth} ${svgCanvasHeight}`}
        >
          <G x={SVG_PAD_X} y={SVG_PAD_TOP}>
            {Platform.OS === 'android'
              ? ANDROID_DIFFUSED_SHADOW_LAYERS.map((layer, idx) => (
                  <Rect
                    key={idx}
                    x={-layer.spread}
                    y={baseShadowTopY + layer.dy - layer.spread}
                    width={metrics.barWidth + layer.spread * 2}
                    height={metrics.cornerRadius + layer.spread * 2}
                    rx={metrics.cornerRadius / 2 + layer.spread}
                    fill="#0F172A"
                    fillOpacity={layer.opacity}
                  />
                ))
              : null}
            <Path
              d={metrics.path}
              fill="#FFFFFF"
              stroke="#EEF2F6"
              strokeWidth={1}
            />
          </G>
        </Svg>
      </View>

      {/* 4 Side Tabs Row (2 Left + 96px Center Notch Spacer + 2 Right) */}
      <View
        accessibilityRole="tablist"
        pointerEvents="box-none"
        style={styles.tabRow}
      >
        <View style={styles.wingGroup}>{LEFT_TABS.map(renderSideTab)}</View>

        <View pointerEvents="none" style={styles.centerSpacer} />

        <View style={styles.wingGroup}>{RIGHT_TABS.map(renderSideTab)}</View>
      </View>

      {/* Center Floating AI Advisor FAB */}
      <Pressable
        onPress={() => handleTabPress(CENTER_ROUTE_NAME)}
        onLongPress={() => handleTabLongPress(CENTER_ROUTE_NAME)}
        accessibilityRole="tab"
        accessibilityLabel="AI Advisor"
        accessibilityState={{ selected: isAdvisorFocused }}
        hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
        style={[
          styles.fabPressable,
          {
            left: metrics.centerX - FAB_RADIUS,
          },
        ]}
      >
        {({ pressed }) => (
          <View
            style={[
              styles.fabCircle,
              {
                backgroundColor:
                  isAdvisorFocused || pressed
                    ? COLORS.brandDark
                    : COLORS.brandPrimary,
              },
            ]}
          >
            <Sparkles size={24} color="#FFFFFF" strokeWidth={2.1} />
          </View>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  barContainer: {
    position: 'absolute',
    left: TAB_BAR_HORIZONTAL_MARGIN,
    right: TAB_BAR_HORIZONTAL_MARGIN,
    height: TAB_BAR_HEIGHT,
    overflow: 'visible',
    zIndex: 50,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
    elevation: 8,
  },
  svgBackdropWrap: {
    position: 'absolute',
    left: -SVG_PAD_X,
    top: -SVG_PAD_TOP,
  },
  tabRow: {
    flex: 1,
    height: TAB_BAR_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  wingGroup: {
    flex: 1,
    height: TAB_BAR_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
  },
  centerSpacer: {
    width: CENTER_SPACER_WIDTH,
  },
  sideTabButton: {
    flex: 1,
    height: TAB_BAR_HEIGHT,
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sideTabInner: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  sideTabPressed: {
    opacity: 0.72,
  },
  tabLabel: {
    fontSize: 11,
    lineHeight: 15,
    marginTop: 4,
  },
  tabLabelActive: {
    fontFamily: FONTS.semibold,
    color: '#0B6B4F',
  },
  tabLabelInactive: {
    fontFamily: FONTS.medium,
    color: '#94A3B8',
  },
  fabPressable: {
    position: 'absolute',
    top: FAB_TOP_OFFSET,
    width: FAB_DIAMETER,
    height: FAB_DIAMETER,
    borderRadius: FAB_RADIUS,
  },
  fabCircle: {
    width: FAB_DIAMETER,
    height: FAB_DIAMETER,
    borderRadius: FAB_RADIUS,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#064E3B',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 12,
    elevation: 10,
  },
});
