import { AlertCircle, RefreshCw, X } from 'lucide-react';

interface AlertNoticeProps {
  title?: string;
  message: string;
  code?: string;
  onDismiss: () => void;
}

export function AlertNotice({
  title = 'Unable to process PDF resume',
  message,
  code,
  onDismiss,
}: AlertNoticeProps) {
  return (
    <div
      role="alert"
      className="mx-auto mb-6 flex max-w-4xl items-start justify-between gap-4 rounded-2xl border border-red-200 bg-red-50/90 p-4 text-red-950 shadow-sm dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-100"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600 dark:text-red-400" />
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-bold">{title}</h2>
            {code && (
              <span className="rounded bg-red-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-red-700 dark:bg-red-900/70 dark:text-red-200">
                {code}
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-red-800 dark:text-red-200/90">{message}</p>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={onDismiss}
          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1 text-xs font-semibold text-red-700 hover:bg-red-100 dark:border-red-800 dark:bg-red-950 dark:text-red-200 dark:hover:bg-red-900"
        >
          <RefreshCw className="h-3 w-3" />
          Try again
        </button>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss alert"
          className="cursor-pointer rounded-lg p-1 text-red-600 hover:bg-red-100 dark:text-red-300 dark:hover:bg-red-900"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
