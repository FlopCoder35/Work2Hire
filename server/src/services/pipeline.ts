import { randomUUID } from 'node:crypto';
import type { PortfolioResultPayload } from '../types/portfolio.js';
import { refineWithOptionalAi } from './aiEnhancer.js';
import { orderDocumentLines } from './columnOrder.js';
import { buildStaticPortfolioHtml } from './htmlBuilder.js';
import { extractPdfContent } from './pdfReader.js';
import { portfolioStore } from './portfolioStore.js';
import { parseOrderedResume } from './sectionParser.js';

export async function runResumeToPortfolioPipeline(
  buffer: Buffer,
  fileName: string
): Promise<PortfolioResultPayload> {
  const startedAt = performance.now();

  const pdfData = await extractPdfContent(buffer);
  const ordered = orderDocumentLines(pdfData.pages);
  const elapsedBeforeAi = Math.round(performance.now() - startedAt);

  const deterministicDoc = parseOrderedResume(
    ordered,
    fileName,
    pdfData.pageCount,
    elapsedBeforeAi
  );

  const rawText = ordered.lines.map((line) => line.text).join('\n');
  const portfolio = await refineWithOptionalAi(rawText, deterministicDoc);
  portfolio.diagnostics.elapsedMs = Math.round(performance.now() - startedAt);

  const staticHtml = buildStaticPortfolioHtml(portfolio);
  const id = randomUUID().slice(0, 10);

  portfolioStore.save({
    id,
    createdAt: Date.now(),
    portfolio,
    staticHtml,
  });

  return {
    id,
    portfolio,
    standalonePath: `/portfolio/${id}`,
    downloadPath: `/api/portfolios/${id}/download`,
  };
}
