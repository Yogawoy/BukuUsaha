import React from 'react';
import { Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { Inbox, type LucideIcon } from 'lucide-react-native';
import { COLORS } from '../../lib/tokens';
import { Button, type ButtonVariant } from './Button';

export interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onActionPress?: () => void;
  actionVariant?: ButtonVariant;
  className?: string;
  style?: StyleProp<ViewStyle>;
}

export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  actionLabel,
  onActionPress,
  actionVariant = 'secondary',
  className = '',
  style,
}: EmptyStateProps) {
  return (
    <View
      className={`items-center justify-center py-6 px-4 ${className}`.trim()}
      style={style}
    >
      <View
        className="w-12 h-12 rounded-[12px] bg-subtle border border-default items-center justify-center mb-3"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <Icon size={22} color={COLORS.textSecondary} strokeWidth={1.75} />
      </View>

      <Text className="font-inter-semibold text-title-item text-primary text-center">
        {title}
      </Text>

      <Text className="font-sans text-label-control text-secondary text-center mt-1.5 max-w-[280px]">
        {description}
      </Text>

      {actionLabel && onActionPress ? (
        <View className="mt-4">
          <Button
            label={actionLabel}
            variant={actionVariant}
            onPress={onActionPress}
          />
        </View>
      ) : null}
    </View>
  );
}
