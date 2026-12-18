import type { ConversationState } from "../commands/types";

export interface ConversationStorage {
  get(key: string): ConversationState | undefined;
  set(key: string, value: ConversationState): void;
  delete(key: string): void;
}

export interface ConversationStateStore {
  get(conversationId: string): ConversationState;
  save(conversationId: string, state: ConversationState): void;
  reset(conversationId: string): void;
}

/**
 * Mantém o estado por conversationId sobre o storage atual (LocalStorage).
 */
export const createConversationStateStore = (
  storage: ConversationStorage,
): ConversationStateStore => ({
  get(conversationId: string): ConversationState {
    let state = storage.get(conversationId);
    if (!state) {
      state = { count: 0 };
      storage.set(conversationId, state);
    }
    return state;
  },
  save(conversationId: string, state: ConversationState): void {
    storage.set(conversationId, state);
  },
  reset(conversationId: string): void {
    storage.delete(conversationId);
  },
});
