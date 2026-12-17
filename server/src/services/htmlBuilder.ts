import {
  cleanSafeUrl,
  escapeHtml,
  type PortfolioDocument,
  type PortfolioSectionKey,
} from '../types/portfolio.js';

const SECTION_LABELS: Record<PortfolioSectionKey, string> = {
  about: 'About',
  experience: 'Experience',
  skills: 'Skills',
  projects: 'Projects',
  education: 'Education',
  certifications: 'Credentials',
  contact: 'Contact',
};

function renderNavbar(portfolio: PortfolioDocument): string {
  const navLinks = portfolio.diagnostics.sectionsPresent
    .map(
      (section) =>
        `<a class="nav-link" href="#${section}">${escapeHtml(SECTION_LABELS[section])}</a>`
    )
    .join('');

  return `
    <header class="site-header">
      <div class="container header-inner">
        <a class="brand" href="#top" aria-label="Scroll to top">
          <span class="monogram">${escapeHtml(portfolio.monogram)}</span>
          <span class="brand-name">${escapeHtml(portfolio.fullName)}</span>
        </a>
        <nav class="nav-menu" aria-label="Portfolio sections">
          ${navLinks}
        </nav>
        <button id="theme-toggle" class="theme-btn" type="button" aria-label="Toggle color theme">
          <span id="theme-label">Dark</span>
        </button>
      </div>
    </header>
  `;
}

function renderHero(portfolio: PortfolioDocument): string {
  const emailHref = cleanSafeUrl(
    portfolio.contact.email ? `mailto:${portfolio.contact.email}` : undefined
  );
  const socialLinks = portfolio.contact.links
    .map((item) => {
      const safe = cleanSafeUrl(item.url);
      if (!safe) return '';
      return `<a class="pill-link" href="${escapeHtml(safe)}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.label)} &#8599;</a>`;
    })
    .filter(Boolean)
    .join('');

  return `
    <section id="top" class="hero">
      <div class="hero-card">
        <div class="hero-meta-row">
          <span class="status-dot"></span>
          <span>Digital Portfolio</span>
          ${
            portfolio.contact.location
              ? `<span class="meta-sep">&middot;</span><span>${escapeHtml(portfolio.contact.location)}</span>`
              : ''
          }
        </div>
        <h1 class="hero-name">${escapeHtml(portfolio.fullName)}</h1>
        ${
          portfolio.roleHeadline
            ? `<p class="hero-role">${escapeHtml(portfolio.roleHeadline)}</p>`
            : ''
        }
        ${
          portfolio.aboutMe
            ? `<p class="hero-summary">${escapeHtml(portfolio.aboutMe)}</p>`
            : ''
        }
        <div class="hero-actions">
          ${
            emailHref
              ? `<a class="primary-btn" href="${escapeHtml(emailHref)}">Email Me</a>`
              : ''
          }
          ${socialLinks}
        </div>
      </div>
    </section>
  `;
}

