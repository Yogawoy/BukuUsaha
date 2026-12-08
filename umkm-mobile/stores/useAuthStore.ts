import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { create } from 'zustand';
import type { AuthSession, User } from '../types/domain';

const AUTH_TOKEN_KEY = 'bukuusaha.auth.token';
const AUTH_USER_KEY = 'bukuusaha.auth.user';

let cachedSecureStoreAvailable: boolean | null = null;

async function canUseSecureStore(): Promise<boolean> {
  if (Platform.OS === 'web') {
    return false;
  }
  if (cachedSecureStoreAvailable !== null) {
    return cachedSecureStoreAvailable;
  }
  try {
    cachedSecureStoreAvailable = await SecureStore.isAvailableAsync();
    return cachedSecureStoreAvailable;
  } catch {
    cachedSecureStoreAvailable = false;
    return false;
  }
}

async function readSecureValue(key: string): Promise<string | null> {
  if (await canUseSecureStore()) {
    return SecureStore.getItemAsync(key);
  }
  return AsyncStorage.getItem(key);
}

async function writeSecureValue(key: string, value: string): Promise<void> {
  if (await canUseSecureStore()) {
    await SecureStore.setItemAsync(key, value);
    return;
  }
  await AsyncStorage.setItem(key, value);
}

async function removeSecureValue(key: string): Promise<void> {
  if (await canUseSecureStore()) {
    await SecureStore.deleteItemAsync(key);
    return;
  }
  await AsyncStorage.removeItem(key);
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isHydrated: boolean;
  setSession: (session: AuthSession) => Promise<void>;
  clearSession: () => Promise<void>;
  hydrate: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isHydrated: false,

  setSession: async ({ user, token }: AuthSession) => {
    set({ user, token, isHydrated: true });
    await Promise.all([
      writeSecureValue(AUTH_TOKEN_KEY, token),
      writeSecureValue(AUTH_USER_KEY, JSON.stringify(user)),
    ]);
  },

  clearSession: async () => {
    set({ user: null, token: null, isHydrated: true });
    await Promise.all([
      removeSecureValue(AUTH_TOKEN_KEY),
      removeSecureValue(AUTH_USER_KEY),
    ]);
  },

  hydrate: async () => {
    try {
      const [storedToken, storedUserJson] = await Promise.all([
        readSecureValue(AUTH_TOKEN_KEY),
        readSecureValue(AUTH_USER_KEY),
      ]);

      if (!storedToken || !storedUserJson) {
        set({ user: null, token: null, isHydrated: true });
        return;
      }

      const parsedUser = JSON.parse(storedUserJson) as User;
      if (!parsedUser || typeof parsedUser.id !== 'string') {
        await Promise.all([
          removeSecureValue(AUTH_TOKEN_KEY),
          removeSecureValue(AUTH_USER_KEY),
        ]);
        set({ user: null, token: null, isHydrated: true });
        return;
      }

      set({
        user: parsedUser,
        token: storedToken,
        isHydrated: true,
      });
    } catch {
      set({ user: null, token: null, isHydrated: true });
    }
  },
}));
