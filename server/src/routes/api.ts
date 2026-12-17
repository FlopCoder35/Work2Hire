import { Router } from 'express';
import { appConfig, isAiConfigured } from '../config.js';
import { HttpError } from '../middleware/errorHandler.js';
import { uploadSingleResume, validatePdfBuffer } from '../middleware/pdfUpload.js';
import { DEMO_RESUMES, generateDemoResumePdf } from '../services/demoResumes.js';
import { runResumeToPortfolioPipeline } from '../services/pipeline.js';
import { portfolioStore } from '../services/portfolioStore.js';
import { safeFileSlug } from '../types/portfolio.js';

export const apiRouter = Router();

apiRouter.get('/', (_req, res) => {
  res.json({
    service: 'FolioCraft API',
    endpoints: [
      'GET /api/health',
      'GET /api/demos',
      'GET /api/demos/:slug/pdf',
      'POST /api/demos/:slug/portfolio',
      'POST /api/convert',
      'GET /api/portfolios/:id',
      'GET /api/portfolios/:id/download',
      'GET /portfolio/:id',
    ],
  });
});

apiRouter.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    parserMode: isAiConfigured() ? `ai-${appConfig.aiProvider}` : 'deterministic',
    maxFileMb: appConfig.maxFileMb,
    storedCount: portfolioStore.count(),
  });
});

apiRouter.get('/demos', (_req, res) => {
  res.json({ demos: DEMO_RESUMES });
});

apiRouter.get('/demos/:slug/pdf', async (req, res) => {
  const buffer = await generateDemoResumePdf(req.params.slug);
  if (!buffer) {
    throw new HttpError(404, 'DEMO_NOT_FOUND', 'Requested demo resume was not found.');
  }
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="${req.params.slug}-resume.pdf"`
  );
  res.send(buffer);
});

apiRouter.post('/demos/:slug/portfolio', async (req, res) => {
  const buffer = await generateDemoResumePdf(req.params.slug);
  if (!buffer) {
    throw new HttpError(404, 'DEMO_NOT_FOUND', 'Requested demo resume was not found.');
  }
  const result = await runResumeToPortfolioPipeline(
    buffer,
    `${req.params.slug}-resume.pdf`
  );
  res.status(201).json(result);
});

apiRouter.post('/convert', uploadSingleResume, async (req, res) => {
  const file = validatePdfBuffer(req.file);
  const result = await runResumeToPortfolioPipeline(file.buffer, file.originalname);
  res.status(201).json(result);
});

apiRouter.get('/portfolios/:id', (req, res) => {
  const record = portfolioStore.get(req.params.id);
  if (!record) {
    throw new HttpError(
      404,
      'PORTFOLIO_NOT_FOUND',
      'This generated portfolio has expired or does not exist. Please upload the resume again.'
    );
  }
  res.json({
    id: record.id,
    portfolio: record.portfolio,
    standalonePath: `/portfolio/${record.id}`,
    downloadPath: `/api/portfolios/${record.id}/download`,
  });
});

apiRouter.get('/portfolios/:id/download', (req, res) => {
  const record = portfolioStore.get(req.params.id);
  if (!record) {
    throw new HttpError(
      404,
      'PORTFOLIO_NOT_FOUND',
      'This generated portfolio has expired or does not exist. Please upload the resume again.'
    );
  }
  const filename = safeFileSlug(record.portfolio.fullName);
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.send(record.staticHtml);
});
