import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const SITE = 'https://pharma.jobsnia.com';
const today = new Date().toISOString().slice(0, 10);

const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const slugify = (s) =>
  String(s)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);

// Parse industry slugs
const indTxt = fs.readFileSync(path.join(ROOT, 'src/data/industries.ts'), 'utf8');
const indSlugs = [...indTxt.matchAll(/slug:\s*'([^']+)'/g)].map((m) => m[1]);

// Parse real published jobs from src/data/jobs.ts
const jobsTxt = fs.readFileSync(path.join(ROOT, 'src/data/jobs.ts'), 'utf8');
const jobBlockRegex =
  /\{\s*id:\s*'([^']+)',\s*code:\s*'([^']+)',\s*title:\s*'([^']+)'[\s\S]*?location:\s*'([^']+)'[\s\S]*?(?:updatedAt:\s*'([^']+)'|postedLabel:\s*'([^']+)')/g;

const jobs = [];
const seenIds = new Set();
for (const match of jobsTxt.matchAll(jobBlockRegex)) {
  const [, id, code, title, loc, updatedAt] = match;
  if (seenIds.has(id)) continue;
  seenIds.add(id);
  const city = loc.split(',')[0].trim();
  const slug = `${slugify(title)}-${slugify(city)}-${slugify(code)}`;
  const lastmod = updatedAt && /^\d{4}-\d{2}-\d{2}$/.test(updatedAt) ? updatedAt : today;
  jobs.push({ id, code, slug, loc, lastmod });
}

// Compute active city hubs directly from published job listings (no fake hubs)
const CITY_HUBS = [
  'Jaipur',
  'Baddi',
  'Hyderabad',
  'Mumbai',
  'Ahmedabad',
  'Bengaluru',
  'Indore',
  'Vadodara',
  'Pune',
  'Delhi NCR',
  'Visakhapatnam',
];
const activeCities = CITY_HUBS.filter((city) =>
  jobs.some((j) => j.loc.toLowerCase().includes(city.toLowerCase()))
);

const staticEntries = [
  ['/', 'daily', '1.0'],
  ['/find-jobs', 'daily', '0.95'],
  ['/find-jobs/fresher-jobs', 'weekly', '0.9'],
  ['/find-jobs/walk-in-jobs', 'weekly', '0.85'],
  ['/find-jobs/work-from-home-jobs', 'weekly', '0.85'],
  ...indSlugs.map((s) => [`/industries/${s}`, 'weekly', '0.9']),
  ...activeCities.map((c) => [`/find-jobs?location=${encodeURIComponent(c)}`, 'weekly', '0.85']),
  ['/resume-builder', 'monthly', '0.8'],
  ['/free-job-alerts', 'monthly', '0.8'],
  ['/job-follow', 'monthly', '0.75'],
  ['/job-suggest', 'monthly', '0.75'],
  ['/resources', 'weekly', '0.85'],
  ['/why-vcs', 'monthly', '0.8'],
  ['/about', 'monthly', '0.75'],
  ['/contact', 'monthly', '0.8'],
  ['/privacy-policy', 'yearly', '0.5'],
  ['/terms-conditions', 'yearly', '0.5'],
  ['/disclaimer', 'yearly', '0.5'],
];

const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<!--',
  '  XML Sitemap for Vardhman Consultancy Services',
  `  ${SITE}/`,
  `  Generated automatically on ${today} — includes all ${jobs.length} published job pages.`,
  '-->',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...staticEntries.map(
    ([routePath, freq, prio]) =>
      `  <url>\n    <loc>${esc(SITE + routePath)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${freq}</changefreq>\n    <priority>${prio}</priority>\n  </url>`
  ),
  ...jobs.map(
    (job) =>
      `  <url>\n    <loc>${esc(`${SITE}/jobs/${job.slug}`)}</loc>\n    <lastmod>${job.lastmod}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n  </url>`
  ),
  '</urlset>',
  '',
].join('\n');

const outPath = path.join(ROOT, 'public/sitemap.xml');
fs.writeFileSync(outPath, xml, 'utf8');
console.log(
  `Generated public/sitemap.xml with ${staticEntries.length + jobs.length} URLs (${indSlugs.length} industries, ${activeCities.length} active cities, ${jobs.length} published jobs, lastmod=${today}).`
);
