/**
 * Canonical design tokens mapped 1:1 from DESIGN.md.
 * Used where React Native components require raw color/shadow props
 * (e.g., LinearGradient, Lucide icons, ActivityIndicator, iOS shadows).
 */
export const COLORS = {
  brandPrimary: '#0B6B4F',
  brandDark: '#064E3B',
  brandAccent: '#10A37F',
  brandSoft: '#E6F4EF',
  brandSoftBorder: '#B7E4D5',

  bgCanvas: '#F6F8F9',
  bgSurface: '#FFFFFF',
  bgSubtle: '#EEF2F6',
  borderDefault: '#E2E8F0',

  textPrimary: '#0F172A',
  textSecondary: '#64748B',
  textMuted: '#94A3B8',

  semanticIncome: '#059669',
  semanticDanger: '#DC2626',
  semanticWarning: '#B45309',

  white: '#FFFFFF',
} as const;

export const FONTS = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
} as const;