function renderSection(
  key: PortfolioSectionKey,
  portfolio: PortfolioDocument
): string {
  switch (key) {
    case 'about':
      if (!portfolio.aboutMe) return '';
      return `
        <section id="about" class="section-block">
          <div class="section-head">
            <span class="section-tag">01</span>
            <h2>About Me</h2>
          </div>
          <div class="surface-card">
            <p class="prose">${escapeHtml(portfolio.aboutMe)}</p>
          </div>
        </section>
      `;

    case 'experience':
      if (portfolio.experience.length === 0) return '';
      return `
        <section id="experience" class="section-block">
          <div class="section-head">
            <span class="section-tag">Experience</span>
            <h2>Work Experience &amp; Internships</h2>
          </div>
          <div class="timeline-list">
            ${portfolio.experience
              .map(
                (item) => `
              <article class="surface-card timeline-item">
                <div class="item-top">
                  <div>
                    <h3 class="item-title">
                      ${escapeHtml(item.title)}
                      ${item.internship ? '<span class="badge">Internship</span>' : ''}
                    </h3>
                    ${
                      item.organization
                        ? `<p class="item-sub">${escapeHtml(item.organization)}${
                            item.location ? ` &middot; ${escapeHtml(item.location)}` : ''
                          }</p>`
                        : ''
                    }
                  </div>
                  ${
                    item.period
                      ? `<span class="period-chip">${escapeHtml(item.period)}</span>`
                      : ''
                  }
                </div>
                ${
                  item.bullets.length > 0
                    ? `<ul class="bullet-list">${item.bullets
                        .map((b) => `<li>${escapeHtml(b)}</li>`)
                        .join('')}</ul>`
                    : ''
                }
              </article>
            `
              )
              .join('')}
          </div>
        </section>
      `;

    case 'skills':
      if (portfolio.skills.length === 0) return '';
      return `
        <section id="skills" class="section-block">
          <div class="section-head">
            <span class="section-tag">Capabilities</span>
            <h2>Technical &amp; Professional Skills</h2>
          </div>
          <div class="skills-grid">
            ${portfolio.skills
              .map(
                (group) => `
              <div class="surface-card skill-card">
                <h3 class="skill-group-title">${escapeHtml(group.groupName)}</h3>
                <div class="tag-wrap">
                  ${group.skills
                    .map((skill) => `<span class="skill-tag">${escapeHtml(skill)}</span>`)
                    .join('')}
                </div>
              </div>
            `
              )
              .join('')}
          </div>
        </section>
      `;

    case 'projects':
      if (portfolio.projects.length === 0) return '';
      return `
        <section id="projects" class="section-block">
          <div class="section-head">
            <span class="section-tag">Selected Work</span>
            <h2>Featured Projects</h2>
          </div>
          <div class="bento-grid">
            ${portfolio.projects
              .map((project) => {
                const safeUrl = cleanSafeUrl(project.url);
                return `
                <article class="surface-card project-card">
                  <div class="item-top">
                    <h3 class="item-title">${escapeHtml(project.title)}</h3>
                    ${
                      safeUrl
                        ? `<a class="ext-link" href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer">View &#8599;</a>`
                        : project.period
                        ? `<span class="period-chip">${escapeHtml(project.period)}</span>`
                        : ''
                    }
                  </div>
                  ${
                    project.summary
                      ? `<p class="item-sub">${escapeHtml(project.summary)}</p>`
                      : ''
                  }
                  ${
                    project.bullets.length > 0
                      ? `<ul class="bullet-list">${project.bullets
                          .map((b) => `<li>${escapeHtml(b)}</li>`)
                          .join('')}</ul>`
                      : ''
                  }
                  ${
                    project.stack.length > 0
                      ? `<div class="tag-wrap project-stack">${project.stack
                          .map((tech) => `<span class="stack-tag">${escapeHtml(tech)}</span>`)
                          .join('')}</div>`
                      : ''
                  }
                </article>
              `;
              })
              .join('')}
          </div>
        </section>
      `;

    case 'education':
      if (portfolio.education.length === 0) return '';
      return `
        <section id="education" class="section-block">
          <div class="section-head">
            <span class="section-tag">Academic</span>
            <h2>Education</h2>
          </div>
          <div class="timeline-list">
            ${portfolio.education
              .map(
                (edu) => `
              <article class="surface-card">
                <div class="item-top">
                  <div>
                    <h3 class="item-title">${escapeHtml(edu.school)}</h3>
                    ${
                      edu.degree
                        ? `<p class="item-sub">${escapeHtml(edu.degree)}</p>`
                        : ''
                    }
                  </div>
                  <div class="edu-right">
                    ${
                      edu.period
                        ? `<span class="period-chip">${escapeHtml(edu.period)}</span>`
                        : ''
                    }
                    ${
                      edu.score
                        ? `<span class="score-chip">${escapeHtml(edu.score)}</span>`
                        : ''
                    }
                  </div>
                </div>
                ${
                  edu.notes.length > 0
                    ? `<ul class="bullet-list">${edu.notes
                        .map((n) => `<li>${escapeHtml(n)}</li>`)
                        .join('')}</ul>`
                    : ''
                }
              </article>
            `
              )
              .join('')}
          </div>
        </section>
      `;

    case 'certifications':
      if (portfolio.certifications.length === 0) return '';
      return `
        <section id="certifications" class="section-block">
          <div class="section-head">
            <span class="section-tag">Recognition</span>
            <h2>Certifications &amp; Achievements</h2>
          </div>
          <div class="bento-grid">
            ${portfolio.certifications
              .map((cred) => {
                const safeUrl = cleanSafeUrl(cred.url);
                return `
                <article class="surface-card cred-card">
                  <div class="item-top">
                    <span class="badge">${
                      cred.category === 'achievement' ? 'Achievement' : 'Certification'
                    }</span>
                    ${
                      cred.year
                        ? `<span class="period-chip">${escapeHtml(cred.year)}</span>`
                        : ''
                    }
                  </div>
                  <h3 class="item-title">${escapeHtml(cred.name)}</h3>
                  ${
                    cred.issuer
                      ? `<p class="item-sub">${escapeHtml(cred.issuer)}</p>`
                      : ''
                  }
                  ${
                    safeUrl
                      ? `<a class="ext-link" href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer">Verify Credential &#8599;</a>`
                      : ''
                  }
                </article>
              `;
              })
              .join('')}
          </div>
        </section>
      `;

    case 'contact': {
      const emailHref = cleanSafeUrl(
        portfolio.contact.email ? `mailto:${portfolio.contact.email}` : undefined
      );
      const phoneHref = cleanSafeUrl(
        portfolio.contact.phone
          ? `tel:${portfolio.contact.phone.replace(/\s+/g, '')}`
          : undefined
      );
      return `
        <section id="contact" class="section-block">
          <div class="section-head">
            <span class="section-tag">Connect</span>
            <h2>Contact &amp; Links</h2>
          </div>
          <div class="surface-card contact-box">
            <div class="contact-items">
              ${
                portfolio.contact.email && emailHref
                  ? `<a class="contact-chip" href="${escapeHtml(emailHref)}">${escapeHtml(portfolio.contact.email)}</a>`
                  : ''
              }
              ${
                portfolio.contact.phone && phoneHref
                  ? `<a class="contact-chip" href="${escapeHtml(phoneHref)}">${escapeHtml(portfolio.contact.phone)}</a>`
                  : ''
              }
              ${
                portfolio.contact.location
                  ? `<span class="contact-chip">${escapeHtml(portfolio.contact.location)}</span>`
                  : ''
              }
            </div>
            ${
              portfolio.contact.links.length > 0
                ? `<div class="hero-actions">${portfolio.contact.links
                    .map((link) => {
                      const safe = cleanSafeUrl(link.url);
                      if (!safe) return '';
                      return `<a class="pill-link" href="${escapeHtml(safe)}" target="_blank" rel="noopener noreferrer">${escapeHtml(link.label)} &#8599;</a>`;
                    })
                    .filter(Boolean)
                    .join('')}</div>`
                : ''
            }
          </div>
        </section>
      `;
    }
  }
}

