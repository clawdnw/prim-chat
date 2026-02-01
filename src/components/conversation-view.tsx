'use client';

import { useEffect, useRef } from 'react';
import { Message } from '@/lib/types';
import { MessageBubble } from './message-bubble';

type ConversationViewProps = {
  messages: Message[];
  isLoading: boolean;
  statusLabel: string;
};

export function ConversationView({ messages, isLoading, statusLabel }: ConversationViewProps) {
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center text-sm text-gray-500">
        Loading conversation...
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-border-light px-6 py-4 text-xs text-gray-500 dark:border-border-dark">
        <span>{statusLabel}</span>
        <span>{messages.length} messages</span>
      </div>
      <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
        {messages.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border-light bg-white/60 px-6 py-16 text-center text-sm text-gray-400 dark:border-border-dark dark:bg-panel-dark/50">
            Say hello to Prim to start this conversation.
          </div>
        ) : (
          messages.map((message) => <MessageBubble key={message.id} message={message} />)
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
