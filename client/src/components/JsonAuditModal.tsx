import { X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { PortfolioDocument } from '../types/portfolio';

interface JsonAuditModalProps {
  open: boolean;
  portfolio: PortfolioDocument;
  onClose: () => void;
}

export function JsonAuditModal({
  open,
  portfolio,
  onClose,
}: JsonAuditModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="json-modal-title"
      className="m-auto w-[min(92vw,760px)] rounded-3xl border border-stone-200 bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-950/60 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
    >
      <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4 dark:border-slate-800">
        <div>
          <h2 id="json-modal-title" className="text-base font-bold">
            Structured Profile Data &amp; Section Audit
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Extracted directly from PDF without inventing omitted sections
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close JSON modal"
          className="cursor-pointer rounded-lg p-1.5 text-slate-500 hover:bg-stone-100 dark:text-slate-400 dark:hover:bg-slate-800"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="space-y-4 p-6">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 dark:border-emerald-900/60 dark:bg-emerald-950/30">
            <p className="mb-1.5 text-xs font-bold text-emerald-800 dark:text-emerald-300">
              Rendered Sections ({portfolio.diagnostics.sectionsPresent.length})
            </p>
            <div className="flex flex-wrap gap-1.5">
              {portfolio.diagnostics.sectionsPresent.map((s) => (
                <span
                  key={s}
                  className="rounded-md bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 dark:border-slate-800 dark:bg-slate-950/40">
            <p className="mb-1.5 text-xs font-bold text-slate-700 dark:text-slate-300">
              Gracefully Omitted ({portfolio.diagnostics.sectionsOmitted.length})
            </p>
            <div className="flex flex-wrap gap-1.5">
              {portfolio.diagnostics.sectionsOmitted.length === 0 ? (
                <span className="text-xs text-slate-500">None — all sections present</span>
              ) : (
                portfolio.diagnostics.sectionsOmitted.map((s) => (
                  <span
                    key={s}
                    className="rounded-md bg-white px-2 py-0.5 font-mono text-[11px] text-slate-600 dark:bg-slate-900 dark:text-slate-400"
                  >
                    {s}
                  </span>
                ))
              )}
            </div>
          </div>
        </div>

        <pre className="max-h-[52vh] overflow-auto rounded-2xl bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100">
          {JSON.stringify(portfolio, null, 2)}
        </pre>
      </div>
    </dialog>
  );
}
