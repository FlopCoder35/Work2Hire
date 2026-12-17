import { CheckCircle2, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';

const STAGES = [
  {
    label: 'Validating PDF file',
    detail: 'Checking %PDF- signature and size limits',
  },
  {
    label: 'Extracting text & hyperlinks',
    detail: 'Reading coordinate runs and clickable annotations',
  },
  {
    label: 'Structuring portfolio sections',
    detail: 'Detecting layout columns and organizing resume data',
  },
  {
    label: 'Compiling static portfolio',
    detail: 'Generating responsive preview and downloadable HTML5',
  },
];

interface PipelineStatusProps {
  fileName: string;
}

export function PipelineStatus({ fileName }: PipelineStatusProps) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setStep(1), 220),
      setTimeout(() => setStep(2), 550),
      setTimeout(() => setStep(3), 900),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <section
      aria-live="polite"
      className="mx-auto my-10 max-w-2xl rounded-3xl border border-stone-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Building your portfolio website...
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Processing <span className="font-medium text-slate-700 dark:text-slate-200">{fileName}</span> with zero manual input
          </p>
        </div>
      </div>

      <ol className="space-y-3">
        {STAGES.map((item, idx) => {
          const complete = idx < step;
          const active = idx === step;

          return (
            <li
              key={item.label}
              className={`flex items-start gap-3 rounded-xl border p-3.5 transition ${
                active
                  ? 'border-blue-200 bg-blue-50/70 dark:border-blue-800 dark:bg-blue-950/30'
                  : complete
                  ? 'border-emerald-200 bg-emerald-50/50 dark:border-emerald-900/50 dark:bg-emerald-950/20'
                  : 'border-stone-200/80 bg-stone-50/60 opacity-60 dark:border-slate-800 dark:bg-slate-950/40'
              }`}
            >
              <div className="mt-0.5 shrink-0">
                {complete ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                ) : active ? (
                  <Loader2 className="h-5 w-5 animate-spin text-blue-600 dark:text-blue-400" />
                ) : (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full border border-stone-300 text-[11px] font-bold text-slate-500 dark:border-slate-700">
                    {idx + 1}
                  </span>
                )}
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {item.label}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {item.detail}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
