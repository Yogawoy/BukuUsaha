import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LogOut } from 'lucide-react-native';
import { useLogout } from '../../features/auth/hooks';
import { COLORS, FONTS } from '../../lib/tokens';

export default function ProfileMultiUmkmScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const logoutMutation = useLogout();

  const handleLogout = async () => {
    await logoutMutation.mutateAsync();
    router.replace('/(auth)/login');
  };

  return (
    <View style={[styles.canvas, { paddingTop: insets.top }]}>
      <View style={styles.topRow}>
        <Pressable
          onPress={handleLogout}
          disabled={logoutMutation.isPending}
          accessibilityRole="button"
          accessibilityLabel="Keluar akun"
        >
          {({ pressed }) => (
            <View
              style={[
                styles.logoutButton,
                pressed ? styles.logoutButtonPressed : null,
              ]}
            >
              <LogOut size={16} color={COLORS.semanticDanger} strokeWidth={2} />
              <Text style={styles.logoutText}>
                {logoutMutation.isPending ? 'Keluar...' : 'Keluar'}
              </Text>
            </View>
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  canvas: {
    flex: 1,
    backgroundColor: COLORS.bgCanvas,
    paddingBottom: 112,
  },
  topRow: {
    paddingHorizontal: 16,
    paddingTop: 8,
    alignItems: 'flex-end',
  },
  logoutButton: {
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoutButtonPressed: {
    backgroundColor: '#EEF2F6',
  },
  logoutText: {
    fontFamily: FONTS.semibold,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.semanticDanger,
  },
});
