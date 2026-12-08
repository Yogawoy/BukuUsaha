import React, { type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { formatIDR } from '../../lib/format';
import { COLORS, FONTS } from '../../lib/tokens';

export interface HeroMetricItem {
  label: string;
  value: string;
}

export interface HeroCardProps {
  label: string;
  amount: number;
  formattedValue?: string;
  comparisonText?: string;
  metrics?: HeroMetricItem[];
  actionLabel?: string;
  onActionPress?: () => void;
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function HeroCard({
  label,
  amount,
  formattedValue,
  comparisonText,
  metrics,
  actionLabel,
  onActionPress,
  children,
  style,
}: HeroCardProps) {
  const displayValue = formattedValue ?? formatIDR(amount);

  return (
    <LinearGradient
      colors={[COLORS.brandPrimary, COLORS.brandDark]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.container, style]}
    >
      <View className="flex-row items-center justify-between">
        <Text className="font-inter-medium text-label-control text-white/85 flex-1 pr-3">
          {label}
        </Text>

        {actionLabel && onActionPress ? (
          <Pressable
            onPress={onActionPress}
            accessibilityRole="button"
            accessibilityLabel={actionLabel}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            className="min-h-[44px] min-w-[44px] items-end justify-center -my-2"
          >
            {({ pressed }) => (
              <View
                className={`rounded-[6px] px-3 py-1.5 border border-white/20 ${
                  pressed ? 'bg-white/25' : 'bg-white/15'
                }`}
              >
                <Text className="font-inter-semibold text-caption-meta text-white">
                  {actionLabel}
                </Text>
              </View>
            )}
          </Pressable>
        ) : null}
      </View>

      <Text
        className="font-inter-bold text-display-hero text-white mt-2"
        style={styles.tabularBold}
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {displayValue}
      </Text>

      {comparisonText ? (
        <Text
          className="font-inter-medium text-caption-meta text-white/85 mt-2"
          style={styles.tabularMedium}
        >
          {comparisonText}
        </Text>
      ) : null}

      {metrics && metrics.length > 0 ? (
        <View className="mt-4 pt-3.5 border-t border-white/15 flex-row flex-wrap gap-y-2">
          {metrics.map((metric, index) => (
            <View
              key={metric.label}
              className={`flex-1 min-w-[120px] ${
                index > 0 ? 'pl-3 border-l border-white/15' : 'pr-3'
              }`}
            >
              <Text className="font-sans text-caption-meta text-white/75">
                {metric.label}
              </Text>
              <Text
                className="font-inter-semibold text-title-item text-white mt-0.5"
                style={styles.tabularSemibold}
              >
                {metric.value}
              </Text>
            </View>
          ))}
        </View>
      ) : null}

      {children ? <View className="mt-3">{children}</View> : null}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 20,
    overflow: 'hidden',
  },
  tabularBold: {
    fontFamily: FONTS.bold,
    fontVariant: ['tabular-nums'],
  },
  tabularSemibold: {
    fontFamily: FONTS.semibold,
    fontVariant: ['tabular-nums'],
  },
  tabularMedium: {
    fontFamily: FONTS.medium,
    fontVariant: ['tabular-nums'],
  },
});
