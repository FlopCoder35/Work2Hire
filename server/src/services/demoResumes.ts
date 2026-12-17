import PDFDocument from 'pdfkit';

export interface DemoResumeMeta {
  slug: string;
  name: string;
  headline: string;
  description: string;
  layoutBadge: string;
}

export const DEMO_RESUMES: readonly DemoResumeMeta[] = [
  {
    slug: 'aarav-deshmukh',
    name: 'Aarav Deshmukh',
    headline: 'Full Stack Software Engineer',
    description: 'Complete single-column resume covering all 8 portfolio sections with embedded project links.',
    layoutBadge: 'Single Column · All 8 Sections',
  },
  {
    slug: 'kavya-iyer',
    name: 'Kavya Iyer',
    headline: 'Backend & Cloud Infrastructure Engineer',
    description: 'Two-column sidebar resume demonstrating coordinate-aware gutter detection and column ordering.',
    layoutBadge: 'Two-Column Layout',
  },
  {
    slug: 'devansh-kapoor',
    name: 'Devansh Kapoor',
    headline: 'B.Tech Computer Science Undergraduate',
    description: 'Minimal fresher resume intentionally omitting Experience, About Me, and Certifications to showcase zero-hallucination omission.',
    layoutBadge: 'Minimal · Missing Sections Demo',
  },
] as const;

function renderPdfBuffer(build: (doc: PDFKit.PDFDocument) => void): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 46 });
    const chunks: Buffer[] = [];
    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
    build(doc);
    doc.end();
  });
}

function buildAaravPdf(): Promise<Buffer> {
  return renderPdfBuffer((doc) => {
    const heading = (title: string) => {
      doc.moveDown(0.75);
      doc.font('Helvetica-Bold').fontSize(11).fillColor('#1d4ed8').text(title.toUpperCase());
      doc.moveTo(46, doc.y + 2).lineTo(549, doc.y + 2).strokeColor('#cbd5e1').stroke();
      doc.moveDown(0.45);
      doc.fillColor('#0f172a').font('Helvetica').fontSize(9.5);
    };

    doc.font('Helvetica-Bold').fontSize(20).fillColor('#0f172a').text('Aarav Deshmukh');
    doc.font('Helvetica').fontSize(11.5).fillColor('#334155').text('Full Stack Software Engineer');
    doc.moveDown(0.25);
    doc.fontSize(9).fillColor('#475569').text(
      'aarav.deshmukh@example.com  |  +91 98765 43210  |  Bengaluru, India'
    );
    doc.text('github.com/aarav-deshmukh-dev  |  linkedin.com/in/aarav-deshmukh-dev', {
      link: 'https://github.com/aarav-deshmukh-dev',
    });

    heading('About Me');
    doc.text(
      'Full Stack Engineer experienced in building resilient React and Node.js web platforms, event-driven APIs, and automated developer workflows with strong attention to accessibility and clean architecture.'
    );

    heading('Technical Skills');
    doc.font('Helvetica-Bold').text('Frontend: ', { continued: true }).font('Helvetica').text('React, TypeScript, Next.js, Tailwind CSS, Vite');
    doc.font('Helvetica-Bold').text('Backend & Data: ', { continued: true }).font('Helvetica').text('Node.js, Express, FastAPI, PostgreSQL, Redis, Prisma');
    doc.font('Helvetica-Bold').text('Cloud & Tooling: ', { continued: true }).font('Helvetica').text('Docker, AWS EC2, GitHub Actions, Vitest, Playwright');

    heading('Work Experience');
    doc.font('Helvetica-Bold').text('Software Engineering Intern | CloudPulse Systems | May 2025 - Aug 2025');
    doc.font('Helvetica').text('• Built real-time webhook diagnostics dashboard in React and TypeScript, reducing support triage time by 35%.');
    doc.text('• Designed idempotent Express ingestion endpoints backed by Redis queues handling 12k requests/min.');
    doc.moveDown(0.4);
    doc.font('Helvetica-Bold').text('Frontend Developer Intern | PixelCraft Labs | Dec 2024 - Feb 2025');
    doc.font('Helvetica').text('• Delivered WCAG-compliant component primitives and reduced bundle payload by 24% via code splitting.');

    heading('Featured Projects');
    doc.font('Helvetica-Bold').text('TraceFlow Monitor | React, Node.js, PostgreSQL', {
      link: 'https://github.com/aarav-deshmukh-dev/traceflow-monitor',
    });
    doc.font('Helvetica').text('• Distributed API latency tracker with automated SLA breach alerts and flamegraph inspection.');
    doc.text('• Implemented role-based workspaces and zero-downtime schema migrations.');
    doc.moveDown(0.4);
    doc.font('Helvetica-Bold').text('QueryPilot SQL Studio | TypeScript, Express, Monaco Editor', {
      link: 'https://github.com/aarav-deshmukh-dev/querypilot-studio',
    });
    doc.font('Helvetica').text('• Browser-based read-only SQL workbench with query plan visualization and CSV export.');

    heading('Education');
    doc.font('Helvetica-Bold').text('RV College of Engineering, Bengaluru | B.E. in Computer Science | 2022 - 2026');
    doc.font('Helvetica').text('CGPA: 9.14/10 | Coursework: Distributed Systems, DBMS, Operating Systems, Web Engineering');

    heading('Certifications & Achievements');
    doc.text('• AWS Certified Cloud Practitioner | Amazon Web Services | 2025');
    doc.text('• Winner, Smart Campus Hackathon (1st among 85 teams) | 2024');
  });
}

