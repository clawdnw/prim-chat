'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

type MessageInputProps = {
  onSend: (message: string, attachments?: string[]) => void;
  disabled?: boolean;
};

export function MessageInput({ onSend, disabled }: MessageInputProps) {
  const [value, setValue] = useState('');
  const [attachments, setAttachments] = useState<string[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = 'auto';
    textarea.style.height = `${textarea.scrollHeight}px`;
  }, [value]);

  const handleSend = () => {
    if (!value.trim()) return;
    onSend(value.trim(), attachments);
    setValue('');
    setAttachments([]);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  };

  const parseFiles = async (files: FileList | File[]) => {
    const next: string[] = [];
    for (const file of Array.from(files)) {
      if (file.type.startsWith('text/') || file.type === 'application/json') {
        const content = await file.text();
        const trimmed = content.length > 200000 ? `${content.slice(0, 200000)}…` : content;
        next.push(`${file.name} (text)\n${trimmed}`);
      } else {
        next.push(`${file.name} (${Math.round(file.size / 1024)}kb)`);
      }
    }
    setAttachments((prev) => [...prev, ...next]);
  };

  const handleDrop = async (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragActive(false);
    if (event.dataTransfer.files.length > 0) {
      await parseFiles(event.dataTransfer.files);
    }
  };

  return (
    <div
      onDragOver={(event) => {
        event.preventDefault();
        setDragActive(true);
      }}
      onDragLeave={() => setDragActive(false)}
      onDrop={handleDrop}
      className={cn(
        'relative rounded-3xl border border-border-light bg-white px-4 py-3 shadow-card transition dark:border-border-dark dark:bg-panel-dark',
        dragActive && 'border-accent ring-2 ring-accent/30'
      )}
    >
      {dragActive && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-3xl bg-accent/10 text-sm font-semibold text-accent">
          Drop files to share with Prim
        </div>
      )}
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Message Prim..."
        rows={1}
        className="w-full resize-none bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-400 dark:text-gray-100"
        disabled={disabled}
      />
      {attachments.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-gray-500">
          {attachments.map((attachment) => (
            <span key={attachment} className="rounded-full bg-surface-light px-3 py-1 dark:bg-surface-dark">
              {attachment.split('\n')[0]}
            </span>
          ))}
        </div>
      )}
      <div className="mt-3 flex items-center justify-between text-xs text-gray-400">
        <span>Shift + Enter for new line</span>
        <button
          onClick={handleSend}
          disabled={disabled || !value.trim()}
          className="rounded-full bg-accent px-4 py-1.5 text-xs font-semibold text-white shadow-sm transition disabled:opacity-40"
        >
          Send
        </button>
      </div>
    </div>
  );
}
