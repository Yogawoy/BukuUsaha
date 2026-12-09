import { useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../../lib/queryKeys';
import { repository } from '../../lib/repository';
import { useAuthStore } from '../../stores/useAuthStore';
import { useBusinessStore } from '../../stores/useBusinessStore';
import type { LoginInput, RegisterInput } from '../../types/domain';

export function useLogin() {
  const queryClient = useQueryClient();
  const setSession = useAuthStore((state) => state.setSession);

  return useMutation({
    mutationFn: (input: LoginInput) => repository.auth.login(input),
    onSuccess: async (session) => {
      queryClient.clear();
      await setSession(session);
      await queryClient.invalidateQueries({
        queryKey: queryKeys.businesses.all,
      });
    },
  });
}

export function useDemoLogin() {
  const queryClient = useQueryClient();
  const setSession = useAuthStore((state) => state.setSession);
  const clearActiveBusiness = useBusinessStore(
    (state) => state.clearActiveBusiness
  );

  return useMutation({
    mutationFn: () => repository.auth.loginDemo(),
    onSuccess: async (session) => {
      queryClient.clear();
      await clearActiveBusiness();
      await setSession(session);
      await queryClient.invalidateQueries({
        queryKey: queryKeys.businesses.all,
      });
    },
  });
}

export function useRegister() {
  const queryClient = useQueryClient();
  const setSession = useAuthStore((state) => state.setSession);
  const clearActiveBusiness = useBusinessStore(
    (state) => state.clearActiveBusiness
  );

  return useMutation({
    mutationFn: (input: RegisterInput) => repository.auth.register(input),
    onSuccess: async (session) => {
      queryClient.clear();
      await clearActiveBusiness();
      await setSession(session);
      await queryClient.invalidateQueries({
        queryKey: queryKeys.businesses.all,
      });
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const clearSession = useAuthStore((state) => state.clearSession);
  const clearActiveBusiness = useBusinessStore(
    (state) => state.clearActiveBusiness
  );

  return useMutation({
    mutationFn: async () => {
      await repository.auth.logout();
      await Promise.all([clearSession(), clearActiveBusiness()]);
      queryClient.clear();
    },
  });
}
