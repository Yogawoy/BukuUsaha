import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { AlertCircle, ArrowLeft, Eye, EyeOff, Store } from 'lucide-react-native';
import { Button, SectionCard, TextInputField } from '../../components/ui';
import { useLogin } from '../../features/auth/hooks';
import { COLORS } from '../../lib/tokens';

interface LoginFieldErrors {
  email?: string;
  password?: string;
}

export default function LoginScreen() {
  const router = useRouter();
  const loginMutation = useLogin();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  const validateForm = (): boolean => {
    const nextErrors: LoginFieldErrors = {};
    const trimmedEmail = email.trim();

    if (trimmedEmail.length === 0) {
      nextErrors.email = 'Alamat email wajib diisi.';
    } else if (!trimmedEmail.includes('@') || !trimmedEmail.includes('.')) {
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

  const handleBackToWelcome = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(auth)/onboarding');
    }
  };

  return (
    <SafeAreaView
      className="flex-1 bg-canvas"
      style={{ flex: 1, backgroundColor: COLORS.bgCanvas }}
      edges={['top', 'bottom']}
    >
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Top Back Bar */}
        <View className="px-4 pt-2 pb-1">
          <Pressable
            onPress={handleBackToWelcome}
            accessibilityRole="button"
            accessibilityLabel="Kembali ke halaman sambutan"
            className="w-11 h-11 rounded-[10px] bg-surface border border-default items-center justify-center"
            style={{
              minWidth: 44,
              minHeight: 44,
              borderRadius: 10,
              borderWidth: 1,
              borderColor: COLORS.borderDefault,
              backgroundColor: COLORS.bgSurface,
            }}
          >
            {({ pressed }) => (
              <ArrowLeft
                size={20}
                color={pressed ? COLORS.brandPrimary : COLORS.textPrimary}
                strokeWidth={2}
              />
            )}
          </Pressable>
        </View>

        <ScrollView
          className="flex-1 bg-canvas"
          contentContainerClassName="flex-grow justify-center px-4 py-6"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Brand Header */}
          <View className="mb-5">
            <View className="w-11 h-11 rounded-[10px] bg-brand-soft border border-brand-soft-border items-center justify-center mb-3">
              <Store size={22} color={COLORS.brandPrimary} strokeWidth={2} />
            </View>
            <Text className="font-inter-bold text-title-screen text-primary">
              Masuk
            </Text>
          </View>

          {/* Login Form Card */}
          <SectionCard>
            <View className="gap-4">
              {formError ? (
                <View
                  accessibilityLiveRegion="polite"
                  className="rounded-[10px] bg-[#FEF2F2] border border-[#FECACA] px-3.5 py-3 flex-row items-start gap-2.5"
                >
                  <View className="mt-0.5">
                    <AlertCircle
                      size={16}
                      color={COLORS.semanticDanger}
                      strokeWidth={2}
                    />
                  </View>
                  <Text className="flex-1 font-inter-medium text-label-control text-semantic-danger">
                    {formError}
                  </Text>
                </View>
              ) : null}

              <TextInputField
                label="Email"
                required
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
                error={fieldErrors.email}
              />

              <TextInputField
                label="Password"
                required
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (fieldErrors.password) {
                    setFieldErrors((prev) => ({ ...prev, password: undefined }));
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
                rightAdornment={
                  <Pressable
                    onPress={() => setShowPassword((prev) => !prev)}
                    accessibilityRole="button"
                    accessibilityLabel={
                      showPassword ? 'Sembunyikan password' : 'Tampilkan password'
                    }
                    hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
                    className="min-h-[44px] min-w-[44px] -mr-2 items-center justify-center rounded-[8px]"
                  >
                    {showPassword ? (
                      <EyeOff size={18} color={COLORS.textSecondary} strokeWidth={2} />
                    ) : (
                      <Eye size={18} color={COLORS.textSecondary} strokeWidth={2} />
                    )}
                  </Pressable>
                }
              />

              <View className="pt-1">
                <Button
                  label="Masuk"
                  variant="primary"
                  fullWidth
                  loading={loginMutation.isPending}
                  onPress={handleLogin}
                />
              </View>
            </View>
          </SectionCard>

          {/* Footer Link to Register */}
          <View className="mt-5 flex-row items-center justify-center flex-wrap">
            <Text className="font-sans text-body-regular text-secondary">
              Belum punya akun?
            </Text>
            <Pressable
              onPress={() => router.push('/(auth)/register')}
              accessibilityRole="button"
              accessibilityLabel="Daftar"
              className="min-h-[44px] px-2 items-center justify-center rounded-[8px]"
            >
              {({ pressed }) => (
                <Text
                  className={`font-inter-semibold text-title-item ${
                    pressed ? 'text-brand-dark' : 'text-brand-primary'
                  }`}
                >
                  Daftar
                </Text>
              )}
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
