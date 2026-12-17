# FolioCraft — Resume to Portfolio Builder

An end-to-end full-stack web application that automatically transforms an uploaded PDF resume into a responsive, accessible, standalone static portfolio website **with zero manual data entry**.

Built for the **Work2Hire Technical Screening Assessment (Campus Recruitment | Full Stack Engineering)**.

> **Live Demo:** https://foliocraft-resume-to-portfolio.onrender.com/ *(Hosted on Render free tier — initial cold-start wake-up may take ~30–45 seconds)*
> **API Health Endpoint:** https://foliocraft-resume-to-portfolio.onrender.com/api/health

---

## Key Capabilities

- **Zero-Manual-Entry Workflow**: Drag-and-drop or upload any `.pdf` resume and immediately preview and export a complete portfolio website—no forms or manual typing required.
- **Coordinate-Aware PDF Extraction**: Uses `pdfjs-dist` to extract positioned text runs `(x, y, width, fontSize, isBold)` alongside embedded clickable PDF hyperlink annotations (`mailto:`, GitHub, LinkedIn, project URLs).
- **Single & Two-Column Resume Layout Support**: Automatically detects vertical whitespace gutters on two-column sidebar resumes to preserve natural reading order without breaking single-column resumes with right-aligned dates.
- **Graceful Omission & Zero Hallucination**: Dynamically computes `sectionsPresent` vs. `sectionsOmitted`. Any section missing from the uploaded resume (e.g., Experience, About Me, or Certifications) is cleanly omitted from both the navigation bar and page content without empty placeholders or fabricated copy.
- **Zero-Config Local Execution + Optional AI Refinement**: Runs completely locally out-of-the-box (`AI_PROVIDER=none`) using a modular deterministic parser. Optionally integrates **Google Gemini** or **OpenAI** via `.env` with Zod schema validation and automatic deterministic fallback.
- **Standalone Static HTML5 Export**: Compiles a self-contained, XSS-escaped, responsive HTML5 portfolio (`/portfolio/:id` live preview and `/api/portfolios/:id/download` `.html` download) with built-in Light/Dark theme support.
- **Defense-in-Depth Input & Error Handling**: Validates `.pdf` extensions, MIME types, `%PDF-` magic header bytes, 8 MB size cap, password-protected/corrupted PDFs, and scanned image-only PDFs with clear error recovery alerts.

---

## Screenshots

### 1. Upload Studio & Synthetic Demo Resumes (Desktop)
![Upload Studio](docs/screenshots/01-upload-studio.png)

### 2. Generated Portfolio Preview (Desktop — Light Mode)
![Generated Portfolio Desktop](docs/screenshots/02-generated-portfolio-desktop.png)

### 3. Structured JSON & Section Audit Modal
![JSON Audit Modal](docs/screenshots/03-json-audit-modal.png)

### 4. Generated Portfolio Preview (Dark Mode) & Mobile Responsive (`395px`)
| Dark Mode | Mobile Preview (`395px`) |
| --- | --- |
| ![Generated Portfolio Dark](docs/screenshots/04-generated-portfolio-dark.png) | ![Generated Portfolio Mobile](docs/screenshots/05-generated-portfolio-mobile.png) |

### 5. Standalone Static HTML Output (`/portfolio/:id`)
![Standalone Static Portfolio](docs/screenshots/06-standalone-static-html.png)

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, TypeScript, Vite 6, Tailwind CSS v4, Lucide Icons |
| **Backend** | Node.js (>=20), Express 5, TypeScript, Multer, Zod |
| **PDF Engine** | `pdfjs-dist` (coordinate & link annotation extraction), `pdfkit` (synthetic demo PDFs) |
| **Testing** | Vitest, Supertest, Testing Library (`@testing-library/react`) |

---

## Project Structure

```text
Work2Hire/
├── package.json                      # Root npm workspace scripts (dev, build, typecheck, test, start)
├── render.yaml                       # Render Blueprint specification for single-click deployment
├── .env.example                      # Optional environment variables (no secrets committed)
├── docs/
│   ├── architecture.md               # Pipeline breakdown & interview extension map
│   └── screenshots/                  # Verified UI & static portfolio screenshots
├── server/
│   ├── src/
│   │   ├── app.ts                    # Express app factory, static serving & CSP headers
│   │   ├── config.ts                 # Environment configuration with safe local defaults
│   │   ├── index.ts                  # Server entry point
│   │   ├── types/portfolio.ts        # Zod schemas, cleanSafeUrl(), escapeHtml(), section visibility
│   │   ├── middleware/
│   │   │   ├── pdfUpload.ts          # Multer upload + %PDF- magic-byte validation
│   │   │   └── errorHandler.ts       # Structured JSON error middleware
│   │   ├── services/
│   │   │   ├── pdfReader.ts          # PDF.js positioned text + hyperlink annotation extraction
│   │   │   ├── columnOrder.ts        # Reading-order & two-column gutter detection
│   │   │   ├── sectionParser.ts      # Modular deterministic resume section parser
│   │   │   ├── aiEnhancer.ts         # Optional Gemini/OpenAI refinement with automatic fallback
│   │   │   ├── htmlBuilder.ts        # Standalone XSS-safe static HTML5 portfolio compiler
│   │   │   ├── demoResumes.ts        # 3 synthetic anonymised PDF resumes for testing
│   │   │   ├── portfolioStore.ts     # Bounded in-memory LRU cache (database-free)
│   │   │   └── pipeline.ts           # End-to-end PDF-to-portfolio orchestration
│   │   └── routes/api.ts             # REST API endpoints
│   └── tests/                        # Unit & Supertest integration tests
└── client/
    └── src/
        ├── App.tsx                   # Top-level view state (Upload -> Processing -> Portfolio)
        ├── api/portfolioApi.ts       # Typed REST client
        ├── types/portfolio.ts        # Client contracts & safeHref() sanitizer
        ├── components/
        │   ├── Navbar.tsx            # Studio header, parser mode badge, theme switch
        │   ├── ResumeDropzone.tsx    # Drag-and-drop PDF uploader & synthetic demo gallery
        │   ├── PipelineStatus.tsx    # Multi-step conversion progress indicator
        │   ├── AlertNotice.tsx       # Recoverable upload/parsing error banner
        │   ├── PortfolioToolbar.tsx  # Desktop/Mobile switch, JSON modal trigger, HTML export
        │   ├── PortfolioSite.tsx     # Interactive portfolio website renderer
        │   └── JsonAuditModal.tsx    # Structured JSON & omitted-sections audit dialog
        └── tests/app.test.tsx        # React component & safety tests
```

