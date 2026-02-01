'use client';

import { cn } from '@/lib/utils';

type ThreadCreatorProps = {
  onCreate: () => void;
  className?: string;
};

export function ThreadCreator({ onCreate, className }: ThreadCreatorProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-3xl border border-dashed border-border-light bg-white/60 px-8 py-12 text-center text-sm text-gray-500 dark:border-border-dark dark:bg-panel-dark/50',
        className
      )}
    >
      <div className="text-base font-semibold text-gray-800 dark:text-gray-100">Start a new conversation</div>
      <p className="mt-2 max-w-xs text-xs text-gray-400">
        Prim will auto-title the thread from your first message. You can rename any time.
      </p>
      <button
        onClick={onCreate}
        className="mt-5 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-white shadow-sm"
      >
        Create thread
      </button>
    </div>
  );
}
