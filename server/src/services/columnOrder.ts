import type { PdfLinkAnnotation, PdfPageData, PdfTextRun } from './pdfReader.js';

export interface ReconstructedLine {
  text: string;
  pageNumber: number;
  y: number;
  xStart: number;
  xEnd: number;
  fontSize: number;
  isBold: boolean;
  urls: string[];
}

export interface OrderedDocument {
  layout: 'single-column' | 'two-column';
  lines: ReconstructedLine[];
  embeddedUrls: string[];
}

function groupRunsIntoLines(
  runs: PdfTextRun[],
  pageNumber: number,
  links: PdfLinkAnnotation[]
): ReconstructedLine[] {
  if (runs.length === 0) return [];

  const sorted = [...runs].sort((a, b) => {
    const dy = a.y - b.y;
    return Math.abs(dy) > 3.5 ? dy : a.x - b.x;
  });

  const clusters: PdfTextRun[][] = [];
  for (const run of sorted) {
    const lastCluster = clusters[clusters.length - 1];
    if (!lastCluster) {
      clusters.push([run]);
      continue;
    }
    const anchorY = lastCluster[0].y;
    const yTolerance = Math.max(3.2, lastCluster[0].fontSize * 0.35);
    if (Math.abs(run.y - anchorY) <= yTolerance) {
      lastCluster.push(run);
    } else {
      clusters.push([run]);
    }
  }

  return clusters
    .map((cluster) => {
      const ordered = [...cluster].sort((a, b) => a.x - b.x);
      let joined = '';
      let prevEnd = -1;

      for (const item of ordered) {
        const clean = item.text.replace(/\s+/g, ' ');
        if (!joined) {
          joined = clean.trimStart();
        } else {
          const gap = item.x - prevEnd;
          const needsSpace = gap > Math.max(1.5, item.fontSize * 0.16);
          if (needsSpace && !joined.endsWith(' ') && !clean.startsWith(' ')) {
            joined += ' ';
          }
          joined += clean;
        }
        prevEnd = Math.max(prevEnd, item.x + item.width);
      }

      const text = joined.replace(/\s+/g, ' ').trim();
      const xStart = ordered[0].x;
      const xEnd = Math.max(...ordered.map((r) => r.x + r.width));
      const y = ordered.reduce((sum, r) => sum + r.y, 0) / ordered.length;
      const fontSize = Math.max(...ordered.map((r) => r.fontSize));
      const boldChars = ordered
        .filter((r) => r.isBold)
        .reduce((acc, r) => acc + r.text.trim().length, 0);
      const totalChars = Math.max(1, text.length);

      const matchedUrls = links
        .filter((link) => {
          const yMatches = y >= link.yMin - 6 && y <= link.yMax + 6;
          const xMatches = xEnd >= link.xMin - 4 && xStart <= link.xMax + 4;
          return yMatches && xMatches;
        })
        .map((link) => link.url);

      return {
        text,
        pageNumber,
        y,
        xStart,
        xEnd,
        fontSize,
        isBold: boldChars / totalChars >= 0.6,
        urls: Array.from(new Set(matchedUrls)),
      };
    })
    .filter((line) => line.text.length > 0);
}

/**
 * Checks whether a PDF page uses a true two-column layout by looking for a clean
 * vertical whitespace gutter with substantial multi-line content on both sides.
 * Single-column resumes with right-aligned dates will not cross this threshold.
 */
function detectColumnSplitX(page: PdfPageData): number | null {
  const bodyRuns = page.runs.filter((r) => r.y > page.height * 0.16);
  if (bodyRuns.length < 18) return null;

  const minSplit = page.width * 0.28;
  const maxSplit = page.width * 0.54;
  let bestSplit: number | null = null;
  let bestBalance = 0;

  for (let x = minSplit; x <= maxSplit; x += 6) {
    const crossing = bodyRuns.filter(
      (r) => r.x < x - 4 && r.x + r.width > x + 4
    );
    if (crossing.length > 2) continue;

    const leftRuns = bodyRuns.filter((r) => r.x + r.width <= x + 2);
    const rightRuns = bodyRuns.filter((r) => r.x >= x - 2);

    const leftYCount = new Set(leftRuns.map((r) => Math.round(r.y / 6))).size;
    const rightYCount = new Set(rightRuns.map((r) => Math.round(r.y / 6))).size;

    if (leftYCount >= 6 && rightYCount >= 6) {
      const balance = Math.min(leftYCount, rightYCount);
      if (balance > bestBalance) {
        bestBalance = balance;
        bestSplit = x;
      }
    }
  }

  return bestSplit;
}

function resolveHeaderCutoffY(page: PdfPageData, splitX: number): number {
  const topCrossing = page.runs.filter(
    (r) =>
      r.y < page.height * 0.3 &&
      r.x < splitX - 4 &&
      r.x + r.width > splitX + 4
  );

  if (topCrossing.length > 0) {
    return Math.max(...topCrossing.map((r) => r.y)) + 4;
  }

  const maxFont = page.runs.reduce((max, r) => Math.max(max, r.fontSize), 0);
  const rightRuns = page.runs.filter((r) => r.x >= splitX - 2);
  if (rightRuns.length === 0) return 0;

  const minRightY = Math.min(...rightRuns.map((r) => r.y));
  const hasLargeLeftHeaderAbove = page.runs.some(
    (r) =>
      r.x + r.width <= splitX + 4 &&
      r.y < minRightY - 10 &&
      r.fontSize >= maxFont * 0.85
  );

  return hasLargeLeftHeaderAbove ? minRightY - 4 : 0;
}

export function orderDocumentLines(pages: PdfPageData[]): OrderedDocument {
  const allLines: ReconstructedLine[] = [];
  const allUrls = new Set<string>();
  let detectedTwoColumn = false;

  for (const page of pages) {
    for (const link of page.links) {
      allUrls.add(link.url);
    }

    const splitX = detectColumnSplitX(page);
    if (!splitX) {
      allLines.push(...groupRunsIntoLines(page.runs, page.pageNumber, page.links));
      continue;
    }

    detectedTwoColumn = true;
    const headerCutoffY = resolveHeaderCutoffY(page, splitX);
    const headerRuns =
      headerCutoffY > 0 ? page.runs.filter((r) => r.y <= headerCutoffY) : [];
    const leftRuns = page.runs.filter(
      (r) => r.y > headerCutoffY && r.x + r.width <= splitX + 4
    );
    const rightRuns = page.runs.filter(
      (r) => r.y > headerCutoffY && r.x > splitX - 4
    );

    allLines.push(...groupRunsIntoLines(headerRuns, page.pageNumber, page.links));
    allLines.push(...groupRunsIntoLines(leftRuns, page.pageNumber, page.links));
    allLines.push(...groupRunsIntoLines(rightRuns, page.pageNumber, page.links));
  }

  return {
    layout: detectedTwoColumn ? 'two-column' : 'single-column',
    lines: allLines,
    embeddedUrls: Array.from(allUrls),
  };
}
