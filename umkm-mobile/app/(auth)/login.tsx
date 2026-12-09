import React, { useCallback, useRef, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Sparkles,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import {
  AuthIllustrationStage,
  AuthMeshBackdrop,
} from '../../components/auth/AuthAmbientBackdrop';
import { MOBILE_LOGIN_SVG } from '../../components/auth/authIllustrations';
import {
  Button,
  FloatingLabelInput,
  type FloatingLabelInputRef,
} from '../../components/ui';
import { useDemoLogin, useLogin } from '../../features/auth/hooks';
import { COLORS, FONTS } from '../../lib/tokens';

interface LoginFieldErrors {
  email?: string;
  password?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const AUTH_SPRING = {
  mass: 1,
  damping: 25,
  stiffness: 155,
  overshootClamping: false,
} as const;

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const loginMutation = useLogin();
  const demoLoginMutation = useDemoLogin();
  const passwordInputRef = useRef<FloatingLabelInputRef>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  const stageProgress = useSharedValue(0);
  const titleProgress = useSharedValue(0);
  const formProgress = useSharedValue(0);
  const footerProgress = useSharedValue(0);

  useFocusEffect(
    useCallback(() => {
      if (reducedMotion) {
        stageProgress.value = withTiming(1, { duration: 140 });
        titleProgress.value = withTiming(1, { duration: 140 });
        formProgress.value = withTiming(1, { duration: 140 });
        footerProgress.value = withTiming(1, { duration: 140 });
        return;
      }

      stageProgress.value = 0;
      titleProgress.value = 0;
      formProgress.value = 0;
      footerProgress.value = 0;

      stageProgress.value = withSpring(1, AUTH_SPRING);
      titleProgress.value = withDelay(45, withSpring(1, AUTH_SPRING));
      formProgress.value = withDelay(90, withSpring(1, AUTH_SPRING));
      footerProgress.value = withDelay(135, withSpring(1, AUTH_SPRING));
    }, [
      footerProgress,
      formProgress,
      reducedMotion,
      stageProgress,
      titleProgress,
    ]),
  );

  const titleAnimatedStyle = useAnimatedStyle(() => {
    'worklet';
    return {
      opacity: titleProgress.value,
      transform: [
        {
          translateY: interpolate(
            titleProgress.value,
            [0, 1],
            [16, 0],
            Extrapolation.CLAMP,
          ),
        },
      ],
    };
  });

  const formAnimatedStyle = useAnimatedStyle(() => {
    'worklet';
    return {
      opacity: formProgress.value,
      transform: [
        {
          translateY: interpolate(
            formProgress.value,
            [0, 1],
            [20, 0],
            Extrapolation.CLAMP,
          ),
        },
        {
          scale: interpolate(
            formProgress.value,
            [0, 1],
            [0.985, 1],
            Extrapolation.CLAMP,
          ),
        },
      ],
    };
  });

  const footerAnimatedStyle = useAnimatedStyle(() => {
    'worklet';
    return {
      opacity: footerProgress.value,
      transform: [
        {
          translateY: interpolate(
            footerProgress.value,
            [0, 1],
            [12, 0],
            Extrapolation.CLAMP,
          ),
        },
      ],
    };
  });

  const isEmailValid = EMAIL_REGEX.test(email.trim());

  const validateForm = (): boolean => {
    const nextErrors: LoginFieldErrors = {};
    const trimmedEmail = email.trim();

    if (trimmedEmail.length === 0) {
      nextErrors.email = 'Alamat email wajib diisi.';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.email = 'Format alamat email tidak valid.';
    }

    if (password.length === 0) {
      nextErrors.password = 'Password wajib diisi.';
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleLogin = async () => {
    setFormError(null);
    if (!validateForm()) {
      return;
    }

    try {
      await loginMutation.mutateAsync({
        email: email.trim().toLowerCase(),
        password,
      });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Gagal masuk ke akun. Periksa kembali kredensial Anda.';
      setFormError(message);
    }
  };

  const handleDemoLogin = async () => {
    setFormError(null);
    setFieldErrors({});
    try {
      await demoLoginMutation.mutateAsync();
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Gagal memuat akun demo. Silakan coba lagi.';
      setFormError(message);
    }
  };

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(auth)/onboarding');
    }
  };

  const handleForgotPassword = () => {
    Alert.alert(
      'Reset Password',
      'Fitur reset password akan segera tersedia.',
    );
  };

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />

      {/* Full-Screen Soft Mesh Mint-White & Fintech Architectural Pattern */}
      <AuthMeshBackdrop variant="login" />

      <View
        style={[
          styles.safeContainer,
          {
            paddingTop: insets.top,
            paddingBottom: Math.max(insets.bottom, 8),
          },
        ]}
      >
        <KeyboardAvoidingView
          style={styles.flexOne}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          {/* Top Back Action */}
          <View style={styles.topBar}>
            <Pressable
              onPress={handleBack}
              accessibilityRole="button"
              accessibilityLabel="Kembali"
              style={styles.backButton}
            >
              {({ pressed }) => (
                <ArrowLeft
                  size={24}
                  color={pressed ? COLORS.brandPrimary : COLORS.textPrimary}
                  strokeWidth={2.2}
                />
              )}
            </Pressable>
          </View>

          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Dimensional Header Illustration with Orbit Aura */}
            <View style={styles.illustrationContainer}>
              <AuthIllustrationStage
                xml={MOBILE_LOGIN_SVG}
                variant="login"
                width={252}
                height={204}
                stageProgress={stageProgress}
              />
            </View>

            {/* Centered Screen Title */}
            <Animated.Text style={[styles.screenTitle, titleAnimatedStyle]}>
              Masuk ke Akun Anda
            </Animated.Text>

            {/* Form Body */}
            <Animated.View style={[styles.formStack, formAnimatedStyle]}>
              {formError ? (
                <View
                  accessibilityLiveRegion="polite"
                  style={styles.errorBanner}
                >
                  <View style={styles.errorIconOffset}>
                    <AlertCircle
                      size={16}
                      color={COLORS.semanticDanger}
                      strokeWidth={2}
                    />
                  </View>
                  <Text style={styles.errorBannerText}>{formError}</Text>
                </View>
              ) : null}

              <FloatingLabelInput
                label="Email"
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  if (fieldErrors.email) {
                    setFieldErrors((prev) => ({ ...prev, email: undefined }));
                  }
                  if (formError) {
                    setFormError(null);
                  }
                }}
                placeholder="nama@usaha.id"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                textContentType="emailAddress"
                returnKeyType="next"
                onSubmitEditing={() => passwordInputRef.current?.focus()}
                error={fieldErrors.email}
                renderLeftIcon={({ iconColor }) => (
                  <Mail size={22} color={iconColor} strokeWidth={2.1} />
                )}
                rightAccessory={
                  isEmailValid && !fieldErrors.email ? (
                    <View style={styles.validCheckWrap}>
                      <CheckCircle2
                        size={21}
                        color={COLORS.brandPrimary}
                        strokeWidth={2.1}
                      />
                    </View>
                  ) : undefined
                }
              />

              <FloatingLabelInput
                ref={passwordInputRef}
                label="Password"
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (fieldErrors.password) {
                    setFieldErrors((prev) => ({
                      ...prev,
                      password: undefined,
                    }));
                  }
                  if (formError) {
                    setFormError(null);
                  }
                }}
                placeholder="Masukkan password akun"
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="current-password"
                textContentType="password"
                returnKeyType="done"
                onSubmitEditing={handleLogin}
                error={fieldErrors.password}
                renderLeftIcon={({ iconColor }) => (
                  <Lock size={22} color={iconColor} strokeWidth={2.1} />
                )}
                rightAccessory={
                  <Pressable
                    onPress={() => setShowPassword((prev) => !prev)}
                    accessibilityRole="button"
                    accessibilityLabel={
                      showPassword
                        ? 'Sembunyikan password'
                        : 'Tampilkan password'
                    }
                    hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
                    style={styles.eyeToggleButton}
                  >
                    {showPassword ? (
                      <EyeOff
                        size={21}
                        color={COLORS.textSecondary}
                        strokeWidth={2.1}
                      />
                    ) : (
                      <Eye
                        size={21}
                        color={COLORS.textMuted}
                        strokeWidth={2.1}
                      />
                    )}
                  </Pressable>
                }
              />

              {/* Right-aligned Forgot Password Link */}
              <View style={styles.forgotPasswordRow}>
                <Pressable
                  onPress={handleForgotPassword}
                  accessibilityRole="button"
                  accessibilityLabel="Lupa password"
                  style={styles.forgotPasswordTouch}
                >
                  {({ pressed }) => (
                    <Text
                      style={[
                        styles.forgotPasswordText,
                        {
                          color: pressed
                            ? COLORS.brandDark
                            : COLORS.brandPrimary,
                        },
                      ]}
                    >
                      Lupa password?
                    </Text>
                  )}
                </Pressable>
              </View>

              {/* Primary CTA & Demo Account Buttons */}
              <View style={styles.ctaContainer}>
                <Button
                  label="Masuk"
                  variant="primary"
                  fullWidth
                  loading={loginMutation.isPending}
                  disabled={demoLoginMutation.isPending}
                  onPress={handleLogin}
                  contentStyle={styles.ctaButtonContent}
                />

                <Button
                  label="Masuk Akun Demo"
                  variant="secondary"
                  fullWidth
                  loading={demoLoginMutation.isPending}
                  disabled={loginMutation.isPending}
                  onPress={handleDemoLogin}
                  leftIcon={
                    <Sparkles
                      size={17}
                      color={COLORS.brandPrimary}
                      strokeWidth={2.1}
                    />
                  }
                  contentStyle={styles.demoButtonContent}
                />
              </View>
            </Animated.View>

            {/* Centered Footer Switch to Register */}
            <Animated.View style={[styles.footerRow, footerAnimatedStyle]}>
              <Text style={styles.footerPromptText}>Belum punya akun? </Text>
              <Pressable
                onPress={() => router.replace('/(auth)/register')}
                accessibilityRole="button"
                accessibilityLabel="Daftar"
                style={styles.footerLinkTouch}
              >
                {({ pressed }) => (
                  <Text
                    style={[
                      styles.footerLinkText,
                      {
                        color: pressed
                          ? COLORS.brandDark
                          : COLORS.brandPrimary,
                      },
                    ]}
                  >
                    Daftar
                  </Text>
                )}
              </Pressable>
            </Animated.View>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#EAF6F1',
  },
  safeContainer: {
    flex: 1,
  },
  flexOne: {
    flex: 1,
  },
  topBar: {
    paddingHorizontal: 16,
    paddingTop: 4,
  },
  backButton: {
    width: 44,
    height: 44,
    minWidth: 44,
    minHeight: 44,
    alignItems: 'flex-start',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  scrollView: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 0,
    paddingBottom: 24,
  },
  illustrationContainer: {
    width: '100%',
    alignItems: 'center',
    marginTop: -4,
    marginBottom: 14,
  },
  screenTitle: {
    fontFamily: FONTS.bold,
    fontSize: 22,
    lineHeight: 29,
    letterSpacing: -0.3,
    color: '#0F172A',
    textAlign: 'center',
    marginBottom: 24,
  },
  formStack: {
    width: '100%',
    gap: 8,
  },
  errorBanner: {
    paddingVertical: 4,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 2,
    backgroundColor: 'transparent',
  },
  errorIconOffset: {
    marginTop: 2,
  },
  errorBannerText: {
    flex: 1,
    fontFamily: FONTS.medium,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.semanticDanger,
  },
  validCheckWrap: {
    width: 36,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyeToggleButton: {
    minWidth: 44,
    minHeight: 44,
    marginRight: -6,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  forgotPasswordRow: {
    width: '100%',
    alignItems: 'flex-end',
    marginTop: -4,
  },
  forgotPasswordTouch: {
    minHeight: 44,
    paddingLeft: 8,
    justifyContent: 'center',
  },
  forgotPasswordText: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    lineHeight: 16,
  },
  ctaContainer: {
    marginTop: 6,
    gap: 10,
  },
  ctaButtonContent: {
    height: 52,
    minHeight: 52,
    borderRadius: 12,
    shadowColor: '#064E3B',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 4,
  },
  demoButtonContent: {
    height: 50,
    minHeight: 50,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: COLORS.brandPrimary,
  },
  footerRow: {
    marginTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  footerPromptText: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    lineHeight: 18,
    color: '#475569',
  },
  footerLinkTouch: {
    minHeight: 44,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerLinkText: {
    fontFamily: FONTS.semibold,
    fontSize: 13,
    lineHeight: 18,
  },
});
