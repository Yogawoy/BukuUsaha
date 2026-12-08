import React, { type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import { COLORS } from '../../lib/tokens';

export interface SectionCardProps extends ViewProps {
  children: ReactNode;
  noPadding?: boolean;
  className?: string;
  style?: StyleProp<ViewStyle>;
}

export function SectionCard({
  children,
  noPadding = false,
  className = '',
  style,
  ...rest
}: SectionCardProps) {
  return (
    <View
      className={`bg-surface border border-default rounded-xl ${
        noPadding ? '' : 'p-4'
      } ${className}`.trim()}
      style={[styles.cardShadow, style]}
      {...rest}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  cardShadow: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
    shadowColor: COLORS.textPrimary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
  },
});
