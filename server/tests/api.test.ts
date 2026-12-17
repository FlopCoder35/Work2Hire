import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { generateDemoResumePdf } from '../src/services/demoResumes.js';

const app = createApp();

describe('FolioCraft REST API integration', () => {
  it('returns service health and available demos', async () => {
    const healthRes = await request(app).get('/api/health');
    expect(healthRes.status).toBe(200);
    expect(healthRes.body.status).toBe('ok');

    const demosRes = await request(app).get('/api/demos');
    expect(demosRes.status).toBe(200);
    expect(demosRes.body.demos).toHaveLength(3);
  });

  it('converts full single-column demo PDF and serves downloadable static HTML', async () => {
    const genRes = await request(app).post('/api/demos/aarav-deshmukh/portfolio');
    expect(genRes.status).toBe(201);
    expect(genRes.body.portfolio.fullName).toBe('Aarav Deshmukh');
    expect(genRes.body.portfolio.diagnostics.layout).toBe('single-column');
    expect(genRes.body.portfolio.diagnostics.sectionsOmitted).toEqual([]);
    expect(genRes.body.portfolio.experience.length).toBeGreaterThanOrEqual(2);
    expect(genRes.body.portfolio.projects.length).toBeGreaterThanOrEqual(2);

    const staticRes = await request(app).get(genRes.body.standalonePath);
    expect(staticRes.status).toBe(200);
    expect(staticRes.text).toContain('<!DOCTYPE html>');
    expect(staticRes.text).toContain('Aarav Deshmukh');

    const dlRes = await request(app).get(genRes.body.downloadPath);
    expect(dlRes.status).toBe(200);
    expect(dlRes.headers['content-disposition']).toContain('aarav-deshmukh-portfolio.html');
  });

  it('detects two-column layout accurately on Kavya Iyer demo', async () => {
    const res = await request(app).post('/api/demos/kavya-iyer/portfolio');
    expect(res.status).toBe(201);
    expect(res.body.portfolio.fullName).toBe('Kavya Iyer');
    expect(res.body.portfolio.diagnostics.layout).toBe('two-column');
    expect(res.body.portfolio.skills.length).toBeGreaterThan(0);
    expect(res.body.portfolio.projects.length).toBeGreaterThan(0);
  });

  it('gracefully omits missing sections on minimal resume', async () => {
    const res = await request(app).post('/api/demos/devansh-kapoor/portfolio');
    expect(res.status).toBe(201);
    expect(res.body.portfolio.diagnostics.sectionsOmitted).toEqual(
      expect.arrayContaining(['about', 'experience', 'certifications'])
    );

    const htmlRes = await request(app).get(res.body.standalonePath);
    expect(htmlRes.status).toBe(200);
    expect(htmlRes.text).not.toContain('id="experience"');
    expect(htmlRes.text).not.toContain('id="certifications"');
  });

  it('accepts a real uploaded PDF via multipart/form-data', async () => {
    const pdfBuffer = await generateDemoResumePdf('aarav-deshmukh');
    expect(pdfBuffer).not.toBeNull();

    const uploadRes = await request(app)
      .post('/api/convert')
      .attach('resume', pdfBuffer!, {
        filename: 'candidate.pdf',
        contentType: 'application/pdf',
      });

    expect(uploadRes.status).toBe(201);
    expect(uploadRes.body.portfolio.fullName).toBe('Aarav Deshmukh');
  });

  it('rejects missing, non-PDF, empty, and fake-PDF uploads cleanly', async () => {
    const missingRes = await request(app).post('/api/convert');
    expect(missingRes.status).toBe(400);
    expect(missingRes.body.error.code).toBe('MISSING_FILE');

    const txtRes = await request(app)
      .post('/api/convert')
      .attach('resume', Buffer.from('hello world'), {
        filename: 'notes.txt',
        contentType: 'text/plain',
      });
    expect(txtRes.status).toBe(400);
    expect(txtRes.body.error.code).toBe('INVALID_EXTENSION');

    const fakePdfRes = await request(app)
      .post('/api/convert')
      .attach('resume', Buffer.from('not really a pdf document'), {
        filename: 'fake.pdf',
        contentType: 'application/pdf',
      });
    expect(fakePdfRes.status).toBe(400);
    expect(fakePdfRes.body.error.code).toBe('INVALID_PDF_SIGNATURE');

    const emptyPdfRes = await request(app)
      .post('/api/convert')
      .attach('resume', Buffer.alloc(0), {
        filename: 'empty.pdf',
        contentType: 'application/pdf',
      });
    expect(emptyPdfRes.status).toBe(400);
    expect(emptyPdfRes.body.error.code).toBe('EMPTY_FILE');
  });
});
