import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../../lib/queryKeys';
import { repository } from '../../lib/repository';
import { useBusinessStore } from '../../stores/useBusinessStore';
import type {
  SendChatMessageInput,
  SubmitAiFeedbackInput,
} from '../../types/domain';

function requireTargetBusinessId(businessId: string | null | undefined): string {
  if (!businessId || businessId.trim().length === 0) {
    throw new Error('Pilih profil UMKM aktif terlebih dahulu.');
  }
  return businessId;
}

export function useChatSessionsQuery(businessId?: string | null) {
  const storeBusinessId = useBusinessStore((state) => state.activeBusinessId);
  const resolvedId = businessId !== undefined ? businessId : storeBusinessId;
  const safeId = resolvedId ?? '';

  return useQuery({
    queryKey: queryKeys.chat.sessions(safeId),
    queryFn: () => repository.chatbot.listSessions(safeId),
    enabled: Boolean(safeId),
  });
}

export function useChatMessagesQuery(
  sessionId: string | null | undefined,
  businessId?: string | null
) {
  const storeBusinessId = useBusinessStore((state) => state.activeBusinessId);
  const resolvedId = businessId !== undefined ? businessId : storeBusinessId;
  const safeBusinessId = resolvedId ?? '';
  const safeSessionId = sessionId ?? '';

  return useQuery({
    queryKey: queryKeys.chat.messages(safeBusinessId, safeSessionId),
    queryFn: () => repository.chatbot.listMessages(safeBusinessId, safeSessionId),
    enabled: Boolean(safeBusinessId && safeSessionId),
  });
}

export function useCreateChatSessionMutation(businessId?: string | null) {
  const queryClient = useQueryClient();
  const storeBusinessId = useBusinessStore((state) => state.activeBusinessId);
  const resolvedId = businessId !== undefined ? businessId : storeBusinessId;

  return useMutation({
    mutationFn: (title?: string) => {
      const targetId = requireTargetBusinessId(resolvedId);
      return repository.chatbot.createSession(targetId, title);
    },
    onSuccess: async (createdSession) => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.chat.sessions(createdSession.businessId),
      });
    },
  });
}

export function useDeleteChatSessionMutation(businessId?: string | null) {
  const queryClient = useQueryClient();
  const storeBusinessId = useBusinessStore((state) => state.activeBusinessId);
  const resolvedId = businessId !== undefined ? businessId : storeBusinessId;

  return useMutation({
    mutationFn: async (sessionId: string) => {
      const targetId = requireTargetBusinessId(resolvedId);
      await repository.chatbot.removeSession(targetId, sessionId);
      return { targetId, sessionId };
    },
    onSuccess: async ({ targetId, sessionId }) => {
      queryClient.removeQueries({
        queryKey: queryKeys.chat.messages(targetId, sessionId),
      });
      await queryClient.invalidateQueries({
        queryKey: queryKeys.chat.sessions(targetId),
      });
    },
  });
}

export function useSendChatMessageMutation(businessId?: string | null) {
  const queryClient = useQueryClient();
  const storeBusinessId = useBusinessStore((state) => state.activeBusinessId);
  const resolvedId = businessId !== undefined ? businessId : storeBusinessId;

  return useMutation({
    mutationFn: (input: SendChatMessageInput) => {
      const targetId = requireTargetBusinessId(resolvedId);
      return repository.chatbot.sendMessage(targetId, input);
    },
    onSuccess: async (response) => {
      const { businessId: sessionBusinessId, id: sessionId } = response.session;
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.chat.messages(sessionBusinessId, sessionId),
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.chat.sessions(sessionBusinessId),
        }),
      ]);
    },
  });
}

export function useSubmitAiFeedbackMutation(businessId?: string | null) {
  const queryClient = useQueryClient();
  const storeBusinessId = useBusinessStore((state) => state.activeBusinessId);
  const resolvedId = businessId !== undefined ? businessId : storeBusinessId;

  return useMutation({
    mutationFn: async ({
      sessionId,
      messageId,
      input,
    }: {
      sessionId: string;
      messageId: string;
      input: SubmitAiFeedbackInput;
    }) => {
      const targetId = requireTargetBusinessId(resolvedId);
      const feedback = await repository.chatbot.submitFeedback(
        targetId,
        messageId,
        input
      );
      return { targetId, sessionId, feedback };
    },
    onSuccess: async ({ targetId, sessionId }) => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.chat.messages(targetId, sessionId),
      });
    },
  });
}
