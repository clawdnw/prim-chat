'use client';

import { useEffect, useState } from 'react';
import { SearchResult } from '@/lib/types';
import { cn, formatTimestamp } from '@/lib/utils';

const highlightsToText = (snippet: string) => snippet.replace(/<mark>|<\/mark>/g, '');

type SearchModalProps = {
  open: boolean;
  results: SearchResult[];
  onClose: () => void;
  onQuery: (query: string) => void;
  onSelect: (conversationId: string) => void;
};

export function SearchModal({ open, results, onClose, onQuery, onSelect }: SearchModalProps) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (open) {
      setQuery('');
    }
  }, [open]);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    if (open) {
      window.addEventListener('keydown', handler);
    }
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  useEffect(() => {
    const timeout = setTimeout(() => onQuery(query), 200);
    return () => clearTimeout(timeout);
  }, [query, onQuery]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-6">
      <div className="w-full max-w-3xl rounded-3xl border border-border-light bg-white/95 p-6 shadow-card backdrop-blur dark:border-border-dark dark:bg-panel-dark/95">
        <div className="flex items-center justify-between">
          <div className="text-sm font-semibold">Search all conversations</div>
          <button
            onClick={onClose}
            className="rounded-full border border-border-light px-3 py-1 text-xs text-gray-500 transition hover:border-accent hover:text-accent dark:border-border-dark"
          >
            Esc
          </button>
        </div>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search for anything..."
          className="mt-4 w-full rounded-2xl border border-border-light bg-white px-4 py-3 text-sm outline-none focus:border-accent dark:border-border-dark dark:bg-surface-dark"
          autoFocus
        />
        <div className="mt-4 max-h-[60vh] space-y-3 overflow-y-auto">
          {query && results.length === 0 && (
            <div className="rounded-2xl border border-dashed border-border-light px-4 py-10 text-center text-sm text-gray-400 dark:border-border-dark">
              No matches yet. Try another phrase.
            </div>
          )}
          {results.map((result) => (
            <button
              key={result.id}
              onClick={() => onSelect(result.conversationId)}
              className={cn(
                'w-full rounded-2xl border border-border-light px-4 py-3 text-left transition hover:border-accent hover:bg-surface-light dark:border-border-dark dark:hover:bg-surface-dark'
              )}
            >
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>{result.conversationTitle}</span>
                <span>{formatTimestamp(result.createdAt)}</span>
              </div>
              <div className="mt-2 text-sm text-gray-800 dark:text-gray-100">
                {highlightsToText(result.snippet)}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
