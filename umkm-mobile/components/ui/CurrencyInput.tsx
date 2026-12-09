import React, { useEffect, useRef, useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputFocusEvent,
  type TextInputProps,
  type TextInputSelectionChangeEvent,
} from 'react-native';
import { formatIDRDigits, parseIDR } from '../../lib/format';
import { COLORS, FONTS } from '../../lib/tokens';

export interface CurrencyInputProps
  extends Omit<TextInputProps, 'value' | 'onChangeText' | 'keyboardType'> {
  label: string;
  value: number;
  onChangeValue: (val: number) => void;
  error?: string;
  helperText?: string;
  required?: boolean;
  containerClassName?: string;
}

interface SelectionRange {
  start: number;
  end: number;
}

function countDigits(str: string): number {
  let count = 0;
  for (let i = 0; i < str.length; i += 1) {
    const code = str.charCodeAt(i);
    if (code >= 48 && code <= 57) {
      count += 1;
    }
  }
  return count;
}

function mapDigitsFromRightToCursor(formatted: string, digitsFromRight: number): number {
  if (formatted.length === 0 || digitsFromRight <= 0) {
    return formatted.length;
  }

  let seenDigits = 0;
  for (let i = formatted.length - 1; i >= 0; i -= 1) {
    const code = formatted.charCodeAt(i);
    if (code >= 48 && code <= 57) {
      seenDigits += 1;
      if (seenDigits === digitsFromRight) {
        return i;
      }
    }
  }

  return 0;
}

function toDisplayString(num: number): string {
  if (!Number.isFinite(num) || num <= 0) {
    return '';
  }
  return formatIDRDigits(num);
}

export function CurrencyInput({
  label,
  value,
  onChangeValue,
  error,
  helperText,
  required = false,
  containerClassName = '',
  editable = true,
  placeholder = '0',
  onFocus,
  onBlur,
  style,
  ...rest
}: CurrencyInputProps) {
  const initialText = toDisplayString(value);
  const [isFocused, setIsFocused] = useState(false);
  const [displayText, setDisplayText] = useState<string>(initialText);
  const [selection, setSelection] = useState<SelectionRange>({
    start: initialText.length,
    end: initialText.length,
  });

  const prevTextRef = useRef<string>(initialText);
  const prevSelectionRef = useRef<SelectionRange>({
    start: initialText.length,
    end: initialText.length,
  });

  useEffect(() => {
    const currentParsed = parseIDR(prevTextRef.current);
    const normalizedProp = Number.isFinite(value) && value > 0 ? Math.round(value) : 0;

    if (normalizedProp !== currentParsed) {
      const nextFormatted = toDisplayString(normalizedProp);
      prevTextRef.current = nextFormatted;
      const endSelection = { start: nextFormatted.length, end: nextFormatted.length };
      prevSelectionRef.current = endSelection;
      setDisplayText(nextFormatted);
      setSelection(endSelection);
    }
  }, [value]);

  const handleChangeText = (rawText: string) => {
    const prev = prevTextRef.current;
    const prevSel = prevSelectionRef.current;

    let effectiveRaw = rawText;
    let rawCursorPos: number;

    const prevDigits = prev.replace(/\D/g, '');
    const nextDigits = rawText.replace(/\D/g, '');

    // Detect backspace directly on a "." thousand separator so backspace still removes the preceding digit
    if (
      prevDigits.length > 0 &&
      prevDigits === nextDigits &&
      rawText.length === prev.length - 1
    ) {
      let deletedIdx = prev.length - 1;
      for (let i = 0; i < rawText.length; i += 1) {
        if (prev[i] !== rawText[i]) {
          deletedIdx = i;
          break;
        }
      }

      if (prev[deletedIdx] === '.' && deletedIdx > 0) {
        effectiveRaw = prev.slice(0, deletedIdx - 1) + prev.slice(deletedIdx + 1);
        rawCursorPos = deletedIdx - 1;
      } else {
        rawCursorPos = deletedIdx;
      }
    } else if (
      prevSel.start === prevSel.end &&
      Math.abs(rawText.length - prev.length) === 1
    ) {
      const delta = rawText.length - prev.length;
      rawCursorPos = Math.max(0, Math.min(rawText.length, prevSel.start + delta));
    } else {
      let prefixLen = 0;
      const minLen = Math.min(prev.length, rawText.length);
      while (prefixLen < minLen && prev[prefixLen] === rawText[prefixLen]) {
        prefixLen += 1;
      }

      let suffixLen = 0;
      while (
        suffixLen < prev.length - prefixLen &&
        suffixLen < rawText.length - prefixLen &&
        prev[prev.length - 1 - suffixLen] === rawText[rawText.length - 1 - suffixLen]
      ) {
        suffixLen += 1;
      }

      rawCursorPos = rawText.length - suffixLen;
    }

    const numericValue = parseIDR(effectiveRaw);
    const nextFormatted = toDisplayString(numericValue);

    const digitsFromRight = countDigits(effectiveRaw.slice(rawCursorPos));
    const nextCursor = Math.max(
      0,
      Math.min(
        nextFormatted.length,
        mapDigitsFromRightToCursor(nextFormatted, digitsFromRight)
      )
    );

    const nextSelection = { start: nextCursor, end: nextCursor };
    prevTextRef.current = nextFormatted;
    prevSelectionRef.current = nextSelection;

    setDisplayText(nextFormatted);
    setSelection(nextSelection);
    onChangeValue(numericValue);
  };

  const handleSelectionChange = (e: TextInputSelectionChangeEvent) => {
    const nextSel = e.nativeEvent.selection;
    const maxLen = prevTextRef.current.length;
    const clamped = {
      start: Math.max(0, Math.min(maxLen, nextSel.start)),
      end: Math.max(0, Math.min(maxLen, nextSel.end)),
    };
    prevSelectionRef.current = clamped;
    setSelection(clamped);
  };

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
        <Text
          className="font-inter-semibold text-title-item text-secondary mr-2"
          style={styles.prefix}
        >
          Rp
        </Text>

        <TextInput
          value={displayText}
          selection={selection}
          onChangeText={handleChangeText}
          onSelectionChange={handleSelectionChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          editable={editable}
          keyboardType="number-pad"
          inputMode="numeric"
          placeholder={placeholder}
          placeholderTextColor="#94A3B8"
          selectionColor={COLORS.brandPrimary}
          cursorColor={COLORS.brandPrimary}
          accessibilityLabel={`${label} dalam Rupiah`}
          className="flex-1 font-inter-semibold text-title-section text-primary py-2.5"
          style={[styles.input, style]}
          {...rest}
        />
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
          style={styles.helperTabular}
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
    minHeight: 52,
    borderRadius: 12,
    borderWidth: 1,
    shadowColor: '#064E3B',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  prefix: {
    fontFamily: FONTS.semibold,
    fontVariant: ['tabular-nums'],
    color: COLORS.textSecondary,
  },
  input: {
    fontFamily: FONTS.semibold,
    fontVariant: ['tabular-nums'],
    color: '#0F172A',
    minHeight: 44,
  },
  errorText: {
    color: COLORS.semanticDanger,
  },
  helperTabular: {
    fontFamily: FONTS.regular,
    fontVariant: ['tabular-nums'],
    color: COLORS.textSecondary,
  },
});
