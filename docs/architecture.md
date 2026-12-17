# Architecture & Implementation Notes

## Pipeline Overview

```text
PDF Upload (multipart/form-data)
  │
  ▼
[1. Upload Guard]           -> Validates .pdf extension, MIME type, size cap, and %PDF- signature
  │
  ▼
[2. PDF.js Reader]          -> Extracts text runs (x, y, width, fontSize, isBold) + Link annotations
  │                            Rejects encrypted, malformed, and image-only/scanned PDFs
  ▼
[3. Column Order Builder]   -> Groups runs into lines and detects single- vs. two-column gutters
  │                            Reconstructs reading order and matches clickable link rectangles
  ▼
[4. Deterministic Parser]   -> Segments sections without fabricating missing sections/details
  │                            Computes sectionsPresent vs. sectionsOmitted
  ▼
[5. Optional AI Enhancer]   -> Disabled by default (AI_PROVIDER=none); uses Gemini or OpenAI
  │                            when configured via .env with Zod validation + fallback
  ▼
[6. Static HTML Compiler]   -> Produces standalone, XSS-escaped HTML5 + responsive CSS + dark mode
  │
  ▼
[7. React Studio UI]        -> Live desktop/mobile preview, JSON inspector modal, static .html export
```

## Key Design Decisions

1. **Zero-Config Local Execution**: Evaluators can clone, run `npm install && npm run dev`, and test immediately without setting any external API keys.
2. **Coordinate-Aware Two-Column Support**: Standard text dumps merge left and right columns together on multi-column resumes. `columnOrder.ts` looks for a vertical whitespace split across the body region while ignoring right-aligned dates on single-column resumes.
3. **Graceful Omission & Zero Hallucination**: `detectSectionPresence()` checks each extracted section dynamically. Sections absent from the resume (for example, Experience on a student resume) are omitted from both the portfolio navigation bar and page body.
4. **Defense-in-Depth**: Uploaded files are validated by magic header (`%PDF-`), extracted URLs pass through an explicit `http:` / `https:` / `mailto:` / `tel:` allowlist (`cleanSafeUrl()`), and all static HTML strings are entity-escaped (`escapeHtml()`).

## Interview Quick-Reference Map

| Modification Task | File(s) to Update |
| --- | --- |
| Add new resume heading synonyms or section rules | `server/src/services/sectionParser.ts` |
| Adjust portfolio visual styling or dark theme | `client/src/components/PortfolioSite.tsx` & `server/src/services/htmlBuilder.ts` |
| Change upload size limit or AI model | `server/src/config.ts` & `.env.example` |
| Add or customize synthetic sample resumes | `server/src/services/demoResumes.ts` |
