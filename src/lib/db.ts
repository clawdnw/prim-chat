import fs from 'fs';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'data');
const CONVERSATIONS_FILE = path.join(DB_PATH, 'conversations.json');
const MESSAGES_FILE = path.join(DB_PATH, 'messages.json');

export interface Conversation {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
  archived_at?: string;
  session_key: string;
  message_count: number;
  last_message_preview?: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
}

function ensureDirectory() {
  if (!fs.existsSync(DB_PATH)) {
    fs.mkdirSync(DB_PATH, { recursive: true });
  }
}

function loadConversations(): Conversation[] {
  ensureDirectory();
  try {
    if (!fs.existsSync(CONVERSATIONS_FILE)) return [];
    const data = fs.readFileSync(CONVERSATIONS_FILE, 'utf8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

function saveConversations(conversations: Conversation[]) {
  ensureDirectory();
  fs.writeFileSync(CONVERSATIONS_FILE, JSON.stringify(conversations, null, 2));
}

function loadMessages(): Message[] {
  ensureDirectory();
  try {
    if (!fs.existsSync(MESSAGES_FILE)) return [];
    const data = fs.readFileSync(MESSAGES_FILE, 'utf8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

function saveMessages(messages: Message[]) {
  ensureDirectory();
  fs.writeFileSync(MESSAGES_FILE, JSON.stringify(messages, null, 2));
}

// Database functions
export function getConversations(): Conversation[] {
  return loadConversations().filter(c => !c.archived_at);
}

export function getArchivedConversations(): Conversation[] {
  return loadConversations().filter(c => c.archived_at);
}

export function createConversation(conversation: Omit<Conversation, 'id' | 'created_at' | 'updated_at'>): Conversation {
  const conversations = loadConversations();
  const newConversation: Conversation = {
    ...conversation,
    id: Date.now().toString(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  conversations.push(newConversation);
  saveConversations(conversations);
  return newConversation;
}

export function updateConversation(id: string, updates: Partial<Conversation>): boolean {
  const conversations = loadConversations();
  const index = conversations.findIndex(c => c.id === id);
  if (index === -1) return false;
  
  conversations[index] = {
    ...conversations[index],
    ...updates,
    updated_at: new Date().toISOString(),
  };
  saveConversations(conversations);
  return true;
}

export function getMessages(conversationId?: string): Message[] {
  const messages = loadMessages();
  if (!conversationId) return messages;
  return messages.filter(m => m.conversation_id === conversationId);
}

export function addMessage(message: Omit<Message, 'id' | 'created_at'>): Message {
  const messages = loadMessages();
  const newMessage: Message = {
    ...message,
    id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
    created_at: new Date().toISOString(),
  };
  messages.push(newMessage);
  saveMessages(messages);
  
  // Update conversation
  const conversations = loadConversations();
  const convIndex = conversations.findIndex(c => c.id === message.conversation_id);
  if (convIndex !== -1) {
    conversations[convIndex].message_count = messages.filter(m => m.conversation_id === message.conversation_id).length;
    conversations[convIndex].last_message_preview = message.content.slice(0, 100);
    conversations[convIndex].updated_at = new Date().toISOString();
    saveConversations(conversations);
  }
  
  return newMessage;
}

export function searchMessages(query: string): Message[] {
  const messages = loadMessages();
  const lowerQuery = query.toLowerCase();
  return messages.filter(m => 
    m.content.toLowerCase().includes(lowerQuery)
  );
}
