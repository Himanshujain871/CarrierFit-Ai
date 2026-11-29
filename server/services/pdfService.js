/**
 * server/services/pdfService.js
 * Generates PDF from resume content using Puppeteer.
 * Renders an HTML template in a headless browser and exports to PDF buffer.
 */
const puppeteer = require('puppeteer');
const logger = require('../utils/logger');
const AppError = require('../utils/AppError');

// ─── HTML Templates ───────────────────────────────────────────────────────────

/**
 * Build a full HTML resume page for a given template.
 * @param {object} content - Resume content object
 * @param {'modern'|'classic'|'minimal'} template
 * @returns {string} Full HTML string
 */
const buildHTML = (content, template) => {
  const styles = getStyles(template);
  const body = buildBody(content, template);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${content.name || 'Resume'}</title>
  <style>${styles}</style>
</head>
<body>${body}</body>
</html>`;
};

// ─── Style Sheets per Template ────────────────────────────────────────────────
const getStyles = (template) => {
  const base = `
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Arial', sans-serif; font-size: 10pt; color: #1a1a1a; line-height: 1.4; }
    .page { padding: 20mm 18mm; max-width: 210mm; margin: 0 auto; }
    h1 { font-size: 22pt; }
    h2 { font-size: 12pt; text-transform: uppercase; letter-spacing: 1px; }
    h3 { font-size: 10.5pt; }
    ul { padding-left: 16px; }
    li { margin-bottom: 2px; }
    .section { margin-bottom: 14px; }
    .section-title { border-bottom: 1.5px solid currentColor; padding-bottom: 3px; margin-bottom: 8px; }
    .entry-header { display: flex; justify-content: space-between; align-items: flex-start; }
    .date { font-size: 9pt; color: #555; white-space: nowrap; }
    .skills-list { display: flex; flex-wrap: wrap; gap: 6px; }
    .skill-tag { padding: 2px 8px; border-radius: 3px; font-size: 9pt; }
    a { color: inherit; text-decoration: none; }
    .contact-row { display: flex; flex-wrap: wrap; gap: 12px; font-size: 9pt; margin-top: 4px; }
  `;

  const themes = {
    modern: `
      ${base}
      body { color: #1e293b; }
      .name { color: #4f46e5; }
      .section-title { color: #4f46e5; border-color: #4f46e5; }
      .skill-tag { background: #ede9fe; color: #4f46e5; }
      .entry-company { color: #6366f1; font-weight: 600; }
    `,
    classic: `
      ${base}
      body { color: #111; }
      .name { color: #000; }
      .section-title { color: #222; border-color: #222; }
      .skill-tag { background: #f0f0f0; color: #333; }
      .entry-company { font-weight: 700; }
    `,
    minimal: `
      ${base}
      body { color: #333; font-family: 'Georgia', serif; }
      .name { font-size: 20pt; color: #111; }
      .section-title { color: #333; border-color: #ccc; border-width: 1px; font-style: italic; }
      .skill-tag { background: transparent; border: 1px solid #ccc; color: #555; }
      .entry-company { font-style: italic; }
    `,
  };

  return themes[template] || themes.modern;
};

// ─── HTML Body Builder ────────────────────────────────────────────────────────
const buildBody = (c, _template) => {
  const esc = (s) => (s ? String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') : '');

  const contactItems = [
    c.contact?.email && `<span>✉ ${esc(c.contact.email)}</span>`,
    c.contact?.phone && `<span>📱 ${esc(c.contact.phone)}</span>`,
    c.contact?.location && `<span>📍 ${esc(c.contact.location)}</span>`,
    c.contact?.linkedin && `<a href="${esc(c.contact.linkedin)}">LinkedIn</a>`,
    c.contact?.github && `<a href="${esc(c.contact.github)}">GitHub</a>`,
    c.contact?.portfolio && `<a href="${esc(c.contact.portfolio)}">Portfolio</a>`,
  ].filter(Boolean);

  const experienceHTML = (c.experience || []).map((exp) => `
    <div style="margin-bottom:10px">
      <div class="entry-header">
        <div>
          <h3>${esc(exp.title)}</h3>
          <span class="entry-company">${esc(exp.company)}</span>
          ${exp.location ? ` · <span style="color:#666">${esc(exp.location)}</span>` : ''}
        </div>
        <span class="date">${esc(exp.startDate)} – ${exp.current ? 'Present' : esc(exp.endDate)}</span>
      </div>
      <ul>${(exp.bullets || []).map((b) => `<li>${esc(b)}</li>`).join('')}</ul>
    </div>
  `).join('');

  const educationHTML = (c.education || []).map((edu) => `
    <div style="margin-bottom:8px">
      <div class="entry-header">
        <div>
          <h3>${esc(edu.degree)} in ${esc(edu.field)}</h3>
          <span class="entry-company">${esc(edu.institution)}</span>
          ${edu.grade ? ` · <span>${esc(edu.grade)}</span>` : ''}
        </div>
        <span class="date">${esc(edu.startDate)} – ${esc(edu.endDate)}</span>
      </div>
    </div>
  `).join('');

  const projectsHTML = (c.projects || []).map((p) => `
    <div style="margin-bottom:8px">
      <div class="entry-header">
        <h3>${esc(p.name)}${p.link ? ` <a href="${esc(p.link)}" style="font-size:8pt">↗</a>` : ''}</h3>
        <span style="font-size:8pt;color:#666">${(p.techStack || []).join(', ')}</span>
      </div>
      <p style="margin:2px 0 4px">${esc(p.description)}</p>
      ${p.highlights?.length ? `<ul>${p.highlights.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>` : ''}
    </div>
  `).join('');

  const certsHTML = (c.certifications || []).map((cert) => `
    <div style="display:flex;justify-content:space-between;margin-bottom:4px">
      <span><strong>${esc(cert.name)}</strong> · ${esc(cert.issuer)}</span>
      <span class="date">${esc(cert.date) || ''}</span>
    </div>
  `).join('');

  return `
    <div class="page">
      <!-- Header -->
      <div style="text-align:center;margin-bottom:16px">
        <h1 class="name">${esc(c.name || 'Name')}</h1>
        <div class="contact-row" style="justify-content:center">
          ${contactItems.join('')}
        </div>
      </div>

      ${c.summary ? `
      <div class="section">
        <h2 class="section-title">Professional Summary</h2>
        <p>${esc(c.summary)}</p>
      </div>` : ''}

      ${(c.skills || []).length > 0 ? `
      <div class="section">
        <h2 class="section-title">Skills</h2>
        <div class="skills-list">
          ${c.skills.map((s) => `<span class="skill-tag">${esc(s)}</span>`).join('')}
        </div>
      </div>` : ''}

      ${(c.experience || []).length > 0 ? `
      <div class="section">
        <h2 class="section-title">Experience</h2>
        ${experienceHTML}
      </div>` : ''}

      ${(c.projects || []).length > 0 ? `
      <div class="section">
        <h2 class="section-title">Projects</h2>
        ${projectsHTML}
      </div>` : ''}

      ${(c.education || []).length > 0 ? `
      <div class="section">
        <h2 class="section-title">Education</h2>
        ${educationHTML}
      </div>` : ''}

      ${(c.certifications || []).length > 0 ? `
      <div class="section">
        <h2 class="section-title">Certifications</h2>
        ${certsHTML}
      </div>` : ''}

      ${(c.languages || []).length > 0 ? `
      <div class="section">
        <h2 class="section-title">Languages</h2>
        <p>${c.languages.map((l) => esc(l)).join(' · ')}</p>
      </div>` : ''}
    </div>
  `;
};

// ─── Main Export ──────────────────────────────────────────────────────────────
/**
 * Generate a PDF buffer from resume content.
 * @param {object} content - Resume content object
 * @param {'modern'|'classic'|'minimal'} template
 * @returns {Promise<Buffer>} PDF buffer
 */
const generatePDF = async (content, template = 'modern') => {
  let browser;

  try {
    logger.info(`Generating PDF with template: ${template}`);

    browser = await puppeteer.launch({
      headless: 'new',
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
      ],
    });

    const page = await browser.newPage();
    const html = buildHTML(content, template);

    await page.setContent(html, { waitUntil: 'networkidle0' });

    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '0', bottom: '0', left: '0', right: '0' },
    });

    logger.info(`PDF generated successfully (${pdfBuffer.length} bytes)`);
    return pdfBuffer;
  } catch (err) {
    logger.error(`PDF generation error: ${err.message}`);
    throw new AppError('PDF generation failed. Please try again.', 500);
  } finally {
    if (browser) {
      await browser.close();
    }
  }
};

module.exports = { generatePDF, buildHTML };
