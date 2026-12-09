import React, { type ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  Text,
  View,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { COLORS } from '../../lib/tokens';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'danger';

export interface ButtonProps extends Omit<PressableProps, 'style' | 'children'> {
  label: string;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  className?: string;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
}

const VARIANT_CLASSES: Record<
  ButtonVariant,
  {
    base: string;
    pressed: string;
    text: string;
    spinnerColor: string;
  }
> = {
  primary: {
    base: 'bg-brand-primary border border-brand-primary',
    pressed: 'bg-brand-dark border-brand-dark',
    text: 'text-white',
    spinnerColor: COLORS.white,
  },
  secondary: {
    base: 'bg-brand-soft border border-brand-soft-border',
    pressed: 'bg-brand-soft/80 border-brand-primary/40',
    text: 'text-brand-primary',
    spinnerColor: COLORS.brandPrimary,
  },
  outline: {
    base: 'bg-surface border border-default',
    pressed: 'bg-subtle border-default',
    text: 'text-primary',
    spinnerColor: COLORS.textPrimary,
  },
  danger: {
    base: 'bg-semantic-danger border border-semantic-danger',
    pressed: 'bg-semantic-danger/90 border-semantic-danger',
    text: 'text-white',
    spinnerColor: COLORS.white,
  },
};

export function Button({
  label,
  variant = 'primary',
  loading = false,
  disabled = false,
  fullWidth = false,
  leftIcon,
  rightIcon,
  className = '',
  style,
  contentStyle,
  onPress,
  ...rest
}: ButtonProps) {
  const isDisabled = disabled || loading;
  const theme = VARIANT_CLASSES[variant];

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={style}
      {...rest}
    >
      {({ pressed }) => (
        <View
          className={`min-h-[44px] rounded-[10px] px-4 py-2.5 flex-row items-center justify-center ${
            fullWidth ? 'w-full' : ''
          } ${pressed && !isDisabled ? theme.pressed : theme.base} ${
            isDisabled ? 'opacity-55' : ''
          } ${className}`.trim()}
          style={contentStyle}
        >
          {loading ? (
            <ActivityIndicator
              size="small"
              color={theme.spinnerColor}
              style={{ marginRight: 8 }}
            />
          ) : leftIcon ? (
            <View className="mr-2">{leftIcon}</View>
          ) : null}

          <Text
            className={`font-inter-semibold text-title-item ${theme.text}`}
            numberOfLines={1}
          >
            {label}
          </Text>

          {!loading && rightIcon ? <View className="ml-2">{rightIcon}</View> : null}
        </View>
      )}
    </Pressable>
  );
}
