import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Check, Plus, Store, X } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  useActiveBusiness,
  useBusinesses,
} from '../../features/businesses/hooks';
import { formatIDR } from '../../lib/format';
import { COLORS, FONTS } from '../../lib/tokens';
import { Button, TagBadge } from '../ui';
import { BUSINESS_CATEGORY_SHORT_LABELS } from './categoryMeta';

export interface BusinessSwitcherProps {
  visible: boolean;
  onClose: () => void;
  onPressCreateNew: () => void;
}

export function BusinessSwitcher({
  visible,
  onClose,
  onPressCreateNew,
}: BusinessSwitcherProps) {
  const insets = useSafeAreaInsets();
  const businessesQuery = useBusinesses();
  const { activeBusinessId, setActiveBusinessId } = useActiveBusiness();

  const businesses = businessesQuery.data ?? [];

  const handleSelectBusiness = async (businessId: string) => {
    await setActiveBusinessId(businessId);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <Pressable
          style={styles.backdropDismissArea}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Tutup pemilih UMKM"
        />

        <View
          className="bg-surface rounded-t-2xl border-t border-default px-4 pt-3"
          style={[
            styles.sheetSurface,
            {
              paddingBottom: Math.max(insets.bottom, 16) + 4,
            },
          ]}
        >
          {/* Handle Bar */}
          <View className="w-10 h-1 rounded-[2px] bg-border-default self-center mb-3" />

          {/* Sheet Title Row */}
          <View className="flex-row items-center justify-between pb-3 border-b border-default">
            <Text className="font-inter-bold text-title-section text-primary">
              Pilih UMKM
            </Text>

            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Tutup"
              className="min-h-[44px] min-w-[44px] -mr-2 items-center justify-center rounded-[8px]"
            >
              <X size={20} color={COLORS.textSecondary} strokeWidth={2} />
            </Pressable>
          </View>

          {/* List of User Businesses */}
          <ScrollView
            style={styles.listScroll}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          >
            {businesses.map((business) => {
              const isActive = business.id === activeBusinessId;

              return (
                <Pressable
                  key={business.id}
                  onPress={() => handleSelectBusiness(business.id)}
                  accessibilityRole="button"
                  accessibilityLabel={`Pilih UMKM ${business.name}`}
                  accessibilityState={{ selected: isActive }}
                >
                  {({ pressed }) => (
                    <View
                      style={[
                        styles.businessItem,
                        isActive
                          ? styles.businessItemActive
                          : styles.businessItemInactive,
                        pressed && !isActive ? styles.businessItemPressed : null,
                      ]}
                    >
                      <View
                        className={`w-10 h-10 rounded-[10px] items-center justify-center mr-3 ${
                          isActive ? 'bg-white/85' : 'bg-subtle'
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

                      <View className="flex-1 pr-3">
                        <View className="flex-row items-center gap-2 flex-wrap">
                          <Text
                            className={`font-inter-semibold text-title-item ${
                              isActive ? 'text-brand-primary' : 'text-primary'
                            }`}
                            numberOfLines={1}
                          >
                            {business.name}
                          </Text>
                          <TagBadge
                            label={
                              BUSINESS_CATEGORY_SHORT_LABELS[business.category]
                            }
                            variant={isActive ? 'brand' : 'neutral'}
                          />
                        </View>

                        <Text
                          className="font-sans text-caption-meta text-secondary mt-1"
                          style={styles.tabularMeta}
                          numberOfLines={1}
                        >
                          Target {formatIDR(business.monthlyRevenueTarget)}/bln
                        </Text>
                      </View>

                      {isActive ? (
                        <View className="w-7 h-7 rounded-[8px] bg-white/85 items-center justify-center">
                          <Check
                            size={18}
                            color={COLORS.brandPrimary}
                            strokeWidth={2.4}
                          />
                        </View>
                      ) : null}
                    </View>
                  )}
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Add New UMKM Button */}
          <View className="pt-3 border-t border-default">
            <Button
              label="Tambah UMKM Baru"
              variant="secondary"
              fullWidth
              leftIcon={
                <Plus size={18} color={COLORS.brandPrimary} strokeWidth={2.2} />
              }
              onPress={() => {
                onClose();
                onPressCreateNew();
              }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'flex-end',
  },
  backdropDismissArea: {
    flex: 1,
  },
  sheetSurface: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderTopWidth: 1,
    borderColor: COLORS.borderDefault,
    maxHeight: '78%',
  },
  listScroll: {
    maxHeight: 340,
  },
  listContent: {
    paddingVertical: 14,
    gap: 10,
  },
  businessItem: {
    minHeight: 60,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  businessItemActive: {
    borderWidth: 1.5,
    borderColor: COLORS.brandPrimary,
    backgroundColor: COLORS.brandSoft,
  },
  businessItemInactive: {
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
    backgroundColor: COLORS.bgSurface,
  },
  businessItemPressed: {
    backgroundColor: COLORS.bgSubtle,
  },
  tabularMeta: {
    fontFamily: FONTS.regular,
    fontVariant: ['tabular-nums'],
  },
});
