import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

const SITE = 'https://pharma.jobsnia.com';
const BRAND_NAME = 'Vardhman Consultancy Services';
const OG_IMAGE = `${SITE}/og-image.jpg`;

const escAttr = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

const slugify = (s) =>
  String(s)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);

const formatSalary = (raw) =>
  String(raw || '')
    .replace(/-\s*₹\s*/g, '- ')
    .replace(/–\s*₹\s*/g, '– ')
    .replace(/—\s*₹\s*/g, '— ');

const buildSocialDesc = (job) => {
  const raw = `${job.companyType}, ${job.location}, ${job.education}, ${job.experience}`;
  if (raw.length <= 150) return raw;
  return `${raw.slice(0, 147).trimEnd()}...`;
};

const replaceMetaTag = (html, attr, key, content) => {
  const escaped = escAttr(content);
  const re = new RegExp(`<meta\\s+[^>]*${attr}="${key}"[^>]*>`, 'i');
  const tag = `<meta ${attr}="${key}" content="${escaped}" />`;
  if (re.test(html)) return html.replace(re, tag);
  return html.replace('</head>', `    ${tag}\n  </head>`);
};

const parseJobs = () => {
  const src = fs.readFileSync(path.join(ROOT, 'src/data/jobs.ts'), 'utf8');
  const blockRe = /\{\s*id:\s*'([^']+)',[\s\S]*?requirements:\s*\[[\s\S]*?\],\s*\}/g;
  const pick = (block, field) => {
    const m = block.match(new RegExp(`${field}:\\s*'([^']*)'`));
    return m ? m[1] : '';
  };
  const jobs = [];
  const seen = new Set();
  for (const m of src.matchAll(blockRe)) {
    const block = m[0];
    const id = m[1];
    if (seen.has(id)) continue;
    seen.add(id);
    const code = pick(block, 'code');
    const title = pick(block, 'title');
    const domain = pick(block, 'domain');
    const companyType = pick(block, 'companyType');
    const location = pick(block, 'location');
    const experience = pick(block, 'experience');
    const salary = formatSalary(pick(block, 'salary'));
    const education = pick(block, 'education');
    const summary = pick(block, 'summary');
    if (!code || !title || !location) continue;
    const city = location.split(',')[0].trim();
    const slug = `${slugify(title)}-${slugify(city)}-${slugify(code)}`;
    jobs.push({ id, code, title, domain, companyType, location, city, experience, salary, education, summary, slug });
  }
  return jobs;
};

if (!fs.existsSync(path.join(DIST, 'index.html'))) {
  console.error('dist/index.html not found — run vite build first.');
  process.exit(1);
}

const baseHtml = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
const jobs = parseJobs();
const today = new Date().toISOString().slice(0, 10);

for (const job of jobs) {
  const canonicalUrl = `${SITE}/jobs/${job.slug}`;
  const ogTitle = `${job.title} | ${BRAND_NAME}`;
  const ogDesc = buildSocialDesc(job);

  let html = baseHtml;
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escAttr(ogTitle)}</title>`);
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/i,
    `<link rel="canonical" href="${escAttr(canonicalUrl)}" />`
  );
  html = replaceMetaTag(html, 'name', 'description', ogDesc);
  html = replaceMetaTag(html, 'property', 'og:type', 'article');
  html = replaceMetaTag(html, 'property', 'og:site_name', BRAND_NAME);
  html = replaceMetaTag(html, 'property', 'og:title', ogTitle);
  html = replaceMetaTag(html, 'property', 'og:description', ogDesc);
  html = replaceMetaTag(html, 'property', 'og:url', canonicalUrl);
  html = replaceMetaTag(html, 'property', 'og:image', OG_IMAGE);
  html = replaceMetaTag(html, 'property', 'og:image:type', 'image/jpeg');
  html = replaceMetaTag(html, 'property', 'og:image:width', '1200');
  html = replaceMetaTag(html, 'property', 'og:image:height', '630');
  html = replaceMetaTag(html, 'property', 'og:image:alt', ogTitle);
  html = replaceMetaTag(html, 'name', 'twitter:card', 'summary_large_image');
  html = replaceMetaTag(html, 'name', 'twitter:title', ogTitle);
  html = replaceMetaTag(html, 'name', 'twitter:description', ogDesc);
  html = replaceMetaTag(html, 'name', 'twitter:image', OG_IMAGE);
  html = replaceMetaTag(html, 'name', 'twitter:image:alt', ogTitle);

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title,
    identifier: { '@type': 'PropertyValue', name: 'VCS', value: job.code },
    description: `${job.summary} (${job.companyType}, ${job.location}, ${job.education}, ${job.experience}, Salary: ${job.salary})`,
    datePosted: today,
    validThrough: '2027-06-30',
    employmentType: 'FULL_TIME',
    hiringOrganization: {
      '@type': 'Organization',
      name: `${job.companyType} (via ${BRAND_NAME})`,
      sameAs: SITE,
      logo: `${SITE}/assets/aistudio/Vardhman_consultancy_services_logo__481c3677.jpg`,
    },
    jobLocation: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        addressLocality: job.city,
        addressRegion: job.location.split(',')[1]?.trim() || 'India',
        addressCountry: 'IN',
      },
    },
    applicantLocationRequirements: { '@type': 'Country', name: 'IN' },
    directApply: true,
    url: canonicalUrl,
  };

  html = html.replace(
    '</head>',
    `    <script id="vcs-jobposting-detail-schema" type="application/ld+json">${JSON.stringify(schema)}</script>\n  </head>`
  );

  const outDir = path.join(DIST, 'jobs', job.slug);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
}

// Emit private, non-indexable HTML shell for /admin
let adminHtml = baseHtml;
const adminTitle = `Private Admin Console | ${BRAND_NAME}`;
const adminDesc = `Private administrator console for ${BRAND_NAME}. Restricted to authorized Google account only.`;
adminHtml = adminHtml.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escAttr(adminTitle)}</title>`);
adminHtml = adminHtml.replace(
  /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/i,
  `<link rel="canonical" href="${SITE}/admin" />`
);
adminHtml = replaceMetaTag(adminHtml, 'name', 'robots', 'noindex, nofollow');
adminHtml = replaceMetaTag(adminHtml, 'name', 'googlebot', 'noindex, nofollow');
adminHtml = replaceMetaTag(adminHtml, 'name', 'description', adminDesc);
adminHtml = replaceMetaTag(adminHtml, 'property', 'og:title', adminTitle);
adminHtml = replaceMetaTag(adminHtml, 'property', 'og:description', adminDesc);
adminHtml = replaceMetaTag(adminHtml, 'property', 'og:url', `${SITE}/admin`);
adminHtml = replaceMetaTag(adminHtml, 'name', 'twitter:title', adminTitle);
adminHtml = replaceMetaTag(adminHtml, 'name', 'twitter:description', adminDesc);
const adminOutDir = path.join(DIST, 'admin');
fs.mkdirSync(adminOutDir, { recursive: true });
fs.writeFileSync(path.join(adminOutDir, 'index.html'), adminHtml, 'utf8');

console.log(
  `Prerendered ${jobs.length} static job preview pages in dist/jobs/<slug>/index.html and private dist/admin/index.html`
);
