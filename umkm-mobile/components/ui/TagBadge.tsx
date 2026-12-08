import React from 'react';
import { Text, View, type StyleProp, type ViewStyle } from 'react-native';

export type TagBadgeVariant = 'brand' | 'neutral' | 'income' | 'warning' | 'danger';

export interface TagBadgeProps {
  label: string;
  variant?: TagBadgeVariant;
  className?: string;
  style?: StyleProp<ViewStyle>;
}

const BADGE_STYLES: Record<
  TagBadgeVariant,
  {
    container: string;
    text: string;
  }
> = {
  brand: {
    container: 'bg-brand-soft border border-brand-soft-border',
    text: 'text-brand-primary',
  },
  neutral: {
    container: 'bg-subtle border border-default',
    text: 'text-primary',
  },
  income: {
    container: 'bg-[#ECFDF5] border border-[#A7F3D0]',
    text: 'text-[#065F46]',
  },
  warning: {
    container: 'bg-[#FEF3C7] border border-[#FDE68A]',
    text: 'text-semantic-warning',
  },
  danger: {
    container: 'bg-[#FEF2F2] border border-[#FECACA]',
    text: 'text-semantic-danger',
  },
};

export function TagBadge({
  label,
  variant = 'neutral',
  className = '',
  style,
}: TagBadgeProps) {
  const palette = BADGE_STYLES[variant];

  return (
    <View
      className={`self-start rounded-[4px] px-2 py-0.5 ${palette.container} ${className}`.trim()}
      style={style}
    >
      <Text
        className={`font-inter-semibold text-caption-meta ${palette.text}`}
        numberOfLines={1}
      >
        {label}
      </Text>
    </View>
  );
}
