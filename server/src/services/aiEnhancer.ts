import { z } from 'zod';
import { appConfig, isAiConfigured } from '../config.js';
import {
  buildMonogram,
  cleanSafeUrl,
  detectSectionPresence,
  type PortfolioDocument,
} from '../types/portfolio.js';

const AiPatchSchema = z.object({
  fullName: z.string().min(1).optional(),
  roleHeadline: z.string().optional(),
  aboutMe: z.string().optional(),
  skills: z
    .array(
      z.object({
        groupName: z.string().min(1),
        skills: z.array(z.string().min(1)).min(1),
      })
    )
    .optional(),
  experience: z
    .array(
      z.object({
        title: z.string().min(1),
        organization: z.string().optional(),
        period: z.string().optional(),
        location: z.string().optional(),
        bullets: z.array(z.string().min(1)).default([]),
        internship: z.boolean().default(false),
      })
    )
    .optional(),
  projects: z
    .array(
      z.object({
        title: z.string().min(1),
        summary: z.string().optional(),
        period: z.string().optional(),
        url: z.string().optional(),
        stack: z.array(z.string().min(1)).default([]),
        bullets: z.array(z.string().min(1)).default([]),
      })
    )
    .optional(),
  education: z
    .array(
      z.object({
        school: z.string().min(1),
        degree: z.string().optional(),
        period: z.string().optional(),
        score: z.string().optional(),
        location: z.string().optional(),
        notes: z.array(z.string().min(1)).default([]),
      })
    )
    .optional(),
  certifications: z
    .array(
      z.object({
        name: z.string().min(1),
        issuer: z.string().optional(),
        year: z.string().optional(),
        url: z.string().optional(),
        category: z.enum(['certification', 'achievement']).default('certification'),
      })
    )
    .optional(),
});

function buildPrompt(rawText: string, baseline: PortfolioDocument): string {
  return [
    'You are cleaning parsed resume data into strict JSON.',
    'RULES:',
    '1. Only extract facts explicitly present in the resume text below.',
    '2. NEVER invent companies, dates, skills, bios, certifications, or URLs.',
    '3. If a section is absent in the resume, leave its array empty or omit the optional string.',
    '4. Return ONLY valid JSON matching the keys: fullName, roleHeadline, aboutMe, skills, experience, projects, education, certifications.',
    '',
    'Baseline deterministic draft:',
    JSON.stringify({
      fullName: baseline.fullName,
      roleHeadline: baseline.roleHeadline,
      aboutMe: baseline.aboutMe,
      skills: baseline.skills,
      experience: baseline.experience,
      projects: baseline.projects,
      education: baseline.education,
      certifications: baseline.certifications,
    }),
    '',
    'Raw resume text:',
    rawText.slice(0, 12000),
  ].join('\n');
}

async function callGemini(prompt: string): Promise<string | null> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    appConfig.geminiModel
  )}:generateContent?key=${encodeURIComponent(appConfig.geminiApiKey)}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.1,
        responseMimeType: 'application/json',
      },
    }),
    signal: AbortSignal.timeout(12000),
  });

  if (!response.ok) return null;
  const data = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  return data.candidates?.[0]?.content?.parts?.[0]?.text ?? null;
}

async function callOpenAi(prompt: string): Promise<string | null> {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${appConfig.openaiApiKey}`,
    },
    body: JSON.stringify({
      model: appConfig.openaiModel,
      temperature: 0.1,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: 'Extract strictly factual JSON from resume text without hallucinating.',
        },
        { role: 'user', content: prompt },
      ],
    }),
    signal: AbortSignal.timeout(12000),
  });

  if (!response.ok) return null;
  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  return data.choices?.[0]?.message?.content ?? null;
}

/**
 * Optionally refines deterministic extraction via Gemini or OpenAI when configured.
 * Automatically falls back to the deterministic result on network or schema failure.
 */
export async function refineWithOptionalAi(
  rawText: string,
  baseline: PortfolioDocument
): Promise<PortfolioDocument> {
  if (!isAiConfigured()) {
    return baseline;
  }

  try {
    const prompt = buildPrompt(rawText, baseline);
    const rawJson =
      appConfig.aiProvider === 'gemini'
        ? await callGemini(prompt)
        : await callOpenAi(prompt);

    if (!rawJson) return baseline;

    const cleaned = rawJson.replace(/^```json\s*|\s*```$/g, '').trim();
    const parsed = AiPatchSchema.safeParse(JSON.parse(cleaned));
    if (!parsed.success) return baseline;

    const patch = parsed.data;
    const fullName = patch.fullName?.trim() || baseline.fullName;

    const mergedBase = {
      fullName,
      roleHeadline: patch.roleHeadline?.trim() || baseline.roleHeadline,
      monogram: buildMonogram(fullName),
      aboutMe: patch.aboutMe?.trim() || baseline.aboutMe,
      contact: baseline.contact,
      skills: patch.skills && patch.skills.length > 0 ? patch.skills : baseline.skills,
      experience:
        patch.experience && patch.experience.length > 0
          ? patch.experience
          : baseline.experience,
      projects:
        patch.projects && patch.projects.length > 0
          ? patch.projects.map((p) => ({ ...p, url: cleanSafeUrl(p.url) }))
          : baseline.projects,
      education:
        patch.education && patch.education.length > 0
          ? patch.education
          : baseline.education,
      certifications:
        patch.certifications && patch.certifications.length > 0
          ? patch.certifications.map((c) => ({ ...c, url: cleanSafeUrl(c.url) }))
          : baseline.certifications,
    };

    const visibility = detectSectionPresence(mergedBase);
    return {
      ...mergedBase,
      diagnostics: {
        ...baseline.diagnostics,
        engine: 'ai-enhanced',
        sectionsPresent: visibility.sectionsPresent,
        sectionsOmitted: visibility.sectionsOmitted,
      },
    };
  } catch {
    return baseline;
  }
}
