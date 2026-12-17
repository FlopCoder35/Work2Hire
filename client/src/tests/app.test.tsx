import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { safeHref } from '../types/portfolio';

const mockDemos = [
  {
    slug: 'devansh-kapoor',
    name: 'Devansh Kapoor',
    headline: 'B.Tech Computer Science Undergraduate',
    description: 'Minimal resume omitting Experience and Certifications.',
    layoutBadge: 'Minimal · Missing Sections Demo',
  },
];

const mockPayload = {
  id: 'abc123',
  standalonePath: '/portfolio/abc123',
  downloadPath: '/api/portfolios/abc123/download',
  portfolio: {
    fullName: 'Devansh Kapoor',
    roleHeadline: 'B.Tech Computer Science Undergraduate',
    monogram: 'DK',
    contact: {
      email: 'devansh.kapoor@example.com',
      links: [{ label: 'GitHub', url: 'https://github.com/devansh-kapoor-cs', platform: 'github' }],
    },
    skills: [{ groupName: 'Technical Skills', skills: ['TypeScript', 'React'] }],
    experience: [],
    projects: [
      {
        title: 'CampusRide Share',
        stack: ['React', 'Express'],
        bullets: ['Built student carpool portal.'],
      },
    ],
    education: [{ school: 'NIT Jaipur', degree: 'B.Tech CSE', period: '2023 - 2027', notes: [] }],
    certifications: [],
    diagnostics: {
      engine: 'deterministic',
      fileName: 'devansh-kapoor-resume.pdf',
      pages: 1,
      layout: 'single-column',
      sectionsPresent: ['skills', 'projects', 'education', 'contact'],
      sectionsOmitted: ['about', 'experience', 'certifications'],
      elapsedMs: 24,
      linkCount: 1,
    },
  },
};

describe('FolioCraft UI & Safety Tests', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.endsWith('/api/health')) {
          return new Response(
            JSON.stringify({ status: 'ok', parserMode: 'deterministic', maxFileMb: 8, storedCount: 0 }),
            { status: 200 }
          );
        }
        if (url.endsWith('/api/demos')) {
          return new Response(JSON.stringify({ demos: mockDemos }), { status: 200 });
        }
        if (url.includes('/api/demos/devansh-kapoor/portfolio')) {
          return new Response(JSON.stringify(mockPayload), { status: 201 });
        }
        return new Response(JSON.stringify({}), { status: 404 });
      })
    );
  });

  it('rejects unsafe javascript URLs in safeHref', () => {
    expect(safeHref('javascript:alert(1)')).toBeUndefined();
    expect(safeHref('https://github.com/example')).toBe('https://github.com/example');
  });

  it('displays an alert when uploading a non-PDF file', async () => {
    render(<App />);
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    const badFile = new File(['hello'], 'resume.docx', {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });

    fireEvent.change(input, { target: { files: [badFile] } });

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('not a PDF document');
  });

  it('displays alerts when uploading empty or oversized PDF files', async () => {
    render(<App />);
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;

    const emptyPdf = new File([], 'empty.pdf', { type: 'application/pdf' });
    fireEvent.change(input, { target: { files: [emptyPdf] } });
    expect(await screen.findByRole('alert')).toHaveTextContent('empty (0 bytes)');

    fireEvent.click(screen.getByRole('button', { name: /Dismiss alert/i }));

    const hugePdf = new File(['x'], 'huge.pdf', { type: 'application/pdf' });
    Object.defineProperty(hugePdf, 'size', { value: 9 * 1024 * 1024 });
    fireEvent.change(input, { target: { files: [hugePdf] } });
    expect(await screen.findByRole('alert')).toHaveTextContent('exceeds the 8 MB limit');
  });

  it('generates a portfolio from a demo resume, switches viewport, and omits missing sections', async () => {
    render(<App />);

    const generateBtn = await screen.findByRole('button', { name: /Generate Portfolio/i });
    fireEvent.click(generateBtn);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Devansh Kapoor' })).toBeInTheDocument();
    });

    expect(screen.getByText('CampusRide Share')).toBeInTheDocument();
    expect(screen.queryByText(/Work Experience & Internships/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Certifications & Achievements/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^Mobile$/i }));
    expect(screen.getByText('CampusRide Share')).toBeInTheDocument();
  });
});
