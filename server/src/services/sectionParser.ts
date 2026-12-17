import {
  buildMonogram,
  cleanSafeUrl,
  detectSectionPresence,
  type ContactDetails,
  type CredentialEntry,
  type EducationEntry,
  type ExperienceEntry,
  type LinkItem,
  type PortfolioDocument,
  type PortfolioSectionKey,
  type ProjectEntry,
  type SkillGroup,
} from '../types/portfolio.js';
import type { OrderedDocument, ReconstructedLine } from './columnOrder.js';

const SECTION_HEADING_MAP: Array<{
  section: PortfolioSectionKey;
  patterns: RegExp[];
}> = [
  {
    section: 'about',
    patterns: [
      /^(about|about me|summary|professional summary|executive summary|profile|career objective|objective)$/i,
    ],
  },
  {
    section: 'experience',
    patterns: [
      /^(experience|work experience|professional experience|employment|employment history|work history|internships|experience\s*(&|and)\s*internships|work experience\s*(&|and)\s*internships)$/i,
    ],
  },
  {
    section: 'skills',
    patterns: [
      /^(skills|technical skills|core skills|core competencies|technologies|tech stack|tools\s*(&|and)\s*technologies|technical\s*(&|and)\s*professional skills|skills\s*(&|and)\s*tools)$/i,
    ],
  },
  {
    section: 'projects',
    patterns: [
      /^(projects|featured projects|key projects|personal projects|academic projects|selected projects|software projects)$/i,
    ],
  },
  {
    section: 'education',
    patterns: [
      /^(education|academic background|academic qualifications|qualifications|education\s*(&|and)\s*training)$/i,
    ],
  },
  {
    section: 'certifications',
    patterns: [
      /^(certifications|certificates|licenses\s*(&|and)\s*certifications|certifications\s*(&|and)\s*achievements|achievements|honors\s*(&|and)\s*awards|awards\s*(&|and)\s*achievements|achievements\s*(&|and)\s*awards|honors)$/i,
    ],
  },
  {
    section: 'contact',
    patterns: [
      /^(contact|contact info|contact information|links|profiles|social links)$/i,
    ],
  },
];

const BULLET_PREFIX_RE = /^(?:[•●▪◦▸►‣∙\-–—*]|\d+[.)])\s+/;
const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const PHONE_RE = /(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3,5}\)?[\s.-]?)?\d{3,5}[\s.-]?\d{4,5}/g;
const URL_RE = /(?:https?:\/\/|www\.)[^\s|,;)>]+|(?:github\.com|linkedin\.com|gitlab\.com|leetcode\.com|vercel\.app|netlify\.app)\/[^\s|,;)>]+/gi;
const DATE_RANGE_RE = /\b(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}|(?:19|20)\d{2})\s*(?:[-–—to]+)\s*(?:Present|Current|Ongoing|Now|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}|(?:19|20)\d{2})\b/i;
const SINGLE_DATE_RE = /\b(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}|(?:19|20)\d{2})\b/i;

function matchSectionHeading(text: string): {
  section: PortfolioSectionKey;
  inlineBody?: string;
} | null {
  const cleaned = text
    .replace(/^[•●▪◦▸►\-*\s]+/, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned || cleaned.length > 60) return null;

  const colonIdx = cleaned.indexOf(':');
  if (colonIdx > 0 && colonIdx < 38) {
    const prefix = cleaned.slice(0, colonIdx).trim();
    const rest = cleaned.slice(colonIdx + 1).trim();
    for (const entry of SECTION_HEADING_MAP) {
      if (entry.patterns.some((p) => p.test(prefix))) {
        return { section: entry.section, inlineBody: rest || undefined };
      }
    }
  }

  const withoutColon = cleaned.replace(/:$/, '').trim();
  for (const entry of SECTION_HEADING_MAP) {
    if (entry.patterns.some((p) => p.test(withoutColon))) {
      return { section: entry.section };
    }
  }

  return null;
}

function classifyPlatform(url: string): LinkItem['platform'] {
  const lower = url.toLowerCase();
  if (lower.includes('github.com')) return 'github';
  if (lower.includes('linkedin.com')) return 'linkedin';
  if (lower.startsWith('http://') || lower.startsWith('https://')) return 'website';
  return 'other';
}

