'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useChatStore } from '@/stores/chat-store';
import { ThreadList } from '@/components/thread-list';
import { ConversationView } from '@/components/conversation-view';
import { MessageInput } from '@/components/message-input';
import { SearchModal } from '@/components/search-modal';
import { ThreadCreator } from '@/components/thread-creator';
import { getGatewayClient } from '@/lib/gateway';
import { Message } from '@/lib/types';

export default function HomePage() {
  const {
    conversations,
    messages,
    activeConversationId,
    loading,
    status,
    initialize,
    createConversation,
    selectConversation,
    sendMessage,
    updateConversationTitle,
    archiveConversation,
    toggleSearch,
    searchOpen,
    searchResults,
    runSearch,
    notificationsEnabled,
    setNotificationsEnabled,
    setStatus
  } = useChatStore();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const savedAssistantIds = useRef(new Set<string>());

  useEffect(() => {
    initialize();
  }, [initialize]);

  useEffect(() => {
    const gateway = getGatewayClient();
    gateway.connect();
    const unsubscribeStatus = gateway.onStatus((nextStatus) => setStatus(nextStatus));
    const unsubscribeToken = gateway.onToken((event) => {
      if (!event.conversationId) return;
      useChatStore.setState((state) => {
        const list = state.messages[event.conversationId] ?? [];
        const idx = [...list].reverse().findIndex((item) => item.role === 'assistant');
        if (idx === -1) return state;
        const targetIndex = list.length - 1 - idx;
        const updated = list.map((item, index) =>
          index === targetIndex
            ? {
                ...item,
                content: `${item.content}${event.token}`
              }
            : item
        );
        return {
          messages: { ...state.messages, [event.conversationId]: updated }
        };
      });
      if (event.isFinal) {
        void persistAssistantMessage(event.conversationId);
      }
    });

    const unsubscribeMessage = gateway.onMessage((event) => {
      if (!event.conversationId) return;
      useChatStore.setState((state) => {
        const list = state.messages[event.conversationId] ?? [];
        const updated: Message = {
          id: crypto.randomUUID(),
          conversationId: event.conversationId,
          role: event.role,
          content: event.content,
          createdAt: event.createdAt ?? new Date().toISOString()
        };
        return {
          messages: { ...state.messages, [event.conversationId]: [...list, updated] }
        };
      });
      void persistAssistantMessage(event.conversationId);
    });

    return () => {
      unsubscribeStatus();
      unsubscribeToken();
      unsubscribeMessage();
      gateway.disconnect();
    };
  }, [setStatus]);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.metaKey && event.key.toLowerCase() === 't') {
        event.preventDefault();
        void handleCreateConversation();
      }
      if (event.metaKey && /^[1-9]$/.test(event.key)) {
        const index = Number(event.key) - 1;
        const sorted = [...conversations].sort((a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        );
        if (sorted[index]) {
          event.preventDefault();
          void selectConversation(sorted[index].id);
        }
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [conversations, selectConversation]);

  const activeMessages = useMemo(() => {
    if (!activeConversationId) return [];
    return messages[activeConversationId] ?? [];
  }, [messages, activeConversationId]);

  const activeConversation = conversations.find((item) => item.id === activeConversationId);

  const persistAssistantMessage = async (conversationId: string) => {
    const state = useChatStore.getState();
    const list = state.messages[conversationId] ?? [];
    const lastAssistant = [...list].reverse().find((item) => item.role === 'assistant');
    if (!lastAssistant || !lastAssistant.content.trim()) return;
    if (savedAssistantIds.current.has(lastAssistant.id)) return;
    savedAssistantIds.current.add(lastAssistant.id);
    await fetch('/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(lastAssistant)
    });
    useChatStore.setState((current) => ({
      conversations: current.conversations.map((item) =>
        item.id === conversationId
          ? {
              ...item,
              messageCount: item.messageCount + 1,
              lastMessagePreview: lastAssistant.content.slice(0, 120),
              updatedAt: new Date().toISOString()
            }
          : item
      )
    }));

    if (notificationsEnabled && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      new Notification('Prim replied', {
        body: lastAssistant.content.slice(0, 120)
      });
    }
  };

  const handleCreateConversation = async () => {
    const conversation = await createConversation();
    await selectConversation(conversation.id);
    setSidebarOpen(false);
  };

  const handleSend = async (content: string, attachments?: string[]) => {
    await sendMessage(content, attachments);
  };

  const handleToggleNotifications = async (enabled: boolean) => {
    if (enabled) {
      if (typeof Notification === 'undefined') {
        setNotificationsEnabled(false);
        return;
      }
      if (Notification.permission !== 'granted') {
        const permission = await Notification.requestPermission();
        if (permission !== 'granted') {
          setNotificationsEnabled(false);
          return;
        }
      }
    }
    setNotificationsEnabled(enabled);
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[var(--background)]">
      <div
        className={
          sidebarOpen
            ? 'fixed inset-0 z-40 flex w-full bg-black/40 md:static md:bg-transparent'
            : 'hidden md:flex'
        }
      >
        <div className="h-full w-full max-w-xs">
          <ThreadList
            conversations={conversations}
            activeId={activeConversationId}
            onSelect={async (id) => {
              await selectConversation(id);
              setSidebarOpen(false);
            }}
            onCreate={handleCreateConversation}
            onArchive={archiveConversation}
            onRename={updateConversationTitle}
            onSearchOpen={() => toggleSearch(true)}
            notificationsEnabled={notificationsEnabled}
            onToggleNotifications={handleToggleNotifications}
          />
        </div>
        <button
          onClick={() => setSidebarOpen(false)}
          className="flex-1 md:hidden"
          aria-label="Close sidebar"
        />
      </div>

      <main className="relative flex flex-1 flex-col">
        <div className="flex items-center justify-between border-b border-border-light px-6 py-4 text-sm dark:border-border-dark">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-full border border-border-light px-3 py-1 text-xs text-gray-500 md:hidden dark:border-border-dark"
            >
              Threads
            </button>
            <div className="text-base font-semibold">
              {activeConversation?.title ?? 'Your conversations'}
            </div>
          </div>
          <div className="text-xs text-gray-500">
            Gateway: <span className="font-semibold text-gray-700 dark:text-gray-200">{status}</span>
          </div>
        </div>

        <div className="flex flex-1 flex-col overflow-hidden">
          {activeConversation ? (
            <ConversationView
              messages={activeMessages}
              isLoading={loading}
              statusLabel={status === 'connected' ? 'Live with Prim' : 'Connecting...'}
            />
          ) : (
            <div className="flex flex-1 items-center justify-center px-6">
              <ThreadCreator onCreate={handleCreateConversation} />
            </div>
          )}
        </div>

        <div className="border-t border-border-light bg-panel-light px-6 py-5 dark:border-border-dark dark:bg-panel-dark">
          <MessageInput onSend={handleSend} disabled={!activeConversationId} />
        </div>
      </main>

      <SearchModal
        open={searchOpen}
        results={searchResults}
        onClose={() => toggleSearch(false)}
        onQuery={runSearch}
        onSelect={async (conversationId) => {
          await selectConversation(conversationId);
          toggleSearch(false);
        }}
      />
    </div>
  );
}
