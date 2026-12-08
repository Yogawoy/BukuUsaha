import React, { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ChevronDown } from 'lucide-react-native';
import { useActiveBusiness } from '../../features/businesses/hooks';
import { COLORS, FONTS } from '../../lib/tokens';
import { TagBadge } from '../ui';
import { BusinessFormModal } from './BusinessFormModal';
import { BusinessSwitcher } from './BusinessSwitcher';
import { BUSINESS_CATEGORY_SHORT_LABELS } from './categoryMeta';

export interface AppHeaderProps {
  title?: string;
  rightSlot?: ReactNode;
}

export function AppHeader({ title, rightSlot }: AppHeaderProps) {
  const { activeBusiness } = useActiveBusiness();
  const [switcherVisible, setSwitcherVisible] = useState(false);
  const [createModalVisible, setCreateModalVisible] = useState(false);

  const hasRightContent = Boolean(rightSlot || title);

  return (
    <>
      <View className="px-4 pt-2 pb-3 flex-row items-center justify-between bg-canvas">
        <Pressable
          onPress={() => setSwitcherVisible(true)}
          accessibilityRole="button"
          accessibilityLabel={
            activeBusiness
              ? `Ganti UMKM aktif, saat ini ${activeBusiness.name}`
              : 'Pilih profil UMKM'
          }
          style={[
            styles.switcherTriggerWrapper,
            hasRightContent ? styles.triggerConstrained : styles.triggerFull,
          ]}
        >
          {({ pressed }) => (
            <View
              style={[
                styles.switcherTrigger,
                pressed ? styles.switcherTriggerPressed : null,
              ]}
            >
              <Text
                numberOfLines={1}
                style={styles.businessNameText}
              >
                {activeBusiness?.name ?? 'Pilih UMKM'}
              </Text>

              {activeBusiness ? (
                <TagBadge
                  label={BUSINESS_CATEGORY_SHORT_LABELS[activeBusiness.category]}
                  variant="brand"
                />
              ) : null}

              <ChevronDown
                size={16}
                color={COLORS.textSecondary}
                strokeWidth={2.2}
              />
            </View>
          )}
        </Pressable>

        {rightSlot ? (
          <View className="ml-3 shrink-0">{rightSlot}</View>
        ) : title ? (
          <Text
            className="font-inter-semibold text-label-control text-secondary ml-3 shrink-0"
            numberOfLines={1}
          >
            {title}
          </Text>
        ) : null}
      </View>

      <BusinessSwitcher
        visible={switcherVisible}
        onClose={() => setSwitcherVisible(false)}
        onPressCreateNew={() => setCreateModalVisible(true)}
      />

      <BusinessFormModal
        visible={createModalVisible}
        mode="create"
        onClose={() => setCreateModalVisible(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  switcherTriggerWrapper: {
    flexShrink: 1,
  },
  triggerConstrained: {
    maxWidth: '72%',
  },
  triggerFull: {
    maxWidth: '100%',
  },
  switcherTrigger: {
    minHeight: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
    backgroundColor: COLORS.bgSurface,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  switcherTriggerPressed: {
    backgroundColor: COLORS.bgSubtle,
  },
  businessNameText: {
    fontFamily: FONTS.bold,
    fontSize: 15,
    lineHeight: 20,
    color: COLORS.textPrimary,
    flexShrink: 1,
  },
});
