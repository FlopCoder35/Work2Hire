import { Moon, Sparkles, Sun } from 'lucide-react';

interface NavbarProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  parserMode: string;
  onGoHome: () => void;
  showHomeAction: boolean;
}

export function Navbar({
  darkMode,
  onToggleDarkMode,
  parserMode,
  onGoHome,
  showHomeAction,
}: NavbarProps) {
  const isAi = parserMode.startsWith('ai-');

  return (
    <header className="sticky top-0 z-30 border-b border-stone-200/90 bg-white/85 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/85">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={onGoHome}
          className="flex cursor-pointer items-center gap-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-lg"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-sm font-bold text-white dark:bg-blue-600">
            FC
          </span>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
                FolioCraft
              </span>
              <span className="hidden rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700 sm:inline-block dark:bg-blue-950/70 dark:text-blue-300">
                Resume &rarr; Portfolio
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Zero-manual-entry static portfolio generator
            </p>
          </div>
        </button>

        <div className="flex items-center gap-2.5">
          <span
            className="hidden items-center gap-1.5 rounded-full border border-stone-200 bg-stone-100 px-3 py-1 text-xs font-medium text-slate-700 md:inline-flex dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            title="Active resume parsing mode"
          >
            <Sparkles className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
            {isAi ? 'Hybrid AI Parser' : 'Local Smart Parser'}
          </span>

          {showHomeAction && (
            <button
              type="button"
              onClick={onGoHome}
              className="cursor-pointer rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-stone-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              New Upload
            </button>
          )}

          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-stone-200 bg-white text-slate-700 transition hover:bg-stone-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
