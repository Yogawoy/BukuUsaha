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
import { useRegister } from '../../features/auth/hooks';
import { COLORS } from '../../lib/tokens';

interface RegisterFieldErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

export default function RegisterScreen() {
  const router = useRouter();
  const registerMutation = useRegister();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<RegisterFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  const validateForm = (): boolean => {
    const nextErrors: RegisterFieldErrors = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2) {
      nextErrors.name = 'Nama lengkap minimal 2 karakter.';
    }

    if (trimmedEmail.length === 0) {
      nextErrors.email = 'Alamat email wajib diisi.';
    } else if (!trimmedEmail.includes('@') || !trimmedEmail.includes('.')) {
      nextErrors.email = 'Format alamat email tidak valid.';
    }

    if (password.length < 6) {
      nextErrors.password = 'Password minimal 6 karakter.';
    }

    if (confirmPassword.length === 0) {
      nextErrors.confirmPassword = 'Konfirmasi password wajib diisi.';
    } else if (confirmPassword !== password) {
      nextErrors.confirmPassword = 'Konfirmasi password tidak sama.';
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleRegister = async () => {
    setFormError(null);
    if (!validateForm()) {
      return;
    }

    try {
      await registerMutation.mutateAsync({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
      });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Gagal mendaftarkan akun baru. Silakan coba lagi.';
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
              Buat Akun BukuUsaha
            </Text>
            <Text className="font-sans text-body-regular text-secondary mt-1">
              Satu akun dapat mengelola beberapa profil UMKM secara terpisah dan aman.
            </Text>
          </View>

          {/* Registration Form Card */}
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
                label="Nama Lengkap"
                required
                value={name}
                onChangeText={(text) => {
                  setName(text);
                  if (fieldErrors.name) {
                    setFieldErrors((prev) => ({ ...prev, name: undefined }));
                  }
                  if (formError) {
                    setFormError(null);
                  }
                }}
                placeholder="Contoh: Budi Santoso"
                autoCapitalize="words"
                autoComplete="name"
                textContentType="name"
                returnKeyType="next"
                error={fieldErrors.name}
              />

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
                placeholder="Minimal 6 karakter"
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="new-password"
                textContentType="newPassword"
                returnKeyType="next"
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

              <TextInputField
                label="Konfirmasi Password"
                required
                value={confirmPassword}
                onChangeText={(text) => {
                  setConfirmPassword(text);
                  if (fieldErrors.confirmPassword) {
                    setFieldErrors((prev) => ({
                      ...prev,
                      confirmPassword: undefined,
                    }));
                  }
                }}
                placeholder="Ketik ulang password"
                secureTextEntry={!showConfirmPassword}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="new-password"
                textContentType="newPassword"
                returnKeyType="done"
                onSubmitEditing={handleRegister}
                error={fieldErrors.confirmPassword}
                rightAdornment={
                  <Pressable
                    onPress={() => setShowConfirmPassword((prev) => !prev)}
                    accessibilityRole="button"
                    accessibilityLabel={
                      showConfirmPassword
                        ? 'Sembunyikan konfirmasi password'
                        : 'Tampilkan konfirmasi password'
                    }
                    hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
                    className="min-h-[44px] min-w-[44px] -mr-2 items-center justify-center rounded-[8px]"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={18} color={COLORS.textSecondary} strokeWidth={2} />
                    ) : (
                      <Eye size={18} color={COLORS.textSecondary} strokeWidth={2} />
                    )}
                  </Pressable>
                }
              />

              <View className="pt-1">
                <Button
                  label="Daftar dan Lanjutkan"
                  variant="primary"
                  fullWidth
                  loading={registerMutation.isPending}
                  onPress={handleRegister}
                />
              </View>
            </View>
          </SectionCard>

          {/* Footer Link to Login */}
          <View className="mt-5 flex-row items-center justify-center flex-wrap">
            <Text className="font-sans text-body-regular text-secondary">
              Sudah memiliki akun?
            </Text>
            <Pressable
              onPress={() => {
                if (router.canGoBack()) {
                  router.back();
                } else {
                  router.replace('/(auth)/login');
                }
              }}
              accessibilityRole="button"
              accessibilityLabel="Masuk ke Akun"
              className="min-h-[44px] px-2 items-center justify-center rounded-[8px]"
            >
              {({ pressed }) => (
                <Text
                  className={`font-inter-semibold text-title-item ${
                    pressed ? 'text-brand-dark' : 'text-brand-primary'
                  }`}
                >
                  Masuk
                </Text>
              )}
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
