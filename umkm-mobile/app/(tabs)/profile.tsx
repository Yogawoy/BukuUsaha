import React, { useState } from 'react';
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  Check,
  LogOut,
  Pencil,
  Plus,
  Store,
  Trash2,
  User as UserIcon,
} from 'lucide-react-native';
import {
  AppHeader,
  BUSINESS_CATEGORY_FULL_LABELS,
  BUSINESS_CATEGORY_SHORT_LABELS,
  BusinessFormModal,
} from '../../components/business';
import {
  Button,
  SectionCard,
  SectionHeader,
  TagBadge,
} from '../../components/ui';
import { useLogout } from '../../features/auth/hooks';
import {
  useActiveBusiness,
  useDeleteBusiness,
} from '../../features/businesses/hooks';
import { formatIDR } from '../../lib/format';
import { COLORS, FONTS } from '../../lib/tokens';
import { useAuthStore } from '../../stores/useAuthStore';
import type { Business } from '../../types/domain';

export default function ProfileMultiUmkmScreen() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const { businesses, activeBusinessId, setActiveBusinessId } =
    useActiveBusiness();

  const deleteBusinessMutation = useDeleteBusiness();
  const logoutMutation = useLogout();

  const [formModalVisible, setFormModalVisible] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [editingBusiness, setEditingBusiness] = useState<Business | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleOpenCreateModal = () => {
    setFormMode('create');
    setEditingBusiness(null);
    setFormModalVisible(true);
  };

  const handleOpenEditModal = (business: Business) => {
    setFormMode('edit');
    setEditingBusiness(business);
    setFormModalVisible(true);
  };

  const performDeleteBusiness = async (business: Business) => {
    setDeletingId(business.id);
    try {
      await deleteBusinessMutation.mutateAsync(business.id);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Gagal menghapus profil UMKM.';
      Alert.alert('Gagal Menghapus', msg);
    } finally {
      setDeletingId(null);
    }
  };

  const handleConfirmDelete = (business: Business) => {
    const isLastBusiness = businesses.length <= 1;
    const warningDetail = isLastBusiness
      ? `Ini adalah satu-satunya UMKM Anda. Setelah dihapus, Anda akan diarahkan ke halaman pendaftaran UMKM baru. Seluruh produk, transaksi, dan sesi AI milik "${business.name}" akan terhapus permanen.`
      : `Seluruh produk HPP, transaksi, dan riwayat konsultasi AI milik "${business.name}" akan terhapus permanen.`;

    if (Platform.OS === 'web' && typeof globalThis.confirm === 'function') {
      const confirmed = globalThis.confirm(
        `Hapus UMKM "${business.name}"?\n\n${warningDetail}`
      );
      if (confirmed) {
        void performDeleteBusiness(business);
      }
      return;
    }

    Alert.alert(`Hapus "${business.name}"?`, warningDetail, [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus UMKM',
        style: 'destructive',
        onPress: () => {
          void performDeleteBusiness(business);
        },
      },
    ]);
  };

  const handleLogout = async () => {
    await logoutMutation.mutateAsync();
    router.replace('/(auth)/login');
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <AppHeader title="Profil & Usaha" />

      <ScrollView
        className="flex-1 bg-canvas"
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* User Account Summary Card */}
        <SectionCard className="mb-5">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center flex-1 pr-3">
              <View className="w-11 h-11 rounded-[10px] bg-brand-soft border border-brand-soft-border items-center justify-center mr-3">
                <UserIcon size={20} color={COLORS.brandPrimary} strokeWidth={2} />
              </View>
              <View className="flex-1">
                <Text
                  className="font-inter-bold text-title-section text-primary"
                  numberOfLines={1}
                >
                  {user?.name ?? 'Pengguna BukuUsaha'}
                </Text>
                <Text
                  className="font-sans text-label-control text-secondary mt-0.5"
                  numberOfLines={1}
                >
                  {user?.email ?? '-'}
                </Text>
              </View>
            </View>

            <TagBadge label={`${businesses.length} UMKM`} variant="brand" />
          </View>
        </SectionCard>

        {/* Daftar UMKM Saya */}
        <View className="mb-5">
          <SectionHeader
            title="Daftar UMKM Saya"
            subtitle="Data transaksi, produk HPP, dan AI terisolasi per usaha"
            actionLabel="Tambah Baru"
            onActionPress={handleOpenCreateModal}
            className="mb-3"
          />

          <View className="gap-3.5">
            {businesses.map((business) => {
              const isActive = business.id === activeBusinessId;
              const isDeletingThis = deletingId === business.id;

              return (
                <SectionCard key={business.id}>
                  {/* Top Row: Name + Category & Active Badges */}
                  <View className="flex-row items-start justify-between gap-2">
                    <View className="flex-row items-center flex-1 pr-2">
                      <View
                        className={`w-10 h-10 rounded-[10px] items-center justify-center mr-3 ${
                          isActive
                            ? 'bg-brand-soft border border-brand-soft-border'
                            : 'bg-subtle border border-default'
                        }`}
                      >
                        <Store
                          size={19}
                          color={
                            isActive ? COLORS.brandPrimary : COLORS.textSecondary
                          }
                          strokeWidth={2}
                        />
                      </View>

                      <View className="flex-1">
                        <Text
                          className="font-inter-bold text-title-section text-primary"
                          numberOfLines={1}
                        >
                          {business.name}
                        </Text>
                        <Text className="font-sans text-caption-meta text-secondary mt-0.5">
                          {BUSINESS_CATEGORY_FULL_LABELS[business.category]}
                        </Text>
                      </View>
                    </View>

                    <View className="flex-row items-center gap-1.5 shrink-0">
                      <TagBadge
                        label={BUSINESS_CATEGORY_SHORT_LABELS[business.category]}
                        variant="neutral"
                      />
                      {isActive ? (
                        <TagBadge label="Aktif" variant="income" />
                      ) : null}
                    </View>
                  </View>

                  {/* Financial Profile Metrics */}
                  <View className="rounded-[10px] bg-subtle border border-default p-3 mt-3.5 gap-2">
                    <View className="flex-row items-center justify-between">
                      <Text className="font-sans text-caption-meta text-secondary">
                        Biaya Tetap Bulanan
                      </Text>
                      <Text
                        className="font-inter-semibold text-label-control text-primary"
                        style={styles.tabularValue}
                      >
                        {formatIDR(business.monthlyFixedCost)}
                      </Text>
                    </View>

                    <View className="flex-row items-center justify-between">
                      <Text className="font-sans text-caption-meta text-secondary">
                        Target Omzet Bulanan
                      </Text>
                      <Text
                        className="font-inter-semibold text-label-control text-primary"
                        style={styles.tabularValue}
                      >
                        {formatIDR(business.monthlyRevenueTarget)}
                      </Text>
                    </View>

                    <View className="flex-row items-center justify-between">
                      <Text className="font-sans text-caption-meta text-secondary">
                        Modal Awal Tercatat
                      </Text>
                      <Text
                        className="font-inter-semibold text-label-control text-primary"
                        style={styles.tabularValue}
                      >
                        {formatIDR(business.initialCapital)}
                      </Text>
                    </View>
                  </View>

                  {/* Per-Business Actions */}
                  <View className="flex-row flex-wrap gap-2.5 mt-3.5">
                    {!isActive ? (
                      <View className="flex-1 min-w-[120px]">
                        <Button
                          label="Pilih Aktif"
                          variant="secondary"
                          fullWidth
                          leftIcon={
                            <Check
                              size={16}
                              color={COLORS.brandPrimary}
                              strokeWidth={2.2}
                            />
                          }
                          onPress={() => {
                            void setActiveBusinessId(business.id);
                          }}
                        />
                      </View>
                    ) : null}

                    <View className="flex-1 min-w-[96px]">
                      <Button
                        label="Edit"
                        variant="outline"
                        fullWidth
                        leftIcon={
                          <Pencil
                            size={15}
                            color={COLORS.textPrimary}
                            strokeWidth={2}
                          />
                        }
                        onPress={() => handleOpenEditModal(business)}
                      />
                    </View>

                    <View className="flex-1 min-w-[96px]">
                      <Button
                        label="Hapus"
                        variant="danger"
                        fullWidth
                        loading={isDeletingThis}
                        leftIcon={
                          <Trash2
                            size={15}
                            color={COLORS.white}
                            strokeWidth={2}
                          />
                        }
                        onPress={() => handleConfirmDelete(business)}
                      />
                    </View>
                  </View>
                </SectionCard>
              );
            })}
          </View>
        </View>

        {/* Bottom Global Actions */}
        <View className="gap-3">
          <Button
            label="Tambah UMKM Baru"
            variant="primary"
            fullWidth
            leftIcon={<Plus size={18} color={COLORS.white} strokeWidth={2.2} />}
            onPress={handleOpenCreateModal}
          />

          <Button
            label="Keluar Akun"
            variant="outline"
            fullWidth
            loading={logoutMutation.isPending}
            leftIcon={
              <LogOut size={16} color={COLORS.semanticDanger} strokeWidth={2} />
            }
            onPress={handleLogout}
          />
        </View>
      </ScrollView>

      <BusinessFormModal
        visible={formModalVisible}
        mode={formMode}
        initialBusiness={editingBusiness}
        onClose={() => setFormModalVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 112,
  },
  tabularValue: {
    fontFamily: FONTS.semibold,
    fontVariant: ['tabular-nums'],
  },
});
