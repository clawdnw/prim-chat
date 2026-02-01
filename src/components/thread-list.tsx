'use client';

import { useMemo, useState } from 'react';
import { Conversation } from '@/lib/types';
import { cn, formatTimestamp } from '@/lib/utils';
import { motion } from 'framer-motion';

const listItemMotion = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.2 }
};

type ThreadListProps = {
  conversations: Conversation[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onCreate: () => void;
  onArchive: (id: string) => void;
  onRename: (id: string, title: string) => void;
  onSearchOpen: () => void;
  notificationsEnabled: boolean;
  onToggleNotifications: (enabled: boolean) => void;
};

export function ThreadList({
  conversations,
  activeId,
  onSelect,
  onCreate,
  onArchive,
  onRename,
  onSearchOpen,
  notificationsEnabled,
  onToggleNotifications
}: ThreadListProps) {
  const [filter, setFilter] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const filtered = useMemo(() => {
    const term = filter.trim().toLowerCase();
    if (!term) return conversations;
    return conversations.filter((item) => item.title.toLowerCase().includes(term));
  }, [conversations, filter]);

  const active = filtered.filter((item) => !item.archivedAt);
  const archived = filtered.filter((item) => item.archivedAt);

  return (
    <aside className="flex h-full w-full flex-col gap-4 border-r border-border-light bg-panel-light p-5 text-sm dark:border-border-dark dark:bg-panel-dark">
      <div className="flex items-center justify-between">
        <div className="text-lg font-semibold">Prim Chat</div>
        <button
          onClick={onCreate}
          className="rounded-full bg-accent px-3 py-1.5 text-xs font-semibold text-white shadow-md transition hover:opacity-90"
        >
          + New
        </button>
      </div>

      <div className="flex items-center gap-2">
        <input
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          placeholder="Search threads"
          className="w-full rounded-xl border border-border-light bg-white px-3 py-2 text-xs text-gray-600 shadow-sm outline-none transition focus:border-accent dark:border-border-dark dark:bg-surface-dark dark:text-gray-200"
        />
        <button
          onClick={onSearchOpen}
          className="rounded-xl border border-border-light px-3 py-2 text-xs font-medium text-gray-600 transition hover:border-accent hover:text-accent dark:border-border-dark dark:text-gray-300"
        >
          ⌘F
        </button>
      </div>

      <div className="rounded-2xl border border-border-light bg-surface-light p-3 shadow-panel dark:border-border-dark dark:bg-surface-dark">
        <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-gray-500">
          <span>Notifications</span>
          <button
            onClick={() => onToggleNotifications(!notificationsEnabled)}
            className={cn(
              'flex h-5 w-10 items-center rounded-full px-1 transition',
              notificationsEnabled ? 'bg-accent' : 'bg-gray-300 dark:bg-gray-600'
            )}
            aria-label="Toggle notifications"
          >
            <span
              className={cn(
                'h-3 w-3 rounded-full bg-white shadow-sm transition',
                notificationsEnabled ? 'translate-x-5' : 'translate-x-0'
              )}
            />
          </button>
        </div>
        <p className="mt-2 text-xs text-gray-500">
          Enable desktop alerts when Prim replies.
        </p>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto scrollbar-hidden">
        <Section
          title="Active"
          items={active}
          activeId={activeId}
          editingId={editingId}
          onSelect={onSelect}
          onArchive={onArchive}
          onRename={(id, title) => {
            setEditingId(null);
            onRename(id, title);
          }}
          onEdit={(id) => setEditingId(id)}
        />
        <Section
          title="Archived"
          items={archived}
          activeId={activeId}
          editingId={editingId}
          onSelect={onSelect}
          onArchive={onArchive}
          onRename={(id, title) => {
            setEditingId(null);
            onRename(id, title);
          }}
          onEdit={(id) => setEditingId(id)}
          archived
        />
      </div>
    </aside>
  );
}

type SectionProps = {
  title: string;
  items: Conversation[];
  activeId: string | null;
  archived?: boolean;
  editingId: string | null;
  onSelect: (id: string) => void;
  onArchive: (id: string) => void;
  onRename: (id: string, title: string) => void;
  onEdit: (id: string) => void;
};

function Section({
  title,
  items,
  activeId,
  archived,
  editingId,
  onSelect,
  onArchive,
  onRename,
  onEdit
}: SectionProps) {
  return (
    <div className="space-y-3">
      <div className="text-[11px] uppercase tracking-[0.18em] text-gray-500">{title}</div>
      <div className="space-y-2">
        {items.length === 0 && (
          <div className="rounded-2xl border border-dashed border-border-light px-4 py-6 text-center text-xs text-gray-400 dark:border-border-dark">
            No {title.toLowerCase()} threads yet.
          </div>
        )}
        {items.map((item) => (
          <motion.div key={item.id} {...listItemMotion}>
            <div
              className={cn(
                'group rounded-2xl border px-3 py-3 transition',
                activeId === item.id
                  ? 'border-accent bg-white shadow-card dark:bg-panel-dark'
                  : 'border-transparent hover:border-border-light hover:bg-white/70 dark:hover:border-border-dark dark:hover:bg-panel-dark/80'
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <button
                  onClick={() => onSelect(item.id)}
                  className="flex-1 text-left"
                >
                  {editingId === item.id ? (
                    <input
                      defaultValue={item.title}
                      onBlur={(event) => onRename(item.id, event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter') {
                          event.currentTarget.blur();
                        }
                      }}
                      autoFocus
                      className="w-full rounded-md border border-border-light bg-white px-2 py-1 text-sm font-semibold outline-none dark:border-border-dark dark:bg-surface-dark"
                    />
                  ) : (
                    <div className="space-y-1">
                      <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                        {item.title}
                      </div>
                      <div className="text-[11px] text-gray-500">
                        {item.lastMessagePreview ?? 'No messages yet'}
                      </div>
                    </div>
                  )}
                </button>
                <div className="flex flex-col items-end gap-2 text-[10px] text-gray-400">
                  <span>{formatTimestamp(item.updatedAt)}</span>
                  <div className="flex gap-2 opacity-0 transition group-hover:opacity-100">
                    <button
                      onClick={() => onEdit(item.id)}
                      className="rounded-full border border-border-light px-2 py-0.5 text-[10px] text-gray-500 hover:border-accent hover:text-accent dark:border-border-dark"
                    >
                      Rename
                    </button>
                    {!archived && (
                      <button
                        onClick={() => onArchive(item.id)}
                        className="rounded-full border border-border-light px-2 py-0.5 text-[10px] text-gray-500 hover:border-accent hover:text-accent dark:border-border-dark"
                      >
                        Archive
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
