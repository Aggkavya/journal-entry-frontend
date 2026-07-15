import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';

export default function Navbar() {
  const { userName, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-ink/10 dark:border-mist/10 bg-paper/85 dark:bg-night/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-3.5">
        <div className="flex items-center gap-2">
          <svg width="22" height="22" viewBox="0 0 32 32" className="text-moss-600 dark:text-moss-400">
            <rect width="32" height="32" rx="7" fill="currentColor" opacity="0.12" />
            <path d="M9 8h10a3 3 0 0 1 3 3v13H12a3 3 0 0 1-3-3V8Z" fill="none" stroke="currentColor" strokeWidth="1.4" />
            <line x1="12" y1="13" x2="19" y2="13" stroke="currentColor" strokeWidth="1" opacity="0.6" />
            <line x1="12" y1="16.5" x2="19" y2="16.5" stroke="currentColor" strokeWidth="1" opacity="0.6" />
          </svg>
          <span className="font-display text-lg tracking-tight text-ink dark:text-mist">Daybook</span>
        </div>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <div className="relative">
            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-moss-600 text-sm font-medium text-white"
              aria-label="Account menu"
            >
              {userName?.[0]?.toUpperCase() ?? '?'}
            </button>
            {menuOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                <div className="absolute right-0 z-20 mt-2 w-48 animate-rise rounded-xl border border-ink/10 dark:border-mist/10 bg-paper dark:bg-night-raised shadow-soft dark:shadow-soft-dark overflow-hidden">
                  <div className="border-b border-ink/10 dark:border-mist/10 px-4 py-3">
                    <p className="text-xs text-ink-faint dark:text-mist-soft/70">Signed in as</p>
                    <p className="truncate text-sm font-medium text-ink dark:text-mist">{userName}</p>
                  </div>
                  <button
                    onClick={logout}
                    className="w-full px-4 py-2.5 text-left text-sm text-rust-500 hover:bg-rust-400/10 transition-colors"
                  >
                    Log out
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
