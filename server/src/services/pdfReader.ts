import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { HttpError } from '../middleware/errorHandler.js';
import { cleanSafeUrl } from '../types/portfolio.js';

export interface PdfTextRun {
  text: string;
  x: number;
  y: number;
  width: number;
  fontSize: number;
  isBold: boolean;
}

export interface PdfLinkAnnotation {
  url: string;
  xMin: number;
  yMin: number;
  xMax: number;
  yMax: number;
}

export interface PdfPageData {
  pageNumber: number;
  width: number;
  height: number;
  runs: PdfTextRun[];
  links: PdfLinkAnnotation[];
}

export interface ExtractedPdfContent {
  pageCount: number;
  pages: PdfPageData[];
  totalLinkCount: number;
}

/**
 * Extracts coordinate-positioned text runs, font emphasis hints, and embedded
 * clickable link annotations from a PDF buffer using PDF.js.
 */
export async function extractPdfContent(buffer: Buffer): Promise<ExtractedPdfContent> {
  let pdfDoc: Awaited<ReturnType<typeof getDocument>['promise']>;

  try {
    const loadingTask = getDocument({
      data: new Uint8Array(buffer),
      useWorkerFetch: false,
      verbosity: 0,
    });
    pdfDoc = await loadingTask.promise;
  } catch (err) {
    const name = err instanceof Error ? err.name : '';
    const message = err instanceof Error ? err.message : '';

    if (name === 'PasswordException' || /password/i.test(message)) {
      throw new HttpError(
        422,
        'ENCRYPTED_PDF',
        'This PDF is password-protected. Please upload an unlocked PDF resume.'
      );
    }

    throw new HttpError(
      422,
      'CORRUPTED_PDF',
      'Unable to read this PDF file. It may be corrupted or malformed.'
    );
  }

  try {
    const pages: PdfPageData[] = [];
    let totalCharacters = 0;
    let totalLinkCount = 0;

    for (let pageNumber = 1; pageNumber <= pdfDoc.numPages; pageNumber++) {
      const page = await pdfDoc.getPage(pageNumber);
      const viewport = page.getViewport({ scale: 1 });
      const textContent = await page.getTextContent();
      const styles = (textContent.styles ?? {}) as Record<
        string,
        { fontFamily?: string }
      >;

      const runs: PdfTextRun[] = [];

      for (const rawItem of textContent.items) {
        if (!('str' in rawItem) || typeof rawItem.str !== 'string') continue;
        const text = rawItem.str;
        if (!text.trim()) continue;

        const transform = rawItem.transform as number[];
        const x = transform[4] ?? 0;
        // Convert PDF bottom-left origin to top-down y coordinates for simpler reading order.
        const y = viewport.height - (transform[5] ?? 0);
        const fontSize = Math.hypot(transform[0] ?? 0, transform[1] ?? 0) || 10;
        const fontName = rawItem.fontName || '';
        const fontFamily = styles[fontName]?.fontFamily || '';
        const isBold = /bold|black|heavy|semibold|demi/i.test(
          `${fontName} ${fontFamily}`
        );

        totalCharacters += text.trim().length;
        runs.push({
          text,
          x,
          y,
          width: rawItem.width ?? 0,
          fontSize,
          isBold,
        });
      }

      const rawAnnotations = await page.getAnnotations();
      const links: PdfLinkAnnotation[] = [];

      for (const annot of rawAnnotations) {
        if (annot?.subtype !== 'Link' || typeof annot.url !== 'string') continue;
        const safeUrl = cleanSafeUrl(annot.url);
        if (!safeUrl || !Array.isArray(annot.rect) || annot.rect.length !== 4) {
          continue;
        }
        const [rx1, ry1, rx2, ry2] = annot.rect as number[];
        links.push({
          url: safeUrl,
          xMin: Math.min(rx1, rx2),
          xMax: Math.max(rx1, rx2),
          yMin: viewport.height - Math.max(ry1, ry2),
          yMax: viewport.height - Math.min(ry1, ry2),
        });
      }

      totalLinkCount += links.length;
      pages.push({
        pageNumber,
        width: viewport.width,
        height: viewport.height,
        runs,
        links,
      });
    }

    if (totalCharacters < 20) {
      throw new HttpError(
        422,
        'SCANNED_OR_EMPTY_PDF',
        'No selectable text was found in this PDF. Scanned image-only resumes are not supported—please export a text-based PDF.'
      );
    }

    return {
      pageCount: pdfDoc.numPages,
      pages,
      totalLinkCount,
    };
  } finally {
    await pdfDoc.destroy();
  }
}
