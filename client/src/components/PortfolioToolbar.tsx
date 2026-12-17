import {
  Code2,
  Download,
  ExternalLink,
  Monitor,
  Smartphone,
  Upload,
} from 'lucide-react';
import type { PortfolioResultPayload } from '../types/portfolio';

interface PortfolioToolbarProps {
  result: PortfolioResultPayload;
  viewport: 'desktop' | 'mobile';
  onViewportChange: (mode: 'desktop' | 'mobile') => void;
  onOpenJson: () => void;
  onReset: () => void;
}

export function PortfolioToolbar({
  result,
  viewport,
  onViewportChange,
  onOpenJson,
  onReset,
}: PortfolioToolbarProps) {
  const { diagnostics } = result.portfolio;

  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-3.5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded-full bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
          Generated in {diagnostics.elapsedMs}ms
        </span>
        <span className="rounded-full bg-stone-100 px-2.5 py-1 font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
          {diagnostics.layout === 'two-column' ? 'Two-column PDF' : 'Single-column PDF'}
        </span>
        <span className="rounded-full bg-stone-100 px-2.5 py-1 font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
          {diagnostics.sectionsPresent.length}/7 sections active
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div
          className="inline-flex rounded-xl border border-stone-200 bg-stone-100 p-0.5 dark:border-slate-700 dark:bg-slate-800"
          role="group"
          aria-label="Preview viewport"
        >
          <button
            type="button"
            onClick={() => onViewportChange('desktop')}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
              viewport === 'desktop'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <Monitor className="h-3.5 w-3.5" />
            Desktop
          </button>
          <button
            type="button"
            onClick={() => onViewportChange('mobile')}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
              viewport === 'mobile'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <Smartphone className="h-3.5 w-3.5" />
            Mobile
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenJson}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-stone-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <Code2 className="h-3.5 w-3.5" />
          Inspect JSON
        </button>

        <a
          href={result.standalonePath}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-stone-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          Open Static Site
        </a>

        <a
          href={result.downloadPath}
          download
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-700"
        >
          <Download className="h-3.5 w-3.5" />
          Download HTML
        </a>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-stone-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <Upload className="h-3.5 w-3.5" />
          Another PDF
        </button>
      </div>
    </div>
  );
}
