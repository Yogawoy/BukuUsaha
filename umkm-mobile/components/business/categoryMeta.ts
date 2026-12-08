import {
  Briefcase,
  ShoppingBag,
  UtensilsCrossed,
  Wrench,
  type LucideIcon,
} from 'lucide-react-native';
import type { BusinessCategory } from '../../types/domain';

export const BUSINESS_CATEGORY_SHORT_LABELS: Record<BusinessCategory, string> = {
  FNB: 'F&B',
  RETAIL: 'Retail',
  SERVICE: 'Jasa',
  OTHER: 'Lainnya',
};

export const BUSINESS_CATEGORY_FULL_LABELS: Record<BusinessCategory, string> = {
  FNB: 'Kuliner / F&B',
  RETAIL: 'Retail / Dagang',
  SERVICE: 'Jasa / Layanan',
  OTHER: 'Lainnya',
};

export interface CategoryGridOption {
  value: BusinessCategory;
  title: string;
  examples: string;
  icon: LucideIcon;
}

export const BUSINESS_CATEGORY_GRID_ROWS: [
  CategoryGridOption[],
  CategoryGridOption[],
] = [
  [
    {
      value: 'FNB',
      title: 'Kuliner / F&B',
      examples: 'Warung makan, kopi, bakery',
      icon: UtensilsCrossed,
    },
    {
      value: 'RETAIL',
      title: 'Retail / Dagang',
      examples: 'Kelontong, fesyen, reseller',
      icon: ShoppingBag,
    },
  ],
  [
    {
      value: 'SERVICE',
      title: 'Jasa / Layanan',
      examples: 'Laundry, bengkel, potong rambut',
      icon: Wrench,
    },
    {
      value: 'OTHER',
      title: 'Lainnya',
      examples: 'Produksi, agribisnis, umum',
      icon: Briefcase,
    },
  ],
];