/**
 * Compiles a self-contained, responsive static HTML5 portfolio page with zero
 * external network dependencies and strict HTML escaping.
 */
export function buildStaticPortfolioHtml(portfolio: PortfolioDocument): string {
  const renderedSections = portfolio.diagnostics.sectionsPresent
    .map((key) => renderSection(key, portfolio))
    .filter(Boolean)
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(portfolio.fullName)}${
    portfolio.roleHeadline ? ` — ${escapeHtml(portfolio.roleHeadline)}` : ''
  }</title>
  <style>
    :root {
      --bg: #f8f7f4;
      --surface: #ffffff;
      --surface-muted: #f1efe9;
      --text: #111827;
      --text-muted: #4b5563;
      --border: #e5e2da;
      --accent: #2563eb;
      --accent-soft: #dbeafe;
      --accent-ink: #1e40af;
      --shadow: 0 1px 3px rgba(15, 23, 42, 0.06);
    }
    html[data-theme="dark"] {
      --bg: #0b0f17;
      --surface: #131926;
      --surface-muted: #1b2436;
      --text: #f3f4f6;
      --text-muted: #9ca3af;
      --border: #243047;
      --accent: #60a5fa;
      --accent-soft: rgba(59, 130, 246, 0.16);
      --accent-ink: #bfdbfe;
      --shadow: 0 2px 8px rgba(0, 0, 0, 0.35);
    }
    *, *::before, *::after { box-sizing: border-box; }
    html { scroll-behavior: smooth; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.6;
      -webkit-font-smoothing: antialiased;
    }
    .skip-link {
      position: absolute;
      left: -9999px;
      top: 0;
      background: var(--accent);
      color: #fff;
      padding: 8px 14px;
      z-index: 100;
    }
    .skip-link:focus { left: 12px; top: 12px; border-radius: 8px; }
    .container { max-width: 1020px; margin: 0 auto; padding: 0 20px; }
    .site-header {
      position: sticky;
      top: 0;
      z-index: 20;
      backdrop-filter: blur(10px);
      background: color-mix(in srgb, var(--bg) 86%, transparent);
      border-bottom: 1px solid var(--border);
    }
    .header-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      min-height: 64px;
    }
    .brand {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      text-decoration: none;
      color: var(--text);
      font-weight: 700;
      letter-spacing: -0.02em;
    }
    .monogram {
      width: 34px;
      height: 34px;
      border-radius: 10px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: var(--text);
      color: var(--bg);
      font-size: 0.85rem;
      font-weight: 800;
    }
    .nav-menu { display: flex; flex-wrap: wrap; gap: 16px; }
    .nav-link {
      color: var(--text-muted);
      text-decoration: none;
      font-size: 0.9rem;
      font-weight: 500;
    }
    .nav-link:hover { color: var(--accent); }
    .theme-btn {
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--text);
      border-radius: 999px;
      padding: 6px 14px;
      font-size: 0.82rem;
      font-weight: 600;
      cursor: pointer;
    }
    main { padding: 36px 0 64px; }
    .hero { margin-bottom: 40px; }
    .hero-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 20px;
      padding: 36px;
      box-shadow: var(--shadow);
    }
    .hero-meta-row {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 0.82rem;
      font-weight: 600;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.06em;
      margin-bottom: 12px;
    }
    .status-dot {
      width: 8px;
      height: 8px;
      border-radius: 999px;
      background: #10b981;
    }
    .hero-name {
      margin: 0;
      font-size: clamp(2rem, 4.2vw, 3.1rem);
      line-height: 1.1;
      letter-spacing: -0.03em;
    }
    .hero-role {
      margin: 10px 0 0;
      font-size: 1.15rem;
      font-weight: 600;
      color: var(--accent);
    }
    .hero-summary {
      margin: 16px 0 0;
      max-width: 68ch;
      color: var(--text-muted);
    }
    .hero-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin-top: 22px;
    }
    .primary-btn {
      background: var(--accent);
      color: #ffffff;
      text-decoration: none;
      padding: 9px 18px;
      border-radius: 10px;
      font-weight: 600;
      font-size: 0.9rem;
    }
    .pill-link {
      border: 1px solid var(--border);
      background: var(--surface-muted);
      color: var(--text);
      text-decoration: none;
      padding: 8px 14px;
      border-radius: 10px;
      font-weight: 500;
      font-size: 0.88rem;
    }
    .pill-link:hover { border-color: var(--accent); color: var(--accent); }
    .section-block { margin-top: 42px; scroll-margin-top: 84px; }
    .section-head { margin-bottom: 16px; }
    .section-tag {
      display: inline-block;
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--accent);
    }
    .section-head h2 {
      margin: 4px 0 0;
      font-size: 1.45rem;
      letter-spacing: -0.02em;
    }
    .surface-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 22px;
      box-shadow: var(--shadow);
    }
    .prose { margin: 0; color: var(--text-muted); }
    .timeline-list { display: grid; gap: 16px; }
    .skills-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 16px;
    }
    .bento-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 16px;
    }
    .item-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
      flex-wrap: wrap;
    }
    .item-title {
      margin: 0;
      font-size: 1.08rem;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .item-sub { margin: 4px 0 0; color: var(--text-muted); font-size: 0.94rem; }
    .skill-group-title { margin: 0 0 12px; font-size: 0.98rem; font-weight: 700; }
    .period-chip, .score-chip {
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--text-muted);
      background: var(--surface-muted);
      padding: 4px 10px;
      border-radius: 999px;
      white-space: nowrap;
    }
    .edu-right { display: flex; flex-wrap: wrap; gap: 8px; }
    .badge {
      font-size: 0.72rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      background: var(--accent-soft);
      color: var(--accent-ink);
      padding: 3px 8px;
      border-radius: 6px;
    }
    .bullet-list {
      margin: 12px 0 0;
      padding-left: 18px;
      color: var(--text-muted);
      display: grid;
      gap: 6px;
      font-size: 0.94rem;
    }
    .tag-wrap { display: flex; flex-wrap: wrap; gap: 8px; }
    .project-stack { margin-top: 14px; }
    .skill-tag, .stack-tag {
      background: var(--surface-muted);
      border: 1px solid var(--border);
      padding: 4px 10px;
      border-radius: 8px;
      font-size: 0.82rem;
      font-weight: 500;
    }
    .ext-link {
      color: var(--accent);
      text-decoration: none;
      font-size: 0.86rem;
      font-weight: 600;
      white-space: nowrap;
    }
    .cred-card { display: grid; gap: 8px; align-content: start; }
    .contact-box { display: grid; gap: 14px; }
    .contact-items { display: flex; flex-wrap: wrap; gap: 10px; }
    .contact-chip {
      background: var(--surface-muted);
      border: 1px solid var(--border);
      color: var(--text);
      text-decoration: none;
      padding: 8px 14px;
      border-radius: 10px;
      font-size: 0.9rem;
    }
    .site-footer {
      border-top: 1px solid var(--border);
      padding: 24px 0 40px;
      color: var(--text-muted);
      font-size: 0.85rem;
      text-align: center;
    }
    @media (max-width: 720px) {
      .nav-menu { display: none; }
      .hero-card { padding: 24px; }
      .surface-card { padding: 18px; }
    }
  </style>
</head>
<body>
  <a class="skip-link" href="#main-content">Skip to content</a>
  ${renderNavbar(portfolio)}
  <main id="main-content" class="container">
    ${renderHero(portfolio)}
    ${renderedSections}
  </main>
  <footer class="site-footer">
    <div class="container">
      Built from resume with FolioCraft &middot; ${escapeHtml(portfolio.fullName)}
    </div>
  </footer>
  <script>
    (function () {
      var btn = document.getElementById('theme-toggle');
      var label = document.getElementById('theme-label');
      var root = document.documentElement;
      function apply(mode) {
        root.setAttribute('data-theme', mode);
        if (label) label.textContent = mode === 'dark' ? 'Light' : 'Dark';
      }
      var saved = null;
      try { saved = localStorage.getItem('foliocraft-theme'); } catch (e) {}
      apply(saved === 'dark' ? 'dark' : 'light');
      if (btn) {
        btn.addEventListener('click', function () {
          var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
          apply(next);
          try { localStorage.setItem('foliocraft-theme', next); } catch (e) {}
        });
      }
    })();
  </script>
</body>
</html>`;
}