function buildKavyaPdf(): Promise<Buffer> {
  return renderPdfBuffer((doc) => {
    // Full-width top header
    doc.font('Helvetica-Bold').fontSize(20).fillColor('#0f172a').text('Kavya Iyer', 46, 42);
    doc.font('Helvetica').fontSize(11).fillColor('#1d4ed8').text('Backend & Cloud Infrastructure Engineer', 46, 67);
    doc.moveTo(46, 92).lineTo(549, 92).strokeColor('#cbd5e1').stroke();

    // Left column (x: 46..195)
    let leftY = 108;
    const leftHeading = (title: string) => {
      doc.font('Helvetica-Bold').fontSize(10).fillColor('#1d4ed8').text(title.toUpperCase(), 46, leftY, { width: 150 });
      leftY = doc.y + 4;
      doc.fillColor('#0f172a').font('Helvetica').fontSize(8.8);
    };

    leftHeading('Contact');
    doc.text('kavya.iyer@example.com', 46, leftY, { width: 150 });
    doc.text('+91 91234 56789', 46, doc.y + 2, { width: 150 });
    doc.text('Pune, India', 46, doc.y + 2, { width: 150 });
    doc.text('github.com/kavya-iyer-cloud', 46, doc.y + 2, {
      width: 150,
      link: 'https://github.com/kavya-iyer-cloud',
    });
    doc.text('linkedin.com/in/kavya-iyer-cloud', 46, doc.y + 2, {
      width: 150,
      link: 'https://linkedin.com/in/kavya-iyer-cloud',
    });
    leftY = doc.y + 14;

    leftHeading('Technical Skills');
    doc.text('Languages: Go, Python, TypeScript, SQL', 46, leftY, { width: 150 });
    doc.text('Backend: FastAPI, Express, gRPC, Kafka', 46, doc.y + 4, { width: 150 });
    doc.text('Cloud: Kubernetes, Terraform, AWS, Docker', 46, doc.y + 4, { width: 150 });
    leftY = doc.y + 14;

    leftHeading('Education');
    doc.font('Helvetica-Bold').text('COEP Technological University', 46, leftY, { width: 150 });
    doc.font('Helvetica').text('B.Tech Information Technology | 2021 - 2025', 46, doc.y + 2, { width: 150 });
    doc.text('CGPA: 8.85/10', 46, doc.y + 2, { width: 150 });

    // Right column (x: 225..549)
    let rightY = 108;
    const rightHeading = (title: string) => {
      doc.font('Helvetica-Bold').fontSize(10.5).fillColor('#1d4ed8').text(title.toUpperCase(), 225, rightY, { width: 324 });
      rightY = doc.y + 5;
      doc.fillColor('#0f172a').font('Helvetica').fontSize(9.2);
    };

    rightHeading('Professional Summary');
    doc.text(
      'Backend-focused engineer specializing in high-throughput microservices, infrastructure-as-code automation, and observable cloud deployments.',
      225,
      rightY,
      { width: 324 }
    );
    rightY = doc.y + 14;

    rightHeading('Experience');
    doc.font('Helvetica-Bold').text('Backend Engineering Intern | ScaleMesh | Jan 2025 - Jun 2025', 225, rightY, { width: 324 });
    doc.font('Helvetica').text('• Migrated legacy billing cron jobs to Go worker queues, cutting p99 processing latency by 48%.', 225, doc.y + 3, { width: 324 });
    doc.text('• Automated staging preview environments with Terraform and GitHub Actions.', 225, doc.y + 2, { width: 324 });
    rightY = doc.y + 14;

    rightHeading('Projects');
    doc.font('Helvetica-Bold').text('KubeGuard Policy Engine | Go, Kubernetes, Prometheus', 225, rightY, {
      width: 324,
      link: 'https://github.com/kavya-iyer-cloud/kubeguard',
    });
    doc.font('Helvetica').text('• Admission webhook validating pod security standards across multi-tenant clusters.', 225, doc.y + 3, { width: 324 });
    doc.moveDown(0.5);
    doc.font('Helvetica-Bold').text('StreamPulse Broker | Python, FastAPI, Redis Streams', 225, doc.y, {
      width: 324,
      link: 'https://github.com/kavya-iyer-cloud/streampulse',
    });
    doc.font('Helvetica').text('• Lightweight telemetry ingestion pipeline with dead-letter replay and WebSocket fan-out.', 225, doc.y + 3, { width: 324 });
    rightY = doc.y + 14;

    rightHeading('Certifications');
    doc.font('Helvetica').text('• Certified Kubernetes Application Developer (CKAD) | CNCF | 2025', 225, rightY, { width: 324 });
  });
}

