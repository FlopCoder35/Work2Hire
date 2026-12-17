import {
  Award,
  Briefcase,
  ExternalLink,
  FolderGit2,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  User,
} from 'lucide-react';
import {
  safeHref,
  type PortfolioDocument,
  type PortfolioSectionKey,
} from '../types/portfolio';

const NAV_TITLES: Record<PortfolioSectionKey, string> = {
  about: 'About',
  experience: 'Experience',
  skills: 'Skills',
  projects: 'Projects',
  education: 'Education',
  certifications: 'Credentials',
  contact: 'Contact',
};

interface PortfolioSiteProps {
  portfolio: PortfolioDocument;
  viewport: 'desktop' | 'mobile';
}

export function PortfolioSite({ portfolio, viewport }: PortfolioSiteProps) {
  const isMobilePreview = viewport === 'mobile';
  const presentSet = new Set(portfolio.diagnostics.sectionsPresent);
  const emailHref = safeHref(
    portfolio.contact.email ? `mailto:${portfolio.contact.email}` : undefined
  );
  const phoneHref = safeHref(
    portfolio.contact.phone
      ? `tel:${portfolio.contact.phone.replace(/\s+/g, '')}`
      : undefined
  );

  return (
    <div
      className={`mx-auto transition-all duration-300 ${
        isMobilePreview ? 'max-w-[395px]' : 'max-w-full'
      }`}
    >
      <div
        className={`overflow-hidden border border-stone-200 bg-[#faf9f6] text-slate-900 shadow-lg dark:border-slate-800 dark:bg-[#0d121d] dark:text-slate-100 ${
          isMobilePreview ? 'rounded-[2rem] border-4 border-slate-800 dark:border-slate-700' : 'rounded-3xl'
        }`}
      >
        {/* Portfolio Top Navigation (dynamically filtered to present sections) */}
        <div className="border-b border-stone-200 bg-white/90 px-5 py-4 backdrop-blur-sm sm:px-8 dark:border-slate-800 dark:bg-slate-950/90">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-xs font-extrabold text-white dark:bg-blue-600">
                {portfolio.monogram}
              </span>
              <span className="font-bold tracking-tight text-slate-900 dark:text-white">
                {portfolio.fullName}
              </span>
            </div>

            {!isMobilePreview && (
              <nav
                aria-label="Generated portfolio sections"
                className="hidden flex-wrap items-center gap-4 md:flex"
              >
                {portfolio.diagnostics.sectionsPresent.map((section) => (
                  <a
                    key={section}
                    href={`#portfolio-${section}`}
                    className="text-xs font-semibold text-slate-600 transition hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400"
                  >
                    {NAV_TITLES[section]}
                  </a>
                ))}
              </nav>
            )}
          </div>
        </div>

        <div className={`space-y-10 ${isMobilePreview ? 'p-5' : 'p-6 sm:p-10'}`}>
          {/* Hero Section */}
          <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3 flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
              <span>Portfolio</span>
              {portfolio.contact.location && (
                <span className="inline-flex items-center gap-1 font-medium normal-case tracking-normal text-slate-600 dark:text-slate-300">
                  &middot; <MapPin className="h-3.5 w-3.5" />
                  {portfolio.contact.location}
                </span>
              )}
            </div>

            <h1
              className={`font-extrabold tracking-tight text-slate-900 dark:text-white ${
                isMobilePreview ? 'text-2xl' : 'text-3xl sm:text-4xl'
              }`}
            >
              {portfolio.fullName}
            </h1>

            {portfolio.roleHeadline && (
              <p className="mt-2 text-base font-semibold text-blue-600 sm:text-lg dark:text-blue-400">
                {portfolio.roleHeadline}
              </p>
            )}

            {portfolio.aboutMe && (
              <p className="mt-4 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
                {portfolio.aboutMe}
              </p>
            )}

            {(emailHref || portfolio.contact.links.length > 0) && (
              <div className="mt-6 flex flex-wrap gap-2.5">
                {emailHref && (
                  <a
                    href={emailHref}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    Email Me
                  </a>
                )}
                {portfolio.contact.links.map((link) => {
                  const href = safeHref(link.url);
                  if (!href) return null;
                  return (
                    <a
                      key={href}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-stone-100 px-3.5 py-2 text-xs font-semibold text-slate-800 transition hover:border-blue-400 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:text-blue-400"
                    >
                      {link.label}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  );
                })}
              </div>
            )}
          </section>

          {/* About Me */}
          {presentSet.has('about') && portfolio.aboutMe && (
            <section id="portfolio-about" className="space-y-3">
              <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
                <User className="h-4 w-4" />
                <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                  About Me
                </h2>
              </div>
              <div className="rounded-2xl border border-stone-200 bg-white p-5 text-sm leading-relaxed text-slate-600 shadow-xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                {portfolio.aboutMe}
              </div>
            </section>
          )}

          {/* Work Experience & Internships */}
          {presentSet.has('experience') && portfolio.experience.length > 0 && (
            <section id="portfolio-experience" className="space-y-4">
              <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
                <Briefcase className="h-4 w-4" />
                <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                  Work Experience &amp; Internships
                </h2>
              </div>
              <div className="space-y-3">
                {portfolio.experience.map((item, index) => (
                  <article
                    key={`${item.title}-${index}`}
                    className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-bold text-slate-900 dark:text-white">
                            {item.title}
                          </h3>
                          {item.internship && (
                            <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-bold uppercase text-blue-700 dark:bg-blue-950/70 dark:text-blue-300">
                              Internship
                            </span>
                          )}
                        </div>
                        {item.organization && (
                          <p className="mt-0.5 text-sm font-medium text-slate-600 dark:text-slate-300">
                            {item.organization}
                            {item.location ? ` · ${item.location}` : ''}
                          </p>
                        )}
                      </div>
                      {item.period && (
                        <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          {item.period}
                        </span>
                      )}
                    </div>
                    {item.bullets.length > 0 && (
                      <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-slate-600 dark:text-slate-300">
                        {item.bullets.map((bullet, bIdx) => (
                          <li key={bIdx}>{bullet}</li>
                        ))}
                      </ul>
                    )}
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* Technical & Professional Skills */}
          {presentSet.has('skills') && portfolio.skills.length > 0 && (
            <section id="portfolio-skills" className="space-y-4">
              <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
                <Sparkles className="h-4 w-4" />
                <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                  Technical &amp; Professional Skills
                </h2>
              </div>
              <div
                className={`grid gap-4 ${
                  isMobilePreview ? 'grid-cols-1' : 'sm:grid-cols-2 lg:grid-cols-3'
                }`}
              >
                {portfolio.skills.map((group) => (
                  <div
                    key={group.groupName}
                    className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
                  >
                    <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">
                      {group.groupName}
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {group.skills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Featured Projects */}
          {presentSet.has('projects') && portfolio.projects.length > 0 && (
            <section id="portfolio-projects" className="space-y-4">
              <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
                <FolderGit2 className="h-4 w-4" />
                <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                  Featured Projects
                </h2>
              </div>
              <div
                className={`grid gap-4 ${
                  isMobilePreview ? 'grid-cols-1' : 'md:grid-cols-2'
                }`}
              >
                {portfolio.projects.map((project, index) => {
                  const projectHref = safeHref(project.url);
                  return (
                    <article
                      key={`${project.title}-${index}`}
                      className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-base font-bold text-slate-900 dark:text-white">
                            {project.title}
                          </h3>
                          {projectHref && (
                            <a
                              href={projectHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
                            >
                              View <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                        {project.summary && (
                          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                            {project.summary}
                          </p>
                        )}
                        {project.bullets.length > 0 && (
                          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-slate-600 dark:text-slate-300">
                            {project.bullets.map((b, idx) => (
                              <li key={idx}>{b}</li>
                            ))}
                          </ul>
                        )}
                      </div>

                      {project.stack.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-1.5 pt-2">
                          {project.stack.map((tech) => (
                            <span
                              key={tech}
                              className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {/* Education */}
          {presentSet.has('education') && portfolio.education.length > 0 && (
            <section id="portfolio-education" className="space-y-4">
              <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
                <GraduationCap className="h-4 w-4" />
                <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                  Education
                </h2>
              </div>
              <div className="space-y-3">
                {portfolio.education.map((edu, index) => (
                  <article
                    key={`${edu.school}-${index}`}
                    className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="text-base font-bold text-slate-900 dark:text-white">
                          {edu.school}
                        </h3>
                        {edu.degree && (
                          <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
                            {edu.degree}
                          </p>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {edu.period && (
                          <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                            {edu.period}
                          </span>
                        )}
                        {edu.score && (
                          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                            {edu.score}
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* Certifications & Achievements */}
          {presentSet.has('certifications') &&
            portfolio.certifications.length > 0 && (
              <section id="portfolio-certifications" className="space-y-4">
                <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
                  <Award className="h-4 w-4" />
                  <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                    Certifications &amp; Achievements
                  </h2>
                </div>
                <div
                  className={`grid gap-4 ${
                    isMobilePreview ? 'grid-cols-1' : 'md:grid-cols-2'
                  }`}
                >
                  {portfolio.certifications.map((cred, index) => {
                    const credHref = safeHref(cred.url);
                    return (
                      <article
                        key={`${cred.name}-${index}`}
                        className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
                      >
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <span className="rounded-md bg-stone-100 px-2 py-0.5 text-[11px] font-bold uppercase text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            {cred.category}
                          </span>
                          {cred.year && (
                            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                              {cred.year}
                            </span>
                          )}
                        </div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                          {cred.name}
                        </h3>
                        {cred.issuer && (
                          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                            {cred.issuer}
                          </p>
                        )}
                        {credHref && (
                          <a
                            href={credHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
                          >
                            Verify <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </article>
                    );
                  })}
                </div>
              </section>
            )}

          {/* Contact Information & Links */}
          {presentSet.has('contact') && (
            <section id="portfolio-contact" className="space-y-4">
              <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
                <Mail className="h-4 w-4" />
                <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                  Contact &amp; Links
                </h2>
              </div>
              <div className="flex flex-wrap gap-3 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                {portfolio.contact.email && emailHref && (
                  <a
                    href={emailHref}
                    className="inline-flex items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-xs font-semibold text-slate-800 hover:border-blue-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <Mail className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                    {portfolio.contact.email}
                  </a>
                )}
                {portfolio.contact.phone && phoneHref && (
                  <a
                    href={phoneHref}
                    className="inline-flex items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-xs font-semibold text-slate-800 hover:border-blue-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <Phone className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                    {portfolio.contact.phone}
                  </a>
                )}
                {portfolio.contact.location && (
                  <span className="inline-flex items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    <MapPin className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                    {portfolio.contact.location}
                  </span>
                )}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