function labelForLink(url: string, platform: LinkItem['platform']): string {
  if (platform === 'github') return 'GitHub';
  if (platform === 'linkedin') return 'LinkedIn';
  try {
    const host = new URL(url).hostname.replace(/^www\./, '');
    return host || 'Website';
  } catch {
    return 'Website';
  }
}

function addUniqueLink(links: LinkItem[], rawUrl: string, customLabel?: string): void {
  const safe = cleanSafeUrl(rawUrl);
  if (!safe || safe.startsWith('mailto:') || safe.startsWith('tel:')) return;
  const normalized = safe.replace(/\/+$/, '').toLowerCase();
  if (links.some((l) => l.url.replace(/\/+$/, '').toLowerCase() === normalized)) {
    return;
  }
  const platform = classifyPlatform(safe);
  links.push({
    label: customLabel || labelForLink(safe, platform),
    url: safe,
    platform,
  });
}

function extractContactFromLines(
  lines: ReconstructedLine[],
  embeddedUrls: string[]
): ContactDetails {
  const links: LinkItem[] = [];
  let email: string | undefined;
  let phone: string | undefined;
  let location: string | undefined;

  for (const line of lines) {
    const text = line.text;

    const emailMatches = text.match(EMAIL_RE);
    if (!email && emailMatches && emailMatches.length > 0) {
      email = emailMatches[0];
    }

    if (!phone) {
      const candidates = text.match(PHONE_RE) ?? [];
      for (const candidate of candidates) {
        const digits = candidate.replace(/\D/g, '');
        // Avoid misidentifying year ranges (e.g., 2021-2025 -> 8 digits) as phone numbers.
        if (digits.length >= 10 && digits.length <= 15) {
          phone = candidate.trim();
          break;
        }
      }
    }

    const urlMatches = text.match(URL_RE) ?? [];
    for (const raw of urlMatches) {
      addUniqueLink(links, raw);
    }
    for (const annotUrl of line.urls) {
      if (annotUrl.startsWith('mailto:') && !email) {
        email = annotUrl.replace(/^mailto:/i, '').trim();
      } else {
        addUniqueLink(links, annotUrl);
      }
    }

    if (!location) {
      const segments = text.split(/\s*[|•·]\s*/);
      for (const seg of segments) {
        if (seg.includes('@') || /https?:\/\//i.test(seg)) continue;
        const locMatch = seg.match(
          /\b([A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+)?,\s*(?:India|USA|US|UK|Canada|Germany|Singapore|Remote|[A-Z]{2}))\b/
        );
        if (locMatch) {
          location = locMatch[1].trim();
          break;
        }
      }
    }
  }

  for (const url of embeddedUrls) {
    if (url.startsWith('mailto:') && !email) {
      email = url.replace(/^mailto:/i, '').trim();
    } else if (!url.startsWith('mailto:') && !url.startsWith('tel:')) {
      try {
        const parsed = new URL(url);
        const host = parsed.hostname.toLowerCase();
        const pathParts = parsed.pathname.split('/').filter(Boolean);
        const isGithubProfile = host.includes('github.com') && pathParts.length === 1;
        const isLinkedinProfile = host.includes('linkedin.com') && pathParts[0] === 'in';
        if (isGithubProfile || isLinkedinProfile) {
          addUniqueLink(links, url);
        }
      } catch {
        // Ignore malformed embedded URLs
      }
    }
  }

  return {
    email,
    phone,
    location,
    links,
  };
}

function extractNameAndHeadline(
  headerLines: ReconstructedLine[],
  fallbackFilename: string
): { fullName: string; roleHeadline?: string } {
  const nonContactLines = headerLines.filter((line) => {
    const t = line.text.trim();
    if (!t) return false;
    if (EMAIL_RE.test(t)) return false;
    EMAIL_RE.lastIndex = 0;
    if (/^(https?:\/\/|www\.|github\.com|linkedin\.com)/i.test(t)) return false;
    const digits = t.replace(/\D/g, '');
    if (digits.length >= 10 && digits.length / Math.max(1, t.length) > 0.5) {
      return false;
    }
    return true;
  });

  const maxFont = nonContactLines.reduce(
    (max, l) => Math.max(max, l.fontSize),
    0
  );

  const nameCandidate =
    nonContactLines.find((l) => l.fontSize >= maxFont - 0.5 && l.text.length <= 45) ??
    nonContactLines[0];

  let fullName = nameCandidate
    ? nameCandidate.text.replace(/[|•·]+/g, ' ').replace(/\s+/g, ' ').trim()
    : '';

  if (!fullName || fullName.length < 2) {
    fullName = fallbackFilename
      .replace(/\.pdf$/i, '')
      .replace(/[-_]+/g, ' ')
      .replace(/\bresume\b|\bcv\b/gi, '')
      .trim();
  }
  if (!fullName) fullName = 'Portfolio Candidate';

  let roleHeadline: string | undefined;
  const nameIdx = nameCandidate ? nonContactLines.indexOf(nameCandidate) : -1;
  if (nameIdx >= 0) {
    for (let i = nameIdx + 1; i < nonContactLines.length; i++) {
      const candidate = nonContactLines[i].text.trim();
      if (
        candidate.length >= 3 &&
        candidate.length <= 95 &&
        !candidate.includes('@') &&
        !/\d{5,}/.test(candidate)
      ) {
        roleHeadline = candidate;
        break;
      }
    }
  }

  return { fullName, roleHeadline };
}

function splitDateFromLine(text: string): { main: string; period?: string } {
  const rangeMatch = text.match(DATE_RANGE_RE);
  if (rangeMatch) {
    const period = rangeMatch[0].trim();
    const main = text
      .replace(period, '')
      .replace(/[\s|–—-]+$/, '')
      .replace(/^[\s|–—-]+/, '')
      .trim();
    return { main, period };
  }

  const singleMatch = text.match(SINGLE_DATE_RE);
  if (singleMatch && text.length > singleMatch[0].length + 4) {
    const period = singleMatch[0].trim();
    const main = text
      .replace(period, '')
      .replace(/[\s|–—-]+$/, '')
      .trim();
    return { main, period };
  }

  return { main: text.trim() };
}

function mergeIntoParagraphsAndBullets(lines: ReconstructedLine[]): string[] {
  const result: string[] = [];
  for (const line of lines) {
    const text = line.text.trim();
    if (!text) continue;
    if (BULLET_PREFIX_RE.test(text)) {
      result.push(text.replace(BULLET_PREFIX_RE, '').trim());
    } else if (
      result.length > 0 &&
      !line.isBold &&
      /^[a-z(]/.test(text) &&
      !DATE_RANGE_RE.test(text)
    ) {
      result[result.length - 1] = `${result[result.length - 1]} ${text}`;
    } else {
      result.push(text);
    }
  }
  return result;
}

function parseSkills(lines: ReconstructedLine[]): SkillGroup[] {
  const groups: SkillGroup[] = [];
  const flatItems: string[] = [];

  for (const line of lines) {
    const isBullet = BULLET_PREFIX_RE.test(line.text.trim());
    const raw = line.text.replace(BULLET_PREFIX_RE, '').trim();
    if (!raw) continue;

    const colonIdx = raw.indexOf(':');
    if (colonIdx > 1 && colonIdx < 32) {
      const groupName = raw.slice(0, colonIdx).trim();
      const rhs = raw.slice(colonIdx + 1).trim();
      const items = rhs
        .split(/[,|•·/]+/)
        .map((s) => s.trim())
        .filter((s) => s.length > 0 && s.length <= 45);
      if (items.length > 0) {
        groups.push({ groupName, skills: Array.from(new Set(items)) });
        continue;
      }
    }

    const tokens = raw
      .split(/[,|•·]+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && s.length <= 45);

    if (groups.length > 0 && !isBullet && flatItems.length === 0 && tokens.length <= 4) {
      const lastGroup = groups[groups.length - 1];
      lastGroup.skills = Array.from(new Set([...lastGroup.skills, ...tokens]));
    } else {
      flatItems.push(...tokens);
    }
  }

  if (flatItems.length > 0) {
    groups.push({
      groupName: groups.length > 0 ? 'Additional Skills' : 'Technical Skills',
      skills: Array.from(new Set(flatItems)),
    });
  }

  return groups;
}

function parseExperience(lines: ReconstructedLine[]): ExperienceEntry[] {
  const entries: ExperienceEntry[] = [];
  let current: ExperienceEntry | null = null;

  const pushCurrent = () => {
    if (current && current.title) entries.push(current);
    current = null;
  };

  for (const line of lines) {
    const raw = line.text.trim();
    if (!raw) continue;

    const isBullet = BULLET_PREFIX_RE.test(raw);
    if (isBullet) {
      const cleanBullet = raw.replace(BULLET_PREFIX_RE, '').trim();
      if (current) {
        current.bullets.push(cleanBullet);
      } else {
        current = {
          title: cleanBullet,
          bullets: [],
          internship: /intern/i.test(cleanBullet),
        };
      }
      continue;
    }

    const hasDate = DATE_RANGE_RE.test(raw) || SINGLE_DATE_RE.test(raw);
    const hasPipeOrDash = /\s+\|\s+|\s+[–—]\s+/.test(raw);

    if (hasDate || line.isBold || (hasPipeOrDash && !current)) {
      const { main, period } = splitDateFromLine(raw);

      // If previous entry has a title but no company/period yet and this line supplies org/date
      if (
        current &&
        !current.organization &&
        !current.period &&
        current.bullets.length === 0 &&
        hasDate &&
        !line.isBold
      ) {
        current.organization = main || undefined;
        current.period = period;
        continue;
      }

      pushCurrent();
      const parts = main
        .split(/\s+\|\s+|\s+[–—]\s+|\s+at\s+/i)
        .map((p) => p.trim())
        .filter(Boolean);

      const title = parts[0] || main || raw;
      const organization = parts[1];
      const location = parts[2];

      current = {
        title,
        organization,
        period,
        location,
        bullets: [],
        internship: /intern/i.test(`${title} ${organization ?? ''}`),
      };
      continue;
    }

    if (current) {
      if (current.bullets.length > 0) {
        current.bullets[current.bullets.length - 1] += ` ${raw}`;
      } else if (!current.organization && raw.length <= 65) {
        current.organization = raw;
      } else {
        current.bullets.push(raw);
      }
    } else {
      current = {
        title: raw,
        bullets: [],
        internship: /intern/i.test(raw),
      };
    }
  }

  pushCurrent();
  return entries;
}

function parseProjects(lines: ReconstructedLine[]): ProjectEntry[] {
  const projects: ProjectEntry[] = [];
  let current: ProjectEntry | null = null;

  const pushCurrent = () => {
    if (current && current.title) projects.push(current);
    current = null;
  };

  for (const line of lines) {
    const raw = line.text.trim();
    if (!raw) continue;

    const lineUrl =
      line.urls.find((u) => !u.startsWith('mailto:')) ||
      cleanSafeUrl((raw.match(URL_RE) ?? [])[0]);

    if (BULLET_PREFIX_RE.test(raw)) {
      const bulletText = raw.replace(BULLET_PREFIX_RE, '').trim();
      if (current) {
        if (/^(tech stack|stack|technologies|built with)\s*:/i.test(bulletText)) {
          const stackText = bulletText.replace(/^[^:]+:/, '').trim();
          current.stack.push(
            ...stackText
              .split(/[,|•·/]+/)
              .map((s) => s.trim())
              .filter(Boolean)
          );
        } else {
          current.bullets.push(bulletText);
        }
        if (!current.url && lineUrl) current.url = lineUrl;
      } else {
        current = {
          title: bulletText,
          url: lineUrl,
          stack: [],
          bullets: [],
        };
      }
      continue;
    }

    if (current && /^(tech stack|stack|technologies|built with)\s*:/i.test(raw)) {
      const stackText = raw.replace(/^[^:]+:/, '').trim();
      current.stack.push(
        ...stackText
          .split(/[,|•·/]+/)
          .map((s) => s.trim())
          .filter(Boolean)
      );
      continue;
    }

    const openBulletContinuation =
      current !== null &&
      current.bullets.length > 0 &&
      !line.isBold &&
      !DATE_RANGE_RE.test(raw) &&
      !/[.!?]$/.test(current.bullets[current.bullets.length - 1]);

    if (openBulletContinuation && current) {
      if (!current.url && lineUrl) current.url = lineUrl;
      current.bullets[current.bullets.length - 1] += ` ${raw}`;
      continue;
    }

    const looksLikeHeader =
      line.isBold ||
      /\s+\|\s+|\s+[–—]\s+/.test(raw) ||
      Boolean(lineUrl && raw.length < 95) ||
      !current;

    if (looksLikeHeader) {
      pushCurrent();
      const { main, period } = splitDateFromLine(
        raw.replace(URL_RE, '').replace(/\(\s*\)/g, '').trim()
      );
      const parts = main
        .split(/\s+\|\s+|\s+[–—]\s+/)
        .map((p) => p.trim())
        .filter(Boolean);

      const title = parts[0] || main || raw;
      const tail = parts.slice(1).join(' | ');
      const stack =
        tail && tail.includes(',')
          ? tail
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean)
          : [];

      current = {
        title,
        summary: stack.length === 0 && tail ? tail : undefined,
        period,
        url: lineUrl,
        stack,
        bullets: [],
      };
      continue;
    }

    if (current) {
      if (!current.url && lineUrl) current.url = lineUrl;
      if (current.bullets.length > 0 && /^[a-z(]/.test(raw)) {
        current.bullets[current.bullets.length - 1] += ` ${raw}`;
      } else {
        current.bullets.push(raw);
      }
    }
  }

  pushCurrent();
  return projects;
}

function parseEducation(lines: ReconstructedLine[]): EducationEntry[] {
  // Rejoin wrapped date ranges across narrow columns (e.g. "2021" + "- 2025" or "2021 -" + "2025").
  const normalizedLines: ReconstructedLine[] = [];
  for (const line of lines) {
    const prev = normalizedLines[normalizedLines.length - 1];
    const text = line.text.trim();
    const prevText = prev?.text.trim() ?? '';
    const wrappedAfterDash =
      Boolean(prev) &&
      /[-–—]$/.test(prevText) &&
      /^(?:Present|Current|(?:19|20)\d{2}|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec))/i.test(
        text
      );
    const wrappedBeforeDash =
      Boolean(prev) &&
      /(?:19|20)\d{2}$/.test(prevText) &&
      /^[-–—]\s*(?:Present|Current|(?:19|20)\d{2}|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec))/i.test(
        text
      );

    if (prev && (wrappedAfterDash || wrappedBeforeDash)) {
      prev.text = `${prevText} ${text}`;
    } else {
      normalizedLines.push({ ...line, text });
    }
  }

  const entries: EducationEntry[] = [];
  let current: EducationEntry | null = null;

  const pushCurrent = () => {
    if (current && current.school) entries.push(current);
    current = null;
  };

  for (const line of normalizedLines) {
    const raw = line.text.replace(BULLET_PREFIX_RE, '').trim();
    if (!raw) continue;

    const scoreMatch = raw.match(
      /\b(?:CGPA|GPA|Percentage|Grade|Score)\s*[:\-]?\s*[\d.]+(?:\s*\/\s*[\d.]+|%)?/i
    );
    const hasDate = DATE_RANGE_RE.test(raw) || SINGLE_DATE_RE.test(raw);
    const hasSchoolWord = /\b(University|Institute|College|School|Academy)\b/i.test(raw);
    const hasDegreeWord =
      /\b(B\.?Tech|B\.?E\.?|M\.?Tech|B\.?Sc|M\.?Sc|BCA|MCA|Bachelor|Master|Diploma|XII|X)\b/i.test(
        raw
      );

    if (
      current &&
      !current.degree &&
      hasDegreeWord &&
      !hasSchoolWord
    ) {
      const { main, period } = splitDateFromLine(raw);
      current.degree = main || raw;
      if (period && !current.period) current.period = period;
      if (scoreMatch && !current.score) current.score = scoreMatch[0].trim();
      continue;
    }

    if ((line.isBold || hasSchoolWord || hasDegreeWord) && (!current || current.degree || hasDate)) {
      pushCurrent();
      const { main, period } = splitDateFromLine(raw);
      const parts = main
        .split(/\s+\|\s+|\s+[–—]\s+/)
        .map((p) => p.trim())
        .filter(Boolean);

      current = {
        school: parts[0] || main || raw,
        degree: parts[1],
        period,
        score: scoreMatch ? scoreMatch[0].trim() : undefined,
        notes: [],
      };
      continue;
    }

    if (current) {
      if (scoreMatch && !current.score) {
        current.score = scoreMatch[0].trim();
        const leftover = raw.replace(scoreMatch[0], '').replace(/^[\s|,-]+/, '').trim();
        if (leftover && !current.degree) current.degree = leftover;
      } else if (/^(?:(?:19|20)\d{2}|Present)$/i.test(raw) && !current.period) {
        current.period = raw;
      } else if (!current.degree) {
        const { main, period } = splitDateFromLine(raw);
        current.degree = main || raw;
        if (period && !current.period) current.period = period;
      } else {
        current.notes.push(raw);
      }
    } else {
      current = {
        school: raw,
        score: scoreMatch ? scoreMatch[0].trim() : undefined,
        notes: [],
      };
    }
  }

  pushCurrent();
  return entries;
}