function buildDevanshPdf(): Promise<Buffer> {
  return renderPdfBuffer((doc) => {
    doc.font('Helvetica-Bold').fontSize(20).fillColor('#0f172a').text('Devansh Kapoor');
    doc.font('Helvetica').fontSize(11).fillColor('#334155').text('B.Tech Computer Science Undergraduate');
    doc.fontSize(9.5).fillColor('#475569').text('devansh.kapoor@example.com  |  github.com/devansh-kapoor-cs');

    doc.moveDown(0.8);
    doc.font('Helvetica-Bold').fontSize(11).fillColor('#1d4ed8').text('EDUCATION');
    doc.font('Helvetica-Bold').fontSize(9.5).fillColor('#0f172a').text('NIT Jaipur | B.Tech in Computer Science and Engineering | 2023 - 2027');
    doc.font('Helvetica').text('CGPA: 8.62/10');

    doc.moveDown(0.8);
    doc.font('Helvetica-Bold').fontSize(11).fillColor('#1d4ed8').text('TECHNICAL SKILLS');
    doc.font('Helvetica').fontSize(9.5).fillColor('#0f172a').text('C++, TypeScript, React, Node.js, MongoDB, Git, Linux');

    doc.moveDown(0.8);
    doc.font('Helvetica-Bold').fontSize(11).fillColor('#1d4ed8').text('PROJECTS');
    doc.font('Helvetica-Bold').fontSize(9.5).fillColor('#0f172a').text('CampusRide Share | React, Express, MongoDB', {
      link: 'https://github.com/devansh-kapoor-cs/campus-ride',
    });
    doc.font('Helvetica').text('• Built student carpool matching portal with verified institute email sign-in and route filtering.');
    doc.moveDown(0.4);
    doc.font('Helvetica-Bold').text('AlgoVisualizer | TypeScript, React, HTML Canvas', {
      link: 'https://github.com/devansh-kapoor-cs/algo-visualizer',
    });
    doc.font('Helvetica').text('• Interactive step-by-step pathfinding and sorting visualizer with speed controls.');
  });
}

export async function generateDemoResumePdf(slug: string): Promise<Buffer | null> {
  if (slug === 'aarav-deshmukh') return buildAaravPdf();
  if (slug === 'kavya-iyer') return buildKavyaPdf();
  if (slug === 'devansh-kapoor') return buildDevanshPdf();
  return null;
}