---

## Setup & Execution Instructions

### Prerequisites
- **Node.js v20+** and **npm v10+**

### 1. Install Dependencies
From the repository root:

```bash
npm install
```

### 2. API / Environment Configuration (Optional)
FolioCraft works out of the box **with zero `.env` configuration** using its deterministic PDF parser. If you want to customize the server port or enable optional LLM-assisted structuring:

```bash
cp .env.example .env
```

Available variables in `.env`:

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `4000` | Backend Express server port |
| `CORS_ORIGIN` | `http://localhost:5173` | Allowed frontend origin in dev mode |
| `MAX_FILE_MB` | `8` | Maximum accepted PDF file size in MB |
| `AI_PROVIDER` | `none` | Optional enhancement provider: `none`, `gemini`, or `openai` |
| `GEMINI_API_KEY` | *(empty)* | Google Gemini API key (used only when `AI_PROVIDER=gemini`) |
| `GEMINI_MODEL` | `gemini-2.5-flash` | Gemini model ID |
| `OPENAI_API_KEY` | *(empty)* | OpenAI API key (used only when `AI_PROVIDER=openai`) |
| `OPENAI_MODEL` | `gpt-4o-mini` | OpenAI model ID |

> **Security Note:** Never commit `.env` or real API keys. `.env` is ignored via `.gitignore`.

### 3. Run in Development Mode
Starts both the Express API (`http://localhost:4000`) and Vite React app (`http://localhost:5173`) concurrently:

```bash
npm run dev
```

Open **http://localhost:5173** in your browser.

### 4. Production Build & Single-Server Execution
Builds both `server` and `client`, then serves the UI and API together from Express on `http://localhost:4000`:

```bash
npm run build
npm start
```

### 5. Run Typechecks & Automated Tests

```bash
npm run typecheck
npm test
```

### 6. Cloud Deployment (Render Blueprint)
Configured via [`render.yaml`](render.yaml) to build and serve both the React client and Express backend from a single Node web service:
- **Live URL**: https://foliocraft-resume-to-portfolio.onrender.com/
- **Build Command**: `npm install --include=dev && npm run build`
- **Start Command**: `npm start`
- **Health Check**: `/api/health`

---

## API Endpoints

| Method & Path | Purpose |
| --- | --- |
| `GET /api/health` | Health check and active parser mode (`deterministic` or `ai-*`) |
| `GET /api/demos` | Lists the 3 synthetic anonymised demo resumes (`aarav-deshmukh`, `kavya-iyer`, `devansh-kapoor`) |
| `GET /api/demos/:slug/pdf` | Downloads a synthetic resume as a genuine `.pdf` file for upload testing |
| `POST /api/demos/:slug/portfolio` | Converts a synthetic demo resume end-to-end and returns the generated portfolio |
| `POST /api/convert` | Accepts `multipart/form-data` (`resume`), validates & parses the PDF, compiles static HTML, and returns `201 Created` |
| `GET /api/portfolios/:id` | Returns structured JSON for a generated portfolio |
| `GET /api/portfolios/:id/download` | Downloads the self-contained `<name>-portfolio.html` file |
| `GET /portfolio/:id` | Serves the generated standalone static HTML5 portfolio in the browser |

---

## Implementation Approach

1. **Spatial PDF Parsing instead of Naive Text Dumping**: Using `pdfjs-dist`, `pdfReader.ts` captures exact `(x, y)` coordinates, font sizes, bold flags, and PDF hyperlink rectangles. `columnOrder.ts` checks for vertical column gutters so two-column resumes read cleanly top-to-bottom per column, while single-column resumes with right-aligned dates remain intact.
2. **Deterministic Section Engine First, Optional AI Second**: `sectionParser.ts` splits normalized headings (`About`, `Experience`, `Skills`, `Projects`, `Education`, `Certifications`, `Contact`), merges wrapped bullets, pairs project titles with embedded links, and strictly omits unmentioned sections. If `AI_PROVIDER` and a valid key are supplied, `aiEnhancer.ts` refines the extracted JSON via native `fetch` with strict Zod validation and automatic fallback.
3. **XSS-Safe Static HTML Compilation**: Both the interactive React preview (`PortfolioSite.tsx`) and static HTML compiler (`htmlBuilder.ts`) rely on `detectSectionPresence()` and URL protocol allowlisting (`cleanSafeUrl()`), ensuring generated sites never display empty sections or unsafe links.

See [`docs/architecture.md`](docs/architecture.md) for the full pipeline diagram and quick extension guide.
