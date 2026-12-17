import { useEffect, useState } from 'react';
import {
  ApiClientError,
  convertResumePdf,
  fetchDemos,
  fetchHealth,
  generateFromDemo,
} from './api/portfolioApi';
import { AlertNotice } from './components/AlertNotice';
import { JsonAuditModal } from './components/JsonAuditModal';
import { Navbar } from './components/Navbar';
import { PipelineStatus } from './components/PipelineStatus';
import { PortfolioSite } from './components/PortfolioSite';
import { PortfolioToolbar } from './components/PortfolioToolbar';
import { ResumeDropzone } from './components/ResumeDropzone';
import type { DemoResumeMeta, PortfolioResultPayload } from './types/portfolio';

type ViewPhase = 'upload' | 'processing' | 'ready';

export function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [phase, setPhase] = useState<ViewPhase>('upload');
  const [activeFileName, setActiveFileName] = useState('');
  const [maxFileMb, setMaxFileMb] = useState(8);
  const [parserMode, setParserMode] = useState('deterministic');
  const [demos, setDemos] = useState<DemoResumeMeta[]>([]);
  const [result, setResult] = useState<PortfolioResultPayload | null>(null);
  const [errorState, setErrorState] = useState<{
    code?: string;
    message: string;
  } | null>(null);
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [jsonModalOpen, setJsonModalOpen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    fetchHealth()
      .then((info) => {
        setMaxFileMb(info.maxFileMb);
        setParserMode(info.parserMode);
      })
      .catch(() => undefined);

    fetchDemos()
      .then(setDemos)
      .catch(() => undefined);
  }, []);

  const handleUploadFile = async (file: File) => {
    setErrorState(null);

    if (!file.name.toLowerCase().endsWith('.pdf')) {
      setErrorState({
        code: 'INVALID_FILE_TYPE',
        message: `"${file.name}" is not a PDF document. Please select a .pdf resume file.`,
      });
      return;
    }

    if (file.size === 0) {
      setErrorState({
        code: 'EMPTY_FILE',
        message: 'The selected PDF file is empty (0 bytes).',
      });
      return;
    }

    if (file.size > maxFileMb * 1024 * 1024) {
      setErrorState({
        code: 'FILE_TOO_LARGE',
        message: `File size exceeds the ${maxFileMb} MB limit. Please upload a smaller PDF.`,
      });
      return;
    }

    setActiveFileName(file.name);
    setPhase('processing');

    try {
      const payload = await convertResumePdf(file);
      setResult(payload);
      setViewport('desktop');
      setPhase('ready');
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to parse the uploaded PDF.';
      const code = err instanceof ApiClientError ? err.code : undefined;
      setErrorState({ code, message });
      setPhase('upload');
    }
  };

  const handleSelectDemo = async (slug: string, fileName: string) => {
    setErrorState(null);
    setActiveFileName(fileName);
    setPhase('processing');

    try {
      const payload = await generateFromDemo(slug);
      setResult(payload);
      setViewport('desktop');
      setPhase('ready');
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to generate demo portfolio.';
      const code = err instanceof ApiClientError ? err.code : undefined;
      setErrorState({ code, message });
      setPhase('upload');
    }
  };

  const resetToUpload = () => {
    setPhase('upload');
    setResult(null);
    setJsonModalOpen(false);
    setErrorState(null);
  };

  return (
    <div className="studio-grid-bg min-h-screen transition-colors">
      <Navbar
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((prev) => !prev)}
        parserMode={parserMode}
        onGoHome={resetToUpload}
        showHomeAction={phase === 'ready'}
      />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        {errorState && (
          <AlertNotice
            code={errorState.code}
            message={errorState.message}
            onDismiss={() => setErrorState(null)}
          />
        )}

        {phase === 'upload' && (
          <ResumeDropzone
            maxFileMb={maxFileMb}
            demos={demos}
            onUploadFile={handleUploadFile}
            onSelectDemo={handleSelectDemo}
          />
        )}

        {phase === 'processing' && <PipelineStatus fileName={activeFileName} />}

        {phase === 'ready' && result && (
          <>
            <PortfolioToolbar
              result={result}
              viewport={viewport}
              onViewportChange={setViewport}
              onOpenJson={() => setJsonModalOpen(true)}
              onReset={resetToUpload}
            />
            <PortfolioSite portfolio={result.portfolio} viewport={viewport} />
            <JsonAuditModal
              open={jsonModalOpen}
              portfolio={result.portfolio}
              onClose={() => setJsonModalOpen(false)}
            />
          </>
        )}
      </main>
    </div>
  );
}

export default App;
