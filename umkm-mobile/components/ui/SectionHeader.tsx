import React from 'react';
import { Pressable, Text, View, type StyleProp, type ViewStyle } from 'react-native';

export interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onActionPress?: () => void;
  className?: string;
  style?: StyleProp<ViewStyle>;
}

export function SectionHeader({
  title,
  subtitle,
  actionLabel,
  onActionPress,
  className = '',
  style,
}: SectionHeaderProps) {
  return (
    <View
      className={`flex-row items-center justify-between ${className}`.trim()}
      style={style}
    >
      <View className="flex-1 pr-3">
        <Text className="font-inter-semibold text-title-section text-primary">
          {title}
        </Text>
        {subtitle ? (
          <Text className="font-sans text-caption-meta text-secondary mt-0.5">
            {subtitle}
          </Text>
        ) : null}
      </View>

      {actionLabel && onActionPress ? (
        <Pressable
          onPress={onActionPress}
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          hitSlop={{ top: 6, bottom: 6, left: 8, right: 8 }}
          className="min-h-[44px] justify-center px-2.5 -mr-2.5 rounded-[8px]"
        >
          {({ pressed }) => (
            <Text
              className={`font-inter-semibold text-label-control ${
                pressed ? 'text-brand-dark' : 'text-brand-primary'
              }`}
            >
              {actionLabel}
            </Text>
          )}
        </Pressable>
      ) : null}
    </View>
  );
}
