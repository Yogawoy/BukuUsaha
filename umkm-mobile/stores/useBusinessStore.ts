import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

const ACTIVE_BUSINESS_STORAGE_KEY = 'bukuusaha.business.active_id';

export interface BusinessStoreState {
  activeBusinessId: string | null;
  isHydrated: boolean;
  setActiveBusinessId: (businessId: string | null) => Promise<void>;
  clearActiveBusiness: () => Promise<void>;
  hydrate: () => Promise<void>;
}

export const useBusinessStore = create<BusinessStoreState>((set) => ({
  activeBusinessId: null,
  isHydrated: false,

  setActiveBusinessId: async (businessId: string | null) => {
    const normalized = businessId && businessId.trim().length > 0 ? businessId : null;
    set({ activeBusinessId: normalized, isHydrated: true });

    if (normalized) {
      await AsyncStorage.setItem(ACTIVE_BUSINESS_STORAGE_KEY, normalized);
    } else {
      await AsyncStorage.removeItem(ACTIVE_BUSINESS_STORAGE_KEY);
    }
  },

  clearActiveBusiness: async () => {
    set({ activeBusinessId: null, isHydrated: true });
    await AsyncStorage.removeItem(ACTIVE_BUSINESS_STORAGE_KEY);
  },

  hydrate: async () => {
    try {
      const savedId = await AsyncStorage.getItem(ACTIVE_BUSINESS_STORAGE_KEY);
      set({
        activeBusinessId: savedId && savedId.trim().length > 0 ? savedId : null,
        isHydrated: true,
      });
    } catch {
      set({ activeBusinessId: null, isHydrated: true });
    }
  },
}));
