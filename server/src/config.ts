import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export type AiProvider = 'none' | 'gemini' | 'openai';

function normalizeProvider(raw: string | undefined): AiProvider {
  const value = (raw ?? 'none').trim().toLowerCase();
  if (value === 'gemini' || value === 'openai') return value;
  return 'none';
}

const maxFileMb = Math.max(1, Number(process.env.MAX_FILE_MB || 8));

export const appConfig = {
  port: Number(process.env.PORT || 4000),
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  maxFileMb,
  maxFileBytes: maxFileMb * 1024 * 1024,
  aiProvider: normalizeProvider(process.env.AI_PROVIDER),
  geminiApiKey: (process.env.GEMINI_API_KEY || '').trim(),
  geminiModel: (process.env.GEMINI_MODEL || 'gemini-2.5-flash').trim(),
  openaiApiKey: (process.env.OPENAI_API_KEY || '').trim(),
  openaiModel: (process.env.OPENAI_MODEL || 'gpt-4o-mini').trim(),
  nodeEnv: process.env.NODE_ENV || 'development',
};

export function isAiConfigured(): boolean {
  if (appConfig.aiProvider === 'gemini') return appConfig.geminiApiKey.length > 0;
  if (appConfig.aiProvider === 'openai') return appConfig.openaiApiKey.length > 0;
  return false;
}
