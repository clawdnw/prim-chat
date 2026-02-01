import { create } from 'zustand';
import { Conversation, Message, SearchResult } from '@/lib/types';
import { generateTitleFromMessage } from '@/lib/utils';
import { getGatewayClient, GatewayStatus } from '@/lib/gateway';
import { nanoid } from '@/lib/id';

const apiFetch = async <T>(url: string, options?: RequestInit) => {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json'
    },
    ...options
  });
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || 'Request failed');
  }
  return response.json() as Promise<T>;
};

type ChatState = {
  conversations: Conversation[];
  messages: Record<string, Message[]>;
  activeConversationId: string | null;
  status: GatewayStatus;
  loading: boolean;
  error: string | null;
  searchOpen: boolean;
  searchResults: SearchResult[];
  notificationsEnabled: boolean;
  initialize: () => Promise<void>;
  createConversation: () => Promise<Conversation>;
  selectConversation: (id: string) => Promise<void>;
  sendMessage: (content: string, attachments?: string[]) => Promise<void>;
  updateConversationTitle: (id: string, title: string) => Promise<void>;
  archiveConversation: (id: string) => Promise<void>;
  toggleSearch: (open?: boolean) => void;
  runSearch: (query: string) => Promise<void>;
  setNotificationsEnabled: (enabled: boolean) => void;
  setStatus: (status: GatewayStatus) => void;
};

export const useChatStore = create<ChatState>((set, get) => ({
  conversations: [],
  messages: {},
  activeConversationId: null,
  status: 'disconnected',
  loading: false,
  error: null,
  searchOpen: false,
  searchResults: [],
  notificationsEnabled: false,
  initialize: async () => {
    set({ loading: true, error: null });
    try {
      const conversations = await apiFetch<Conversation[]>('/api/conversations');
      set({ conversations, loading: false });
      if (conversations.length > 0) {
        await get().selectConversation(conversations[0].id);
      }
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },
  createConversation: async () => {
    const conversation = await apiFetch<Conversation>('/api/conversations', {
      method: 'POST',
      body: JSON.stringify({
        title: 'New Conversation'
      })
    });
    set((state) => ({
      conversations: [conversation, ...state.conversations],
      activeConversationId: conversation.id
    }));
    return conversation;
  },
  selectConversation: async (id: string) => {
    set({ activeConversationId: id, error: null });
    if (get().messages[id]) {
      return;
    }
    try {
      const messages = await apiFetch<Message[]>(`/api/messages?conversationId=${id}`);
      set((state) => ({
        messages: { ...state.messages, [id]: messages }
      }));
    } catch (error) {
      set({ error: (error as Error).message });
    }
  },
  sendMessage: async (content, attachments) => {
    const state = get();
    let conversationId = state.activeConversationId;
    if (!conversationId) {
      const conversation = await state.createConversation();
      conversationId = conversation.id;
    }

    const conversation = state.conversations.find((item) => item.id === conversationId);
    if (!conversation) return;

    const attachmentText = attachments?.length
      ? `\n\nAttachments:\n${attachments.map((item) => `- ${item}`).join('\n')}`
      : '';

    const fullContent = `${content}${attachmentText}`.trim();

    const optimisticMessage: Message = {
      id: nanoid(),
      conversationId,
      role: 'user',
      content: fullContent,
      createdAt: new Date().toISOString()
    };

    set((current) => ({
      messages: {
        ...current.messages,
        [conversationId!]: [...(current.messages[conversationId!] ?? []), optimisticMessage]
      }
    }));

    await apiFetch<Message>('/api/messages', {
      method: 'POST',
      body: JSON.stringify(optimisticMessage)
    });

    if (conversation.title === 'New Conversation') {
      const generated = generateTitleFromMessage(content);
      await get().updateConversationTitle(conversationId, generated);
    }

    const gateway = getGatewayClient();
    gateway.sendChat(conversation.sessionKey, conversationId, fullContent);

    const assistantMessage: Message = {
      id: nanoid(),
      conversationId,
      role: 'assistant',
      content: '',
      createdAt: new Date().toISOString()
    };

    set((current) => ({
      messages: {
        ...current.messages,
        [conversationId!]: [...(current.messages[conversationId!] ?? []), assistantMessage]
      }
    }));
  },
  updateConversationTitle: async (id, title) => {
    const conversation = await apiFetch<Conversation>(`/api/conversations/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ title })
    });
    set((state) => ({
      conversations: state.conversations.map((item) => (item.id === id ? conversation : item))
    }));
  },
  archiveConversation: async (id) => {
    const conversation = await apiFetch<Conversation>(`/api/conversations/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ archived: true })
    });
    set((state) => ({
      conversations: state.conversations.map((item) => (item.id === id ? conversation : item))
    }));
  },
  toggleSearch: (open) => {
    set((state) => ({ searchOpen: open ?? !state.searchOpen }));
  },
  runSearch: async (query) => {
    if (!query.trim()) {
      set({ searchResults: [] });
      return;
    }
    const results = await apiFetch<SearchResult[]>(`/api/search?q=${encodeURIComponent(query)}`);
    set({ searchResults: results });
  },
  setNotificationsEnabled: (enabled) => {
    set({ notificationsEnabled: enabled });
  },
  setStatus: (status) => set({ status })
}));
