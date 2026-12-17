import PDFDocument from 'pdfkit';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { generateDemoResumePdf } from '../src/services/demoResumes.js';

const app = createApp();

function buildCustomPdf(draw: (doc: PDFKit.PDFDocument) => void): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 48 });
    const chunks: Buffer[] = [];
    doc.on('data', (c: Buffer) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
    draw(doc);
    doc.end();
  });
}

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
    expect(genRes.body.portfolio.contact.location).toBe('Bengaluru, India');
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

  it('detects two-column layout and preserves summary, wrapped skills, and education on Kavya Iyer demo', async () => {
    const res = await request(app).post('/api/demos/kavya-iyer/portfolio');
    expect(res.status).toBe(201);
    expect(res.body.portfolio.fullName).toBe('Kavya Iyer');
    expect(res.body.portfolio.diagnostics.layout).toBe('two-column');
    expect(res.body.portfolio.aboutMe).toContain('Backend-focused engineer');
    expect(res.body.portfolio.diagnostics.sectionsOmitted).toEqual([]);
    expect(res.body.portfolio.skills[0].skills).toContain('SQL');
    expect(res.body.portfolio.education).toHaveLength(1);
    expect(res.body.portfolio.education[0].school).toBe('COEP Technological University');
    expect(res.body.portfolio.education[0].degree).toBe('B.Tech Information Technology');
    expect(res.body.portfolio.education[0].period).toBe('2021 - 2025');
    expect(res.body.portfolio.projects[1].bullets[0]).toContain('WebSocket fan-out');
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

  it('accepts a multi-page uploaded PDF via multipart/form-data', async () => {
    const multiPagePdf = await buildCustomPdf((doc) => {
      doc.font('Helvetica-Bold').fontSize(18).text('Meera Nair');
      doc.font('Helvetica').fontSize(11).text('Software Engineer');
      doc.text('meera.nair@example.com | Hyderabad, India');
      doc.moveDown().font('Helvetica-Bold').text('TECHNICAL SKILLS');
      doc.font('Helvetica').text('Python, FastAPI, React, PostgreSQL');

      doc.addPage();
      doc.font('Helvetica-Bold').text('PROJECTS');
      doc.font('Helvetica-Bold').text('LogStream | Python, Kafka');
      doc.font('Helvetica').text('• Real-time audit stream processor.');
      doc.moveDown().font('Helvetica-Bold').text('EDUCATION');
      doc.font('Helvetica').text('IIIT Hyderabad | B.Tech CSE | 2021 - 2025');
    });

    const uploadRes = await request(app)
      .post('/api/convert')
      .attach('resume', multiPagePdf, {
        filename: 'meera-multipage.pdf',
        contentType: 'application/pdf',
      });

    expect(uploadRes.status).toBe(201);
    expect(uploadRes.body.portfolio.fullName).toBe('Meera Nair');
    expect(uploadRes.body.portfolio.diagnostics.pages).toBe(2);
    expect(uploadRes.body.portfolio.projects[0].title).toBe('LogStream');
    expect(uploadRes.body.portfolio.education[0].school).toBe('IIIT Hyderabad');
  });

  it('rejects scanned image-only PDFs and corrupted PDFs with 422 errors', async () => {
    const scannedPdf = await buildCustomPdf((doc) => {
      doc.rect(50, 50, 400, 500).stroke('#cccccc');
    });

    const scannedRes = await request(app)
      .post('/api/convert')
      .attach('resume', scannedPdf, {
        filename: 'scanned-resume.pdf',
        contentType: 'application/pdf',
      });
    expect(scannedRes.status).toBe(422);
    expect(scannedRes.body.error.code).toBe('SCANNED_OR_EMPTY_PDF');

    const corruptRes = await request(app)
      .post('/api/convert')
      .attach('resume', Buffer.from('%PDF-1.7\n%%corrupted-binary-stream'), {
        filename: 'corrupted.pdf',
        contentType: 'application/pdf',
      });
    expect(corruptRes.status).toBe(422);
    expect(corruptRes.body.error.code).toBe('CORRUPTED_PDF');
  });

  it('accepts a real generated demo PDF upload via multipart/form-data', async () => {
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
