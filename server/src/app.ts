import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import { appConfig } from './config.js';
import { errorHandler, HttpError, notFoundHandler } from './middleware/errorHandler.js';
import { apiRouter } from './routes/api.js';
import { portfolioStore } from './services/portfolioStore.js';

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: appConfig.corsOrigin,
    })
  );
  app.use(express.json());

  app.use('/api', apiRouter);

  app.get('/portfolio/:id', (req, res) => {
    const record = portfolioStore.get(req.params.id);
    if (!record) {
      throw new HttpError(
        404,
        'PORTFOLIO_NOT_FOUND',
        'This generated portfolio has expired or does not exist.'
      );
    }
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:;"
    );
    res.send(record.staticHtml);
  });

  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const clientDistDir = path.resolve(__dirname, '../../client/dist');
  if (fs.existsSync(clientDistDir)) {
    app.use(express.static(clientDistDir));
    app.get(/^(?!\/api\/|\/portfolio\/).*/, (_req, res) => {
      res.sendFile(path.join(clientDistDir, 'index.html'));
    });
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
