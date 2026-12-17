import { describe, expect, it } from 'vitest';
import { orderDocumentLines } from '../src/services/columnOrder.js';
import { buildStaticPortfolioHtml } from '../src/services/htmlBuilder.js';
import { parseOrderedResume } from '../src/services/sectionParser.js';
import { cleanSafeUrl, detectSectionPresence } from '../src/types/portfolio.js';

describe('URL safety & section omission helpers', () => {
  it('blocks unsafe javascript/data protocols and normalizes bare domains', () => {
    expect(cleanSafeUrl('javascript:alert(1)')).toBeUndefined();
    expect(cleanSafeUrl('data:text/html,<script>alert(1)</script>')).toBeUndefined();
    expect(cleanSafeUrl('github.com/user/repo')).toBe('https://github.com/user/repo');
    expect(cleanSafeUrl('mailto:dev@example.com')).toBe('mailto:dev@example.com');
  });

  it('computes present and omitted sections without empty placeholders', () => {
    const result = detectSectionPresence({
      fullName: 'Minimal User',
      monogram: 'MU',
      contact: { email: 'min@example.com', links: [] },
      skills: [{ groupName: 'Core', skills: ['TypeScript'] }],
      experience: [],
      projects: [{ title: 'Demo App', stack: [], bullets: [] }],
      education: [{ school: 'NIT Jaipur', notes: [] }],
      certifications: [],
    });

    expect(result.sectionsPresent).toEqual(['skills', 'projects', 'education', 'contact']);
    expect(result.sectionsOmitted).toEqual(['about', 'experience', 'certifications']);
  });
});

describe('Deterministic parser & static HTML builder', () => {
  it('parses ordered resume lines and escapes dangerous HTML payloads', () => {
    const ordered = orderDocumentLines([
      {
        pageNumber: 1,
        width: 595,
        height: 842,
        links: [
          {
            url: 'https://github.com/test/xss-app',
            xMin: 40,
            xMax: 300,
            yMin: 200,
            yMax: 225,
          },
        ],
        runs: [
          { text: 'Riya <script>alert(1)</script> Sen', x: 40, y: 40, width: 200, fontSize: 20, isBold: true },
          { text: 'Full Stack Developer', x: 40, y: 66, width: 150, fontSize: 12, isBold: false },
          { text: 'riya.sen@example.com', x: 40, y: 84, width: 140, fontSize: 10, isBold: false },
          { text: 'TECHNICAL SKILLS', x: 40, y: 120, width: 130, fontSize: 11, isBold: true },
          { text: 'React, Node.js, TypeScript', x: 40, y: 140, width: 160, fontSize: 10, isBold: false },
          { text: 'PROJECTS', x: 40, y: 180, width: 90, fontSize: 11, isBold: true },
          { text: 'PulseBoard | React, Express', x: 40, y: 210, width: 200, fontSize: 10, isBold: true },
          { text: '• Built metrics API with sub-50ms latency.', x: 40, y: 230, width: 240, fontSize: 10, isBold: false },
        ],
      },
    ]);

    const portfolio = parseOrderedResume(ordered, 'riya-sen.pdf', 1, 12);
    expect(portfolio.fullName).toContain('Riya');
    expect(portfolio.diagnostics.sectionsOmitted).toContain('experience');
    expect(portfolio.diagnostics.sectionsOmitted).toContain('certifications');

    const html = buildStaticPortfolioHtml(portfolio);
    expect(html).not.toContain('<script>alert(1)</script>');
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(html).not.toContain('id="experience"');
    expect(html).toContain('https://github.com/test/xss-app');
  });
});
