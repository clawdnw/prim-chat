'use client';

import { Message } from '@/lib/types';
import { cn, formatTimestamp } from '@/lib/utils';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';

type MessageBubbleProps = {
  message: Message;
};

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === 'user';
  return (
    <div className={cn('flex w-full', isUser ? 'justify-end' : 'justify-start')}>
      <div
        className={cn(
          'max-w-[80%] space-y-2 rounded-3xl px-5 py-4 text-sm shadow-sm',
          isUser
            ? 'bg-accent text-white'
            : 'bg-white text-gray-900 dark:bg-panel-dark dark:text-gray-100'
        )}
      >
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          rehypePlugins={[rehypeHighlight]}
          className="markdown"
        >
          {message.content || (isUser ? '' : 'Thinking...')}
        </ReactMarkdown>
        <div className={cn('text-[11px] opacity-70', isUser ? 'text-white' : 'text-gray-500')}>
          {formatTimestamp(message.createdAt)}
        </div>
      </div>
    </div>
  );
}
