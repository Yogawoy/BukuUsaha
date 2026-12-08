import React, { useState, type ReactNode } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputFocusEvent,
  type TextInputProps,
} from 'react-native';
import { COLORS, FONTS } from '../../lib/tokens';

export interface TextInputFieldProps extends TextInputProps {
  label: string;
  error?: string;
  helperText?: string;
  required?: boolean;
  leftAdornment?: ReactNode;
  rightAdornment?: ReactNode;
  containerClassName?: string;
}

export function TextInputField({
  label,
  error,
  helperText,
  required = false,
  leftAdornment,
  rightAdornment,
  containerClassName = '',
  editable = true,
  onFocus,
  onBlur,
  style,
  ...rest
}: TextInputFieldProps) {
  const [isFocused, setIsFocused] = useState(false);

  const handleFocus = (e: TextInputFocusEvent) => {
    setIsFocused(true);
    onFocus?.(e);
  };

  const handleBlur = (e: TextInputFocusEvent) => {
    setIsFocused(false);
    onBlur?.(e);
  };

  const borderClass = error
    ? 'border-semantic-danger'
    : isFocused
      ? 'border-brand-primary'
      : 'border-default';

  const bgClass = editable ? 'bg-surface' : 'bg-subtle';

  const resolvedBorderColor = error
    ? COLORS.semanticDanger
    : isFocused
      ? COLORS.brandPrimary
      : COLORS.borderDefault;

  const resolvedBgColor = editable ? COLORS.bgSurface : COLORS.bgSubtle;

  return (
    <View className={`w-full ${containerClassName}`.trim()}>
      <View className="flex-row items-center mb-1.5">
        <Text
          className="font-inter-medium text-label-control text-primary"
          style={styles.labelText}
        >
          {label}
        </Text>
        {required ? (
          <Text
            className="font-inter-semibold text-label-control text-semantic-danger ml-1"
            style={styles.requiredMark}
          >
            *
          </Text>
        ) : null}
      </View>

      <View
        className={`min-h-[46px] rounded-[10px] border ${borderClass} ${bgClass} px-3.5 flex-row items-center`}
        style={[
          styles.fieldBox,
          {
            backgroundColor: resolvedBgColor,
            borderColor: resolvedBorderColor,
          },
        ]}
      >
        {leftAdornment ? <View className="mr-2">{leftAdornment}</View> : null}

        <TextInput
          editable={editable}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholderTextColor="#94A3B8"
          selectionColor={COLORS.brandPrimary}
          cursorColor={COLORS.brandPrimary}
          accessibilityLabel={label}
          className="flex-1 font-sans text-body-regular text-primary py-2.5"
          style={[styles.input, style]}
          {...rest}
        />

        {rightAdornment ? <View className="ml-2">{rightAdornment}</View> : null}
      </View>

      {error ? (
        <Text
          accessibilityLiveRegion="polite"
          className="font-inter-medium text-caption-meta text-semantic-danger mt-1.5"
          style={styles.errorText}
        >
          {error}
        </Text>
      ) : helperText ? (
        <Text
          className="font-sans text-caption-meta text-secondary mt-1.5"
          style={styles.helperText}
        >
          {helperText}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  labelText: {
    color: '#0F172A',
  },
  requiredMark: {
    color: COLORS.semanticDanger,
  },
  fieldBox: {
    minHeight: 46,
    borderRadius: 10,
    borderWidth: 1,
  },
  input: {
    fontFamily: FONTS.regular,
    color: '#0F172A',
    minHeight: 44,
  },
  errorText: {
    color: COLORS.semanticDanger,
  },
  helperText: {
    color: COLORS.textSecondary,
  },
});
