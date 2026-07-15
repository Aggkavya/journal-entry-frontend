import { useEffect, useState, type FormEvent } from 'react';
import type { JournalEntry } from '../types';

interface EntryModalProps {
  open: boolean;
  mode: 'create' | 'edit';
  initialEntry?: JournalEntry | null;
  saving: boolean;
  onClose: () => void;
  onSave: (payload: { title: string; content: string }) => void;
}

export default function EntryModal({ open, mode, initialEntry, saving, onClose, onSave }: EntryModalProps) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setTitle(initialEntry?.title ?? '');
      setContent(initialEntry?.content ?? '');
      setError('');
    }
  }, [open, initialEntry]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Give your entry a title.');
      return;
    }
    onSave({ title: title.trim(), content: content.trim() });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 dark:bg-black/60 backdrop-blur-sm animate-fade-in px-4">
      <form
        onSubmit={handleSubmit}
        className="flex max-h-[85vh] w-full max-w-lg flex-col rounded-2xl bg-paper dark:bg-night-raised border border-ink/10 dark:border-mist/10 shadow-soft dark:shadow-soft-dark animate-rise overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-ink/10 dark:border-mist/10 px-6 py-4">
          <h3 className="font-display text-lg text-ink dark:text-mist">
            {mode === 'create' ? 'New entry' : 'Edit entry'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 items-center justify-center rounded-full text-ink-soft dark:text-mist-soft hover:bg-ink/5 dark:hover:bg-mist/10 transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          <div>
            <input
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title your day…"
              className="w-full bg-transparent font-display text-2xl text-ink dark:text-mist placeholder:text-ink-faint/50 dark:placeholder:text-mist-soft/40 focus:outline-none"
            />
            <div className="mt-1 h-px w-full bg-ink/10 dark:bg-mist/10" />
          </div>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What happened today?"
            rows={10}
            className="ruled-line w-full resize-none bg-transparent leading-[28px] text-ink dark:text-mist placeholder:text-ink-faint/50 dark:placeholder:text-mist-soft/40 focus:outline-none"
          />
          {error && <p className="text-sm text-rust-500">{error}</p>}
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-ink/10 dark:border-mist/10 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-sm font-medium text-ink-soft dark:text-mist-soft hover:bg-ink/5 dark:hover:bg-mist/5 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-moss-600 px-5 py-2 text-sm font-medium text-white hover:bg-moss-500 transition-colors disabled:opacity-60"
          >
            {saving ? 'Saving…' : mode === 'create' ? 'Save entry' : 'Save changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
