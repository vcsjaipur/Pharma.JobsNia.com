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
const today = new Date().toISOString().slice(0, 10);

const escAttr = (s) =>
  String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

const escText = (s) =>
  String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

const slugify = (s) =>
  String(s || '')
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

const setHeadSeo = (baseHtml, { title, description, canonicalUrl, ogType = 'website', ogTitle, ogDescription, robots }) => {
  let html = baseHtml;
  const finalOgTitle = ogTitle || title;
  const finalOgDesc = ogDescription || description;
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escAttr(title)}</title>`);
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/i,
    `<link rel="canonical" href="${escAttr(canonicalUrl)}" />`
  );
  if (robots) {
    html = replaceMetaTag(html, 'name', 'robots', robots);
  }
  html = replaceMetaTag(html, 'name', 'description', description);
  html = replaceMetaTag(html, 'property', 'og:type', ogType);
  html = replaceMetaTag(html, 'property', 'og:site_name', BRAND_NAME);
  html = replaceMetaTag(html, 'property', 'og:title', finalOgTitle);
  html = replaceMetaTag(html, 'property', 'og:description', finalOgDesc);
  html = replaceMetaTag(html, 'property', 'og:url', canonicalUrl);
  html = replaceMetaTag(html, 'property', 'og:image', OG_IMAGE);
  html = replaceMetaTag(html, 'property', 'og:image:type', 'image/jpeg');
  html = replaceMetaTag(html, 'property', 'og:image:width', '1200');
  html = replaceMetaTag(html, 'property', 'og:image:height', '630');
  html = replaceMetaTag(html, 'property', 'og:image:alt', finalOgTitle);
  html = replaceMetaTag(html, 'name', 'twitter:card', 'summary_large_image');
  html = replaceMetaTag(html, 'name', 'twitter:title', finalOgTitle);
  html = replaceMetaTag(html, 'name', 'twitter:description', finalOgDesc);
  html = replaceMetaTag(html, 'name', 'twitter:image', OG_IMAGE);
  html = replaceMetaTag(html, 'name', 'twitter:image:alt', finalOgTitle);
  return html;
};

const injectRootContent = (html, innerHtml) =>
  html.replace(
    '<div id="root"></div>',
    `<div id="root"><main style="max-width:960px;margin:0 auto;padding:24px;font-family:system-ui,-apple-system,sans-serif;color:#0f2a56">${innerHtml}</main></div>`
  );

const parseStringArray = (block, field) => {
  const m = block.match(new RegExp(`${field}:\\s*\\[([\\s\\S]*?)\\]`));
  if (!m) return [];
  return [...m[1].matchAll(/'([^']*)'/g)].map((x) => x[1]);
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
    const isFresher = /isFresher:\s*true/.test(block);
    const responsibilities = parseStringArray(block, 'responsibilities');
    const requirements = parseStringArray(block, 'requirements');
    const skills = parseStringArray(block, 'skills');
    if (!code || !title || !location) continue;
    const city = location.split(',')[0].trim();
    const slug = `${slugify(title)}-${slugify(city)}-${slugify(code)}`;
    jobs.push({
      id,
      code,
      title,
      domain,
      companyType,
      location,
      city,
      experience,
      salary,
      education,
      summary,
      isFresher,
      responsibilities,
      requirements,
      skills,
      slug,
    });
  }
  return jobs;
};

const parseIndustries = () => {
  const src = fs.readFileSync(path.join(ROOT, 'src/data/industries.ts'), 'utf8');
  const out = [];
  const blockRe = /\{\s*slug:\s*'([^']+)',\s*domain:\s*'([^']+)',\s*shortDescription:\s*\n?\s*'([^']+)'/g;
  for (const m of src.matchAll(blockRe)) {
    out.push({ slug: m[1], domain: m[2], description: m[3] });
  }
  return out;
};

const CITY_HUBS = [
  'Jaipur',
  'Mumbai',
  'Chennai',
  'Hyderabad',
  'Pune',
  'Delhi NCR',
  'Ahmedabad',
  'Bengaluru',
  'Baddi',
  'Indore',
  'Vadodara',
  'Visakhapatnam',
  'Jodhpur',
  'Kota',
  'Ajmer',
  'Udaipur',
  'Bikaner',
  'Alwar',
  'Bhilwara',
  'Sikar',
  'Sri Ganganagar',
  'Pali',
  'Bharatpur',
  'Chittorgarh',
  'Jhunjhunu',
  'Hanumangarh',
  'Barmer',
];

const renderJobListHtml = (list) =>
  `<ul>${list
    .map(
      (j) =>
        `<li><a href="/jobs/${escAttr(j.slug)}">${escText(j.title)} — ${escText(j.location)} (${escText(j.experience)}, ${escText(j.salary)})</a></li>`
    )
    .join('')}</ul>`;

if (!fs.existsSync(path.join(DIST, 'index.html'))) {
  console.error('dist/index.html not found — run vite build first.');
  process.exit(1);
}

const baseHtml = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
const jobs = parseJobs();
const industries = parseIndustries();
const activeCities = CITY_HUBS.filter((city) =>
  jobs.some((j) => j.location.toLowerCase().includes(city.toLowerCase()))
);

const writePage = (relDir, html) => {
  const outDir = relDir ? path.join(DIST, relDir) : DIST;
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
};

// 1. Prerender crawlable directory inside homepage dist/index.html so Googlebot discovers ALL links on first crawl
const homeCrawlContent = [
  `<h1>Pharma Jobs in India — ${BRAND_NAME}</h1>`,
  `<p>Browse ${jobs.length}+ verified pharmaceutical and nutraceutical job openings across India: QA, QC, Production, R&amp;D, Regulatory Affairs, Pharmacovigilance, Clinical Research, Medical Affairs, Medical Representative (MR), PMT Product Manager, Senior PM, Group Product Manager (GPM), and Key Account Manager (KAM). 100% free, no login required, direct WhatsApp apply.</p>`,
  `<h2>Browse Pharma Jobs by Department</h2><ul>${industries
    .map((ind) => `<li><a href="/industries/${escAttr(ind.slug)}">${escText(ind.domain)} Jobs in India</a></li>`)
    .join('')}</ul>`,
  `<h2>Browse Pharma Jobs by City &amp; HQ</h2><ul>${activeCities
    .map((city) => `<li><a href="/pharma-jobs-in-${slugify(city)}">Pharma Jobs in ${escText(city)}</a></li>`)
    .join('')}</ul>`,
  `<h2>Quick Job Categories</h2><ul><li><a href="/find-jobs">All Latest Pharma Jobs (${jobs.length})</a></li><li><a href="/find-jobs/fresher-jobs">Fresher Pharma Jobs</a></li><li><a href="/find-jobs/walk-in-jobs">Walk-in Pharma Drives</a></li><li><a href="/find-jobs/work-from-home-jobs">Work From Home Pharma Jobs</a></li><li><a href="/resume-builder">Free Pharma Resume Builder</a></li><li><a href="/free-job-alerts">Free Pharma Job Alerts</a></li><li><a href="/resources">Pharma Career Guide</a></li></ul>`,
  `<h2>All Live Verified Pharma Openings (${jobs.length})</h2>${renderJobListHtml(jobs)}`,
].join('');
writePage('', injectRootContent(baseHtml, homeCrawlContent));

// 2. Prerender every individual job page (with exact OG/Twitter tags for WhatsApp + single JobPosting schema + crawlable HTML body)
for (const job of jobs) {
  const canonicalUrl = `${SITE}/jobs/${job.slug}`;
  const ogTitle = `${job.title} | ${BRAND_NAME}`;
  const ogDesc = buildSocialDesc(job);

  let html = setHeadSeo(baseHtml, {
    title: ogTitle,
    description: ogDesc,
    canonicalUrl,
    ogType: 'article',
    ogTitle,
    ogDescription: ogDesc,
  });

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
    industry: job.domain === 'Nutraceuticals' ? 'Nutraceuticals' : 'Pharmaceuticals',
    occupationalCategory: job.domain,
    skills: job.skills.join(', '),
    directApply: true,
    url: canonicalUrl,
  };

  html = html.replace(
    '</head>',
    `    <script id="vcs-jobposting-detail-schema" type="application/ld+json">${JSON.stringify(schema)}</script>\n  </head>`
  );

  const citySlug = slugify(job.city);
  const indMatch = industries.find((i) => i.domain === job.domain);
  const related = jobs.filter((other) => other.id !== job.id && (other.domain === job.domain || other.city === job.city)).slice(0, 8);
  const body = [
    `<nav><a href="/">Home</a> &gt; <a href="/find-jobs">Pharma Jobs</a>${indMatch ? ` &gt; <a href="/industries/${escAttr(indMatch.slug)}">${escText(job.domain)}</a>` : ''} &gt; ${escText(job.title)}</nav>`,
    `<h1>${escText(job.title)}</h1>`,
    `<p><strong>${escText(job.companyType)}</strong> · ${escText(job.location)} · ${escText(job.experience)} · ${escText(job.salary)} · ${escText(job.education)}</p>`,
    `<p>${escText(job.summary)}</p>`,
    job.responsibilities.length ? `<h2>Key Responsibilities</h2><ul>${job.responsibilities.map((r) => `<li>${escText(r)}</li>`).join('')}</ul>` : '',
    job.requirements.length ? `<h2>Requirements</h2><ul>${job.requirements.map((r) => `<li>${escText(r)}</li>`).join('')}</ul>` : '',
    `<p>Apply 100% free via WhatsApp or Quick Apply on <a href="${canonicalUrl}">${BRAND_NAME}</a>.</p>`,
    activeCities.some((c) => slugify(c) === citySlug)
      ? `<p><a href="/pharma-jobs-in-${citySlug}">More Pharma Jobs in ${escText(job.city)}</a></p>`
      : '',
    related.length ? `<h2>Related Pharma Jobs</h2>${renderJobListHtml(related)}` : '',
  ].join('');

  writePage(path.join('jobs', job.slug), injectRootContent(html, body));
}

// 3. Prerender all department / industry landing pages
for (const ind of industries) {
  const deptJobs = jobs.filter((j) => j.domain === ind.domain);
  const canonicalUrl = `${SITE}/industries/${ind.slug}`;
  const title = `${ind.domain} Jobs in India (${deptJobs.length} Live) | VCS Pharma Jobs`;
  const desc = `Apply free to ${deptJobs.length} verified ${ind.domain} jobs in India across top pharma & nutraceutical companies. No login, WhatsApp apply on ${BRAND_NAME}.`.slice(0, 158);
  const html = setHeadSeo(baseHtml, { title, description: desc, canonicalUrl });
  const body = [
    `<nav><a href="/">Home</a> &gt; <a href="/find-jobs">Pharma Jobs</a> &gt; ${escText(ind.domain)}</nav>`,
    `<h1>${escText(ind.domain)} Jobs in India (${deptJobs.length} Verified Openings)</h1>`,
    `<p>${escText(ind.description)}</p>`,
    renderJobListHtml(deptJobs),
  ].join('');
  writePage(path.join('industries', ind.slug), injectRootContent(html, body));
}

// 4. Prerender all active city / HQ landing pages (/pharma-jobs-in-<city-slug>)
for (const city of activeCities) {
  const citySlug = slugify(city);
  const cityJobs = jobs.filter((j) => j.location.toLowerCase().includes(city.toLowerCase()));
  const canonicalUrl = `${SITE}/pharma-jobs-in-${citySlug}`;
  const title = `Pharma Jobs in ${city} (${cityJobs.length} Live) | MR, Sales, PMT, KAM, QA & QC - VCS`;
  const desc = `Find ${cityJobs.length} verified pharma jobs in ${city} — Medical Representative (MR), Sales, PMT, KAM Nutraceuticals, QA, QC & Production. Free, WhatsApp apply.`.slice(0, 158);
  const html = setHeadSeo(baseHtml, { title, description: desc, canonicalUrl });
  const body = [
    `<nav><a href="/">Home</a> &gt; <a href="/find-jobs">Pharma Jobs</a> &gt; Pharma Jobs in ${escText(city)}</nav>`,
    `<h1>Pharma Jobs in ${escText(city)} (${cityJobs.length} Live Openings)</h1>`,
    `<p>Verified corporate pharmaceutical and nutraceutical vacancies in ${escText(city)} curated by ${BRAND_NAME}. Apply free with no login and direct WhatsApp apply.</p>`,
    renderJobListHtml(cityJobs),
  ].join('');
  writePage(`pharma-jobs-in-${citySlug}`, injectRootContent(html, body));
}

// 5. Prerender core, tool & static SEO pages
const fresherJobs = jobs.filter((j) => j.isFresher);
const staticPages = [
  ['find-jobs', `Latest Pharma Jobs in India (${jobs.length} Live) | VCS Pharma Jobs`, `Search ${jobs.length} verified pharma jobs in India: MR, PMT, GPM, KAM Nutraceuticals, QA, QC, Production & R&D. Free, no login, WhatsApp apply.`, `All Latest Pharma Jobs in India (${jobs.length} Live)`, renderJobListHtml(jobs)],
  ['find-jobs/fresher-jobs', `Pharma Jobs for Freshers in India (${fresherJobs.length} Live) | VCS Pharma Jobs`, `Latest fresher pharma & MR jobs for B.Pharm, D.Pharm, M.Pharm & M.Sc graduates across Rajasthan and India. Free, no login, WhatsApp apply.`, `Fresher Pharma & MR Jobs in India (${fresherJobs.length} Live)`, renderJobListHtml(fresherJobs)],
  ['find-jobs/walk-in-jobs', 'Walk-in Pharma Interviews & Drives in India | VCS Pharma Jobs', 'Latest walk-in pharma interview drives in Jaipur, Baddi, Hyderabad, Mumbai & Ahmedabad. Free registration & WhatsApp apply.', 'Walk-in Pharma Interviews & Drives', renderJobListHtml(jobs.slice(0, 15))],
  ['find-jobs/work-from-home-jobs', 'Work From Home & Hybrid Pharma Jobs in India | VCS Pharma Jobs', 'Explore hybrid & work from home pharma jobs in PMT Product Management, Pharmacovigilance, Regulatory Affairs & Medical Affairs.', 'Hybrid & Work From Home Pharma Jobs', renderJobListHtml(jobs.filter((j) => /mumbai|hyderabad|bengaluru|pune/i.test(j.location)).slice(0, 20))],
  ['resume-builder', 'Free Pharma Resume Builder Online | ATS CV Maker - VCS Pharma Jobs', 'Create an ATS-friendly pharmaceutical resume free online for MR, QA, QC, Production, PMT & R&D jobs. Instant PDF download.', 'Free Pharma Resume Builder', `<p>Build a recruiter-ready pharma CV tailored for QA, QC, Production, Medical Representative, PMT Product Manager, and KAM roles.</p>`],
  ['free-job-alerts', 'Free Pharma Job Alerts | WhatsApp & Email Updates - VCS Pharma Jobs', 'Set up free pharma job alerts by department and city including Jaipur, all Rajasthan HQs, Mumbai PMT, and Chennai KAM.', 'Free Pharma Job Alerts', `<p>Subscribe to free WhatsApp and email job alerts for new pharmaceutical and nutraceutical vacancies across India.</p>`],
  ['job-follow', 'Follow Pharma Departments & Cities | VCS Pharma Jobs', 'Follow your preferred pharma departments and Indian pharma hubs to track verified openings in one live feed.', 'Job Follow — Track Pharma Openings', `<p>Follow departments including Pharmaceutical Sales &amp; Marketing, Nutraceuticals, QA, QC, Production, and R&amp;D.</p>`],
  ['job-suggest', 'Pharma Job Suggest | Matched Career Openings - VCS Pharma Jobs', 'Get smart pharma job suggestions matched to your B.Pharm, D.Pharm, M.Pharm, M.Sc or MBA Pharma profile.', 'Pharma Job Suggest', `<p>Discover openings matched to your qualification, preferred city HQ, and experience level.</p>`],
  ['resources', 'Pharma Career Guide & Interview Prep | VCS Pharma Jobs', 'Practical pharma career guides, MR/PMT/QA/QC interview preparation, and ATS resume tips for India.', 'Pharma Career Guide & Resources', `<p>Expert interview questions, resume advice, and growth paths for Indian pharmaceutical professionals.</p>`],
  ['why-vcs', 'Why VCS Pharma Jobs | Vardhman Consultancy Services Since 2012', 'Vardhman Consultancy Services, founded by Vikas Jain in Vaishali Nagar Jaipur since 2012 — 100% free pharma job portal.', 'Why VCS Pharma Jobs', `<p>Trusted pharmaceutical recruitment consultancy serving India since 2012 from Vaishali Nagar, Jaipur.</p>`],
  ['about', 'About VCS Pharma Jobs | Vardhman Consultancy Services Jaipur', 'Founded in 2012 by Vikas Jain in Vaishali Nagar, Jaipur. Dedicated corporate pharma & nutraceutical job portal across India.', 'About Vardhman Consultancy Services', `<p>Connecting verified pharma employers with skilled professionals across India since 2012.</p>`],
  ['contact', 'Contact VCS Pharma Jobs | Vaishali Nagar, Jaipur', 'Contact Vardhman Consultancy Services (VCS) in Vaishali Nagar, Jaipur for pharma hiring, MR jobs, PMT/GPM mandates & WhatsApp apply.', 'Contact Us', `<p>Email: Info@vardhmanconsultancy.com | Phone / WhatsApp: 9462789111 | Address: Vaishali Nagar, Jaipur, Rajasthan, India.</p>`],
  ['privacy-policy', 'Privacy Policy | VCS Pharma Jobs', 'Privacy policy for VCS Pharma Jobs operated by Vardhman Consultancy Services, Jaipur.', 'Privacy Policy', `<p>Privacy practices for candidates and employers using ${BRAND_NAME}.</p>`],
  ['terms-conditions', 'Terms & Conditions | VCS Pharma Jobs', 'Terms and conditions for candidates and employers using VCS Pharma Jobs.', 'Terms & Conditions', `<p>Terms governing use of ${BRAND_NAME}.</p>`],
  ['disclaimer', 'Disclaimer | VCS Pharma Jobs', 'Legal disclaimer for VCS Pharma Jobs — 100% free job portal for pharmaceutical job seekers.', 'Disclaimer', `<p>${BRAND_NAME} never charges candidates any registration or placement fee.</p>`],
];

for (const [route, title, desc, h1, bodyHtml] of staticPages) {
  const canonicalUrl = `${SITE}/${route}`;
  const html = setHeadSeo(baseHtml, { title, description: desc, canonicalUrl });
  writePage(route, injectRootContent(html, `<nav><a href="/">Home</a> &gt; ${escText(h1)}</nav><h1>${escText(h1)}</h1>${bodyHtml}`));
}

// 6. Emit private, non-indexable HTML shell for /admin
let adminHtml = setHeadSeo(baseHtml, {
  title: `Private Admin Console | ${BRAND_NAME}`,
  description: `Private administrator console for ${BRAND_NAME}. Restricted to authorized Google account only.`,
  canonicalUrl: `${SITE}/admin`,
  robots: 'noindex, nofollow',
});
adminHtml = replaceMetaTag(adminHtml, 'name', 'googlebot', 'noindex, nofollow');
writePage('admin', adminHtml);

console.log(
  `Prerendered ${jobs.length} jobs, ${industries.length} departments, ${activeCities.length} city landing pages, ${staticPages.length} core/legal pages, homepage crawl directory, and private /admin shell.`
);
