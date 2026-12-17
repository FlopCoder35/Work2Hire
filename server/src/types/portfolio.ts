import { z } from 'zod';

export const PortfolioSectionKeySchema = z.enum([
  'about',
  'skills',
  'experience',
  'projects',
  'education',
  'certifications',
  'contact',
]);

export type PortfolioSectionKey = z.infer<typeof PortfolioSectionKeySchema>;

export const PORTFOLIO_SECTION_ORDER: readonly PortfolioSectionKey[] = [
  'about',
  'experience',
  'skills',
  'projects',
  'education',
  'certifications',
  'contact',
] as const;

export const LinkItemSchema = z.object({
  label: z.string().min(1),
  url: z.string().min(1),
  platform: z.enum(['github', 'linkedin', 'website', 'other']).default('other'),
});

export type LinkItem = z.infer<typeof LinkItemSchema>;

export const ContactDetailsSchema = z.object({
  email: z.string().optional(),
  phone: z.string().optional(),
  location: z.string().optional(),
  links: z.array(LinkItemSchema).default([]),
});

export type ContactDetails = z.infer<typeof ContactDetailsSchema>;

export const SkillGroupSchema = z.object({
  groupName: z.string().min(1),
  skills: z.array(z.string().min(1)).min(1),
});

export type SkillGroup = z.infer<typeof SkillGroupSchema>;

export const ExperienceEntrySchema = z.object({
  title: z.string().min(1),
  organization: z.string().optional(),
  period: z.string().optional(),
  location: z.string().optional(),
  bullets: z.array(z.string().min(1)).default([]),
  internship: z.boolean().default(false),
});

export type ExperienceEntry = z.infer<typeof ExperienceEntrySchema>;

export const ProjectEntrySchema = z.object({
  title: z.string().min(1),
  summary: z.string().optional(),
  period: z.string().optional(),
  url: z.string().optional(),
  stack: z.array(z.string().min(1)).default([]),
  bullets: z.array(z.string().min(1)).default([]),
});

export type ProjectEntry = z.infer<typeof ProjectEntrySchema>;

export const EducationEntrySchema = z.object({
  school: z.string().min(1),
  degree: z.string().optional(),
  period: z.string().optional(),
  score: z.string().optional(),
  location: z.string().optional(),
  notes: z.array(z.string().min(1)).default([]),
});

export type EducationEntry = z.infer<typeof EducationEntrySchema>;

export const CredentialEntrySchema = z.object({
  name: z.string().min(1),
  issuer: z.string().optional(),
  year: z.string().optional(),
  url: z.string().optional(),
  category: z.enum(['certification', 'achievement']).default('certification'),
});

export type CredentialEntry = z.infer<typeof CredentialEntrySchema>;

export const PortfolioDiagnosticsSchema = z.object({
  engine: z.enum(['deterministic', 'ai-enhanced']),
  fileName: z.string().min(1),
  pages: z.number().int().positive(),
  layout: z.enum(['single-column', 'two-column']),
  sectionsPresent: z.array(PortfolioSectionKeySchema),
  sectionsOmitted: z.array(PortfolioSectionKeySchema),
  elapsedMs: z.number().nonnegative().default(0),
  linkCount: z.number().int().nonnegative().default(0),
});

export type PortfolioDiagnostics = z.infer<typeof PortfolioDiagnosticsSchema>;

export const PortfolioDocumentSchema = z.object({
  fullName: z.string().min(1),
  roleHeadline: z.string().optional(),
  monogram: z.string().min(1),
  aboutMe: z.string().optional(),
  contact: ContactDetailsSchema.default({ links: [] }),
  skills: z.array(SkillGroupSchema).default([]),
  experience: z.array(ExperienceEntrySchema).default([]),
  projects: z.array(ProjectEntrySchema).default([]),
  education: z.array(EducationEntrySchema).default([]),
  certifications: z.array(CredentialEntrySchema).default([]),
  diagnostics: PortfolioDiagnosticsSchema,
});

export type PortfolioDocument = z.infer<typeof PortfolioDocumentSchema>;

export interface PortfolioResultPayload {
  id: string;
  portfolio: PortfolioDocument;
  standalonePath: string;
  downloadPath: string;
}

/**
 * Allows only safe web, email, and telephone protocols to prevent XSS payloads
 * embedded inside untrusted PDFs from reaching rendered links.
 */
export function cleanSafeUrl(rawUrl: string | undefined | null): string | undefined {
  if (!rawUrl) return undefined;
  const trimmed = rawUrl.trim();
  if (!trimmed) return undefined;

  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('data:') ||
    lower.startsWith('vbscript:')
  ) {
    return undefined;
  }

  let candidate = trimmed;
  if (!/^[a-zA-Z][a-zA-Z\d+.-]*:/.test(candidate)) {
    if (candidate.includes('@') && !candidate.includes('/')) {
      candidate = `mailto:${candidate}`;
    } else if (/^[\w.-]+\.[a-z]{2,}(\/.*)?$/i.test(candidate)) {
      candidate = `https://${candidate}`;
    } else {
      return undefined;
    }
  }

  try {
    const parsed = new URL(candidate);
    if (!['http:', 'https:', 'mailto:', 'tel:'].includes(parsed.protocol)) {
      return undefined;
    }
    return parsed.toString();
  } catch {
    return undefined;
  }
}

/**
 * Determines which portfolio sections contain genuine extracted data so missing
 * sections are omitted gracefully without empty shells or placeholder copy.
 */
export function detectSectionPresence(
  doc: Omit<PortfolioDocument, 'diagnostics'>
): {
  sectionsPresent: PortfolioSectionKey[];
  sectionsOmitted: PortfolioSectionKey[];
} {
  const hasContact = Boolean(
    doc.contact.email ||
      doc.contact.phone ||
      doc.contact.location ||
      doc.contact.links.length > 0
  );

  const checks: Record<PortfolioSectionKey, boolean> = {
    about: Boolean(doc.aboutMe && doc.aboutMe.trim().length > 0),
    experience: doc.experience.length > 0,
    skills: doc.skills.some((group) => group.skills.length > 0),
    projects: doc.projects.length > 0,
    education: doc.education.length > 0,
    certifications: doc.certifications.length > 0,
    contact: hasContact,
  };

  const sectionsPresent = PORTFOLIO_SECTION_ORDER.filter((key) => checks[key]);
  const sectionsOmitted = PORTFOLIO_SECTION_ORDER.filter((key) => !checks[key]);
  return { sectionsPresent, sectionsOmitted };
}

export function buildMonogram(fullName: string): string {
  const words = fullName
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0) return 'FC';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
}

export function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function safeFileSlug(name: string): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${slug || 'developer'}-portfolio.html`;
}
