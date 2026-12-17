import { ArrowRight, Download, FileText, ShieldCheck, UploadCloud } from 'lucide-react';
import { useRef, useState, type DragEvent } from 'react';
import type { DemoResumeMeta } from '../types/portfolio';

interface ResumeDropzoneProps {
  maxFileMb: number;
  demos: DemoResumeMeta[];
  onUploadFile: (file: File) => void;
  onSelectDemo: (slug: string, name: string) => void;
}

export function ResumeDropzone({
  maxFileMb,
  demos,
  onUploadFile,
  onSelectDemo,
}: ResumeDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleFiles = (files: FileList | null) => {
    const file = files?.[0];
    if (file) onUploadFile(file);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    handleFiles(event.dataTransfer.files);
  };

  return (
    <div className="space-y-10">
      <section className="grid items-center gap-8 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 dark:border-blue-900/70 dark:bg-blue-950/60 dark:text-blue-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            Zero Manual Data Entry · Static HTML5 Export
          </span>

          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
            Turn your PDF resume into a live{' '}
            <span className="text-blue-600 dark:text-blue-400">
              portfolio website
            </span>
            .
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
            Upload a single-column or multi-column PDF resume. FolioCraft automatically
            extracts your profile, clickable project links, skills, experience, and
            education—without inventing missing sections or requiring manual forms.
          </p>

          <div className="grid grid-cols-2 gap-3 pt-1 sm:grid-cols-3">
            {[
              ['PDF Parsing', 'Extracts text + links'],
              ['Zero Hallucination', 'Omits missing sections'],
              ['Static Export', 'Ready to host HTML'],
            ].map(([title, sub]) => (
              <div
                key={title}
                className="rounded-xl border border-stone-200 bg-white/90 p-3 dark:border-slate-800 dark:bg-slate-900/80"
              >
                <p className="text-xs font-bold text-slate-900 dark:text-white">
                  {title}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  {sub}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                inputRef.current?.click();
              }
            }}
            role="button"
            tabIndex={0}
            aria-label="Upload PDF resume dropzone"
            className={`group flex cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed p-8 text-center transition sm:p-12 ${
              dragging
                ? 'border-blue-600 bg-blue-50/80 dark:border-blue-400 dark:bg-blue-950/40'
                : 'border-stone-300 bg-white hover:border-blue-500 hover:bg-stone-50/80 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-blue-500'
            }`}
          >
            <input
              ref={inputRef}
              type="file"
              accept=".pdf,application/pdf"
              className="hidden"
              onChange={(e) => {
                handleFiles(e.target.files);
                e.target.value = '';
              }}
            />

            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-sm transition group-hover:scale-105">
              <UploadCloud className="h-7 w-7" />
            </div>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Drop your PDF resume here
            </h2>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
              or{' '}
              <span className="font-semibold text-blue-600 underline-offset-2 group-hover:underline dark:text-blue-400">
                browse from your device
              </span>
            </p>

            <div className="mt-5 flex flex-wrap justify-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="rounded-full bg-stone-100 px-3 py-1 dark:bg-slate-800">
                Format: .PDF only
              </span>
              <span className="rounded-full bg-stone-100 px-3 py-1 dark:bg-slate-800">
                Max size: {maxFileMb} MB
              </span>
              <span className="rounded-full bg-stone-100 px-3 py-1 dark:bg-slate-800">
                1- &amp; 2-column supported
              </span>
            </div>
          </div>
        </div>
      </section>

      {demos.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Try with Synthetic Demo Resumes
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Generated on the fly as real PDFs—test single-column, two-column, or
                minimal resumes with missing sections.
              </p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {demos.map((demo) => (
              <article
                key={demo.slug}
                className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-5 shadow-xs transition hover:border-blue-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-700"
              >
                <div>
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      <FileText className="h-3 w-3 text-blue-600 dark:text-blue-400" />
                      {demo.layoutBadge}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {demo.name}
                  </h3>
                  <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                    {demo.headline}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    {demo.description}
                  </p>
                </div>

                <div className="mt-5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectDemo(demo.slug, `${demo.slug}-resume.pdf`)}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500"
                  >
                    Generate Portfolio
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <a
                    href={`/api/demos/${encodeURIComponent(demo.slug)}/pdf`}
                    download={`${demo.slug}-resume.pdf`}
                    title="Download synthetic PDF resume"
                    className="inline-flex items-center justify-center rounded-xl border border-stone-200 bg-stone-50 p-2 text-slate-700 transition hover:bg-stone-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    <Download className="h-4 w-4" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