function parseCertifications(lines: ReconstructedLine[]): CredentialEntry[] {
  const merged = mergeIntoParagraphsAndBullets(lines);
  return merged
    .filter((item) => item.length > 2)
    .map((item, idx) => {
      const { main, period } = splitDateFromLine(item);
      const parts = main
        .split(/\s+\|\s+|\s+[–—]\s+/)
        .map((p) => p.trim())
        .filter(Boolean);
      const isAchievement =
        /\b(winner|won|finalist|hackathon|rank|award|scholarship|olympiad|merit|top\s+\d|dean)\b/i.test(
          item
        );
      const matchingLine = lines[idx];
      const url = matchingLine?.urls.find((u) => !u.startsWith('mailto:'));

      return {
        name: parts[0] || main,
        issuer: parts[1],
        year: period,
        url,
        category: isAchievement ? 'achievement' : 'certification',
      };
    });
}

/**
 * Deterministically parses ordered PDF text lines into a structured PortfolioDocument.
 * Strictly avoids fabricating data when sections or fields are absent in the resume.
 */
export function parseOrderedResume(
  ordered: OrderedDocument,
  fileName: string,
  pageCount: number,
  elapsedMs: number
): PortfolioDocument {
  const headerLines: ReconstructedLine[] = [];
  const buckets: Record<PortfolioSectionKey, ReconstructedLine[]> = {
    about: [],
    experience: [],
    skills: [],
    projects: [],
    education: [],
    certifications: [],
    contact: [],
  };

  let activeSection: PortfolioSectionKey | null = null;

  for (const line of ordered.lines) {
    const match = matchSectionHeading(line.text);
    if (match) {
      activeSection = match.section;
      if (match.inlineBody) {
        buckets[activeSection].push({
          ...line,
          text: match.inlineBody,
          isBold: false,
        });
      }
      continue;
    }

    if (!activeSection) {
      headerLines.push(line);
    } else {
      buckets[activeSection].push(line);
    }
  }

  const { fullName, roleHeadline } = extractNameAndHeadline(headerLines, fileName);
  const contact = extractContactFromLines(
    [...headerLines, ...buckets.contact],
    ordered.embeddedUrls
  );

  const aboutParagraphs = mergeIntoParagraphsAndBullets(buckets.about);
  const aboutMe =
    aboutParagraphs.length > 0 ? aboutParagraphs.join(' ') : undefined;

  const experience = parseExperience(buckets.experience);
  const skills = parseSkills(buckets.skills);
  const projects = parseProjects(buckets.projects);
  const education = parseEducation(buckets.education);
  const certifications = parseCertifications(buckets.certifications);

  const partialDoc = {
    fullName,
    roleHeadline,
    monogram: buildMonogram(fullName),
    aboutMe,
    contact,
    skills,
    experience,
    projects,
    education,
    certifications,
  };

  const { sectionsPresent, sectionsOmitted } = detectSectionPresence(partialDoc);

  return {
    ...partialDoc,
    diagnostics: {
      engine: 'deterministic',
      fileName,
      pages: pageCount,
      layout: ordered.layout,
      sectionsPresent,
      sectionsOmitted,
      elapsedMs,
      linkCount: ordered.embeddedUrls.length,
    },
  };
}
