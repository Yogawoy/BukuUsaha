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
import { AlertCircle, Eye, EyeOff, Store } from 'lucide-react-native';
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

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          className="flex-1 bg-canvas"
          contentContainerClassName="flex-grow justify-center px-4 py-8"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Brand Header */}
          <View className="mb-6">
            <View className="w-12 h-12 rounded-[12px] bg-brand-soft border border-brand-soft-border items-center justify-center mb-4">
              <Store size={24} color={COLORS.brandPrimary} strokeWidth={2} />
            </View>
            <Text className="font-inter-bold text-title-screen text-primary">
              BukuUsaha
            </Text>
            <Text className="font-sans text-body-regular text-secondary mt-1">
              Masuk untuk mengelola pembukuan, kalkulasi HPP, dan analisis bisnis Multi-UMKM Anda.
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
              Belum memiliki akun?
            </Text>
            <Pressable
              onPress={() => router.push('/(auth)/register')}
              accessibilityRole="button"
              accessibilityLabel="Daftar Akun Baru"
              className="min-h-[44px] px-2 items-center justify-center rounded-[8px]"
            >
              {({ pressed }) => (
                <Text
                  className={`font-inter-semibold text-title-item ${
                    pressed ? 'text-brand-dark' : 'text-brand-primary'
                  }`}
                >
                  Daftar Akun Baru
                </Text>
              )}
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
