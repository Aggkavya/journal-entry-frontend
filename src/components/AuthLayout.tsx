import type { ReactNode } from 'react';
import ThemeToggle from './ThemeToggle';

export default function AuthLayout({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-paper dark:bg-night flex">
      {/* Left: form */}
      <div className="flex w-full flex-col justify-center px-6 py-12 sm:px-12 lg:w-1/2 lg:px-20">
        <div className="mx-auto w-full max-w-sm">
          <div className="mb-10 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <svg width="24" height="24" viewBox="0 0 32 32" className="text-moss-600 dark:text-moss-400">
                <rect width="32" height="32" rx="7" fill="currentColor" opacity="0.12" />
                <path d="M9 8h10a3 3 0 0 1 3 3v13H12a3 3 0 0 1-3-3V8Z" fill="none" stroke="currentColor" strokeWidth="1.4" />
                <line x1="12" y1="13" x2="19" y2="13" stroke="currentColor" strokeWidth="1" opacity="0.6" />
                <line x1="12" y1="16.5" x2="19" y2="16.5" stroke="currentColor" strokeWidth="1" opacity="0.6" />
              </svg>
              <span className="font-display text-lg tracking-tight text-ink dark:text-mist">Daybook</span>
            </div>
            <ThemeToggle />
          </div>

          <h1 className="font-display text-3xl text-ink dark:text-mist">{title}</h1>
          <p className="mt-2 text-sm text-ink-soft dark:text-mist-soft">{subtitle}</p>

          <div className="mt-8">{children}</div>
          <div className="mt-6 text-sm text-ink-soft dark:text-mist-soft">{footer}</div>
        </div>
      </div>

      {/* Right: editorial panel */}
      <div className="relative hidden lg:block lg:w-1/2 bg-night overflow-hidden">
        <div className="ruled-line absolute inset-0 opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-t from-night via-night/70 to-night/20" />
        <div className="relative flex h-full flex-col justify-end p-14">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-moss-400">Entry No. 001</p>
          <p className="mt-4 max-w-md font-display text-3xl leading-snug text-mist">
            "A page a day keeps the noise away — write down what mattered, before it fades."
          </p>
          <p className="mt-6 text-sm text-mist-soft">One line or a thousand words. Daybook keeps every one of them, dated and yours.</p>
        </div>
      </div>
    </div>
  );
}
