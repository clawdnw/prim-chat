export type Conversation = {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  archivedAt: string | null;
  sessionKey: string;
  messageCount: number;
  lastMessagePreview: string | null;
};

export type Message = {
  id: string;
  conversationId: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
};

export type SearchResult = {
  id: string;
  conversationId: string;
  conversationTitle: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  snippet: string;
};
