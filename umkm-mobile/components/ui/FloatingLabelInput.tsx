import React, {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type ComponentRef,
  type ReactNode,
} from 'react';
import {
  LayoutChangeEvent,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputFocusEvent,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import Animated, {
  Easing,
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { COLORS, FONTS } from '../../lib/tokens';

export interface FloatingLabelIconState {
  isActive: boolean;
  isFocused: boolean;
  hasError: boolean;
  iconColor: string;
}

export interface FloatingLabelInputProps extends TextInputProps {
  label: string;
  error?: string;
  leftIcon?: ReactNode;
  renderLeftIcon?: (state: FloatingLabelIconState) => ReactNode;
  rightAccessory?: ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
}

export type FloatingLabelInputRef = ComponentRef<typeof TextInput>;

const FLOAT_TIMING = {
  duration: 170,
  easing: Easing.out(Easing.cubic),
} as const;

/**
 * Clean White Box Input with Contained Floating Label:
 * - Crisp #FFFFFF input box with subtle Emerald focus halo.
 * - Bare leading & trailing icons inside (no nested icon boxes, no border-cutout sticker).
 */
export const FloatingLabelInput = forwardRef<
  FloatingLabelInputRef,
  FloatingLabelInputProps
>(function FloatingLabelInput(
  {
    label,
    value = '',
    error,
    leftIcon,
    renderLeftIcon,
    rightAccessory,
    containerStyle,
    onFocus,
    onBlur,
    editable = true,
    placeholder,
    style,
    ...rest
  },
  ref,
) {
  const localInputRef = useRef<FloatingLabelInputRef | null>(null);
  const [isFocused, setIsFocused] = useState(false);

  const hasValue = typeof value === 'string' && value.length > 0;
  const isActive = isFocused || hasValue;
  const hasError = Boolean(error && error.trim().length > 0);

  const floatProgress = useSharedValue(isActive ? 1 : 0);
  const labelWidthSV = useSharedValue(0);
  const hasErrorSV = useSharedValue(hasError ? 1 : 0);
  const isFocusedSV = useSharedValue(isFocused ? 1 : 0);

  useEffect(() => {
    floatProgress.value = withTiming(isActive ? 1 : 0, FLOAT_TIMING);
  }, [floatProgress, isActive]);

  useEffect(() => {
    hasErrorSV.value = hasError ? 1 : 0;
  }, [hasError, hasErrorSV]);

  useEffect(() => {
    isFocusedSV.value = isFocused ? 1 : 0;
  }, [isFocused, isFocusedSV]);

  const setMergedRef = (node: FloatingLabelInputRef | null) => {
    localInputRef.current = node;
    if (typeof ref === 'function') {
      ref(node);
    } else if (ref) {
      ref.current = node;
    }
  };

  const handleFocus = (e: TextInputFocusEvent) => {
    setIsFocused(true);
    onFocus?.(e);
  };

  const handleBlur = (e: TextInputFocusEvent) => {
    setIsFocused(false);
    onBlur?.(e);
  };

  const handleLabelLayout = (e: LayoutChangeEvent) => {
    const measuredWidth = e.nativeEvent.layout.width;
    if (measuredWidth > 0) {
      labelWidthSV.value = measuredWidth;
    }
  };

  const animatedLabelStyle = useAnimatedStyle(() => {
    'worklet';
    const p = floatProgress.value;
    const scale = interpolate(p, [0, 1], [1, 0.78]);
    const translateY = interpolate(p, [0, 1], [0, -10.5]);
    const translateX = -labelWidthSV.value * 0.5 * (1 - scale);

    const activeColor =
      hasErrorSV.value === 1
        ? '#DC2626'
        : isFocusedSV.value === 1
          ? '#0B6B4F'
          : '#64748B';

    const color = interpolateColor(p, [0, 1], ['#64748B', activeColor]);

    return {
      color,
      transform: [{ translateX }, { translateY }, { scale }],
    };
  });

  const haloBackgroundColor = hasError
    ? 'rgba(220, 38, 38, 0.12)'
    : isFocused
      ? 'rgba(16, 163, 127, 0.14)'
      : 'transparent';

  const borderColor = hasError
    ? COLORS.semanticDanger
    : isFocused
      ? COLORS.brandPrimary
      : '#CBE0D7';

  const borderWidth = hasError || isFocused ? 1.5 : 1;

  const iconColor = hasError
    ? COLORS.semanticDanger
    : isFocused || hasValue
      ? COLORS.brandPrimary
      : '#64748B';

  const resolvedLeftIcon = renderLeftIcon
    ? renderLeftIcon({ isActive, isFocused, hasError, iconColor })
    : leftIcon;

  return (
    <View style={[styles.outerContainer, containerStyle]}>
      <View
        style={[
          styles.focusHaloRing,
          { backgroundColor: haloBackgroundColor },
        ]}
      >
        <Pressable
          disabled={!editable}
          onPress={() => localInputRef.current?.focus()}
          accessible={false}
          style={[
            styles.inputBox,
            {
              borderColor,
              borderWidth,
              opacity: editable ? 1 : 0.6,
            },
          ]}
        >
          {/* Bare Leading Icon inside the Input Box (No nested square box) */}
          {resolvedLeftIcon ? (
            <View pointerEvents="none" style={styles.bareLeftIcon}>
              {resolvedLeftIcon}
            </View>
          ) : null}

          {/* Contained Floating Label + Input Text */}
          <View style={styles.textColumn}>
            <View pointerEvents="none" style={styles.labelTrack}>
              <Animated.Text
                numberOfLines={1}
                onLayout={handleLabelLayout}
                style={[styles.animatedLabelText, animatedLabelStyle]}
              >
                {label}
              </Animated.Text>
            </View>

            <TextInput
              ref={setMergedRef}
              value={value}
              editable={editable}
              onFocus={handleFocus}
              onBlur={handleBlur}
              placeholder={isFocused ? placeholder : ''}
              placeholderTextColor="#94A3B8"
              selectionColor={COLORS.brandPrimary}
              style={[
                styles.textInput,
                isActive ? styles.textInputFloated : null,
                rightAccessory ? styles.textInputWithRight : null,
                style,
              ]}
              accessibilityLabel={label}
              {...rest}
            />
          </View>

          {rightAccessory ? (
            <View style={styles.rightAccessoryContainer}>{rightAccessory}</View>
          ) : null}
        </Pressable>
      </View>

      {hasError ? (
        <Text accessibilityLiveRegion="polite" style={styles.errorText}>
          {error}
        </Text>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  outerContainer: {
    width: '100%',
  },
  focusHaloRing: {
    padding: 2.5,
    borderRadius: 14.5,
  },
  inputBox: {
    minHeight: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 14,
    paddingRight: 10,
    shadowColor: '#064E3B',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  bareLeftIcon: {
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  textColumn: {
    flex: 1,
    height: '100%',
    justifyContent: 'center',
  },
  labelTrack: {
    position: 'absolute',
    left: 0,
    right: 4,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  animatedLabelText: {
    fontFamily: FONTS.medium,
    fontSize: 14,
    lineHeight: 18,
  },
  textInput: {
    flex: 1,
    width: '100%',
    height: '100%',
    fontFamily: FONTS.medium,
    fontSize: 14.5,
    color: '#0F172A',
    paddingVertical: 0,
    paddingHorizontal: 0,
    includeFontPadding: false,
  },
  textInputFloated: {
    paddingTop: 16,
  },
  textInputWithRight: {
    paddingRight: 4,
  },
  rightAccessoryContainer: {
    marginLeft: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    marginTop: 4,
    paddingHorizontal: 6,
    fontFamily: FONTS.medium,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.semanticDanger,
  },
});
