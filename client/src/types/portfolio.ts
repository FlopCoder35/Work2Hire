export type PortfolioSectionKey =
  | 'about'
  | 'experience'
  | 'skills'
  | 'projects'
  | 'education'
  | 'certifications'
  | 'contact';

export interface LinkItem {
  label: string;
  url: string;
  platform: 'github' | 'linkedin' | 'website' | 'other';
}

export interface ContactDetails {
  email?: string;
  phone?: string;
  location?: string;
  links: LinkItem[];
}

export interface SkillGroup {
  groupName: string;
  skills: string[];
}

export interface ExperienceEntry {
  title: string;
  organization?: string;
  period?: string;
  location?: string;
  bullets: string[];
  internship: boolean;
}

export interface ProjectEntry {
  title: string;
  summary?: string;
  period?: string;
  url?: string;
  stack: string[];
  bullets: string[];
}

export interface EducationEntry {
  school: string;
  degree?: string;
  period?: string;
  score?: string;
  location?: string;
  notes: string[];
}

export interface CredentialEntry {
  name: string;
  issuer?: string;
  year?: string;
  url?: string;
  category: 'certification' | 'achievement';
}

export interface PortfolioDiagnostics {
  engine: 'deterministic' | 'ai-enhanced';
  fileName: string;
  pages: number;
  layout: 'single-column' | 'two-column';
  sectionsPresent: PortfolioSectionKey[];
  sectionsOmitted: PortfolioSectionKey[];
  elapsedMs: number;
  linkCount: number;
}

export interface PortfolioDocument {
  fullName: string;
  roleHeadline?: string;
  monogram: string;
  aboutMe?: string;
  contact: ContactDetails;
  skills: SkillGroup[];
  experience: ExperienceEntry[];
  projects: ProjectEntry[];
  education: EducationEntry[];
  certifications: CredentialEntry[];
  diagnostics: PortfolioDiagnostics;
}

export interface PortfolioResultPayload {
  id: string;
  portfolio: PortfolioDocument;
  standalonePath: string;
  downloadPath: string;
}

export interface DemoResumeMeta {
  slug: string;
  name: string;
  headline: string;
  description: string;
  layoutBadge: string;
}

export interface HealthInfo {
  status: string;
  parserMode: string;
  maxFileMb: number;
  storedCount: number;
}

export function safeHref(rawUrl: string | undefined | null): string | undefined {
  if (!rawUrl) return undefined;
  try {
    const parsed = new URL(rawUrl);
    if (['http:', 'https:', 'mailto:', 'tel:'].includes(parsed.protocol)) {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}
