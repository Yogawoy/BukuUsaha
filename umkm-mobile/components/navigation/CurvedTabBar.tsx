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
import Svg, { Path } from 'react-native-svg';
import { COLORS, FONTS } from '../../lib/tokens';
import {
  FAB_DIAMETER,
  FAB_RADIUS,
  FAB_TOP_OFFSET,
  TAB_BAR_CORNER_RADIUS,
  TAB_BAR_HEIGHT,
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

export function CurvedTabBar({
  state,
  emitter,
  navigateToTab,
}: BottomTabBarProps) {
  const { width: windowWidth } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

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

  const metrics = useMemo(
    () => generateCurvedTabBarPath(windowWidth, TAB_BAR_HEIGHT),
    [windowWidth]
  );

  if (isKeyboardVisible) {
    return null;
  }

  const activeRouteName = state.routes[state.index]?.name ?? 'index';
  const bottomOffset = insets.bottom > 0 ? insets.bottom + 4 : 14;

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
    const tintColor = isFocused ? COLORS.brandPrimary : COLORS.textMuted;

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
              size={21}
              color={tintColor}
              strokeWidth={isFocused ? 2.2 : 1.85}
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
  const wingShadowWidth = Math.max(
    48,
    metrics.centerX - metrics.notchHalfWidth
  );

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.floatingRoot,
        {
          bottom: bottomOffset,
        },
      ]}
    >
      <View
        pointerEvents="box-none"
        style={[
          styles.barContainer,
          {
            width: metrics.barWidth,
            height: metrics.barHeight,
          },
        ]}
      >
        {/* Android elevation shadow carriers positioned outside the central Bezier cutout */}
        {Platform.OS === 'android' ? (
          <>
            <View
              pointerEvents="none"
              style={[
                styles.androidShadowCarrier,
                {
                  left: 2,
                  width: wingShadowWidth,
                  top: 2,
                  bottom: 0,
                },
              ]}
            />
            <View
              pointerEvents="none"
              style={[
                styles.androidShadowCarrier,
                {
                  right: 2,
                  width: wingShadowWidth,
                  top: 2,
                  bottom: 0,
                },
              ]}
            />
            <View
              pointerEvents="none"
              style={[
                styles.androidShadowBottomStrip,
                {
                  left: 16,
                  right: 16,
                  bottom: 0,
                  height: metrics.barHeight - metrics.notchDepth - 2,
                },
              ]}
            />
          </>
        ) : null}

        {/* Crisp Curved Notched White Navbar Body */}
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <Svg
            width={metrics.barWidth}
            height={metrics.barHeight}
            viewBox={`0 0 ${metrics.barWidth} ${metrics.barHeight}`}
          >
            <Path
              d={metrics.path}
              fill={COLORS.bgSurface}
              stroke={COLORS.borderDefault}
              strokeWidth={1}
              strokeOpacity={0.75}
            />
          </Svg>
        </View>

        {/* Left & Right Symmetrical Tab Row */}
        <View
          accessibilityRole="tablist"
          pointerEvents="box-none"
          style={styles.tabRow}
        >
          <View style={styles.wingGroup}>
            {LEFT_TABS.map(renderSideTab)}
          </View>

          <View pointerEvents="none" style={styles.centerSpacer} />

          <View style={styles.wingGroup}>
            {RIGHT_TABS.map(renderSideTab)}
          </View>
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
              <Sparkles size={24} color={COLORS.white} strokeWidth={2.1} />
            </View>
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  floatingRoot: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 50,
  },
  barContainer: {
    position: 'relative',
    shadowColor: COLORS.textPrimary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.09,
    shadowRadius: 20,
  },
  androidShadowCarrier: {
    position: 'absolute',
    backgroundColor: COLORS.bgSurface,
    borderRadius: TAB_BAR_CORNER_RADIUS,
    elevation: 8,
  },
  androidShadowBottomStrip: {
    position: 'absolute',
    backgroundColor: COLORS.bgSurface,
    borderRadius: 12,
    elevation: 8,
  },
  tabRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  wingGroup: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  centerSpacer: {
    width: CENTER_SPACER_WIDTH,
  },
  sideTabButton: {
    flex: 1,
    minWidth: 44,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sideTabInner: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    paddingHorizontal: 6,
    borderRadius: 10,
  },
  sideTabPressed: {
    opacity: 0.72,
  },
  tabLabel: {
    fontSize: 11,
    lineHeight: 15,
    marginTop: 3,
  },
  tabLabelActive: {
    fontFamily: FONTS.semibold,
    color: COLORS.brandPrimary,
  },
  tabLabelInactive: {
    fontFamily: FONTS.medium,
    color: COLORS.textMuted,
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
    shadowColor: COLORS.brandDark,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 12,
    elevation: 10,
  },
});
