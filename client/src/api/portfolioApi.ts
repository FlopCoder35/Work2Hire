import type {
  DemoResumeMeta,
  HealthInfo,
  PortfolioResultPayload,
} from '../types/portfolio';

export class ApiClientError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(code: string, message: string, status: number) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

async function parseJsonOrThrow<T>(response: Response): Promise<T> {
  const body = (await response.json().catch(() => null)) as
    | { error?: { code?: string; message?: string } }
    | T
    | null;

  if (!response.ok) {
    const errObj =
      body && typeof body === 'object' && 'error' in body ? body.error : undefined;
    throw new ApiClientError(
      errObj?.code || 'REQUEST_FAILED',
      errObj?.message || `Server returned status ${response.status}.`,
      response.status
    );
  }

  return body as T;
}

export async function fetchHealth(): Promise<HealthInfo> {
  const res = await fetch('/api/health');
  return parseJsonOrThrow<HealthInfo>(res);
}

export async function fetchDemos(): Promise<DemoResumeMeta[]> {
  const res = await fetch('/api/demos');
  const data = await parseJsonOrThrow<{ demos: DemoResumeMeta[] }>(res);
  return data.demos;
}

export async function convertResumePdf(
  file: File
): Promise<PortfolioResultPayload> {
  const formData = new FormData();
  formData.append('resume', file);

  const res = await fetch('/api/convert', {
    method: 'POST',
    body: formData,
  });
  return parseJsonOrThrow<PortfolioResultPayload>(res);
}

export async function generateFromDemo(
  slug: string
): Promise<PortfolioResultPayload> {
  const res = await fetch(`/api/demos/${encodeURIComponent(slug)}/portfolio`, {
    method: 'POST',
  });
  return parseJsonOrThrow<PortfolioResultPayload>(res);
}
