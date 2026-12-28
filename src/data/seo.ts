import { BRAND, formatSalaryDisplay, getLocationJobCount, type PharmaJob } from './jobs';

export const SITE_URL = 'https://pharma.jobsnia.com';
export const SITE_BRAND_NAME = 'Vardhman Consultancy Services';
export const OG_IMAGE_URL = `${SITE_URL}/og-image.jpg`;
export const INDEXNOW_KEY = '9cb280d3f5ec406eafa9ffe5edc2fa9b';
export const INDEXNOW_KEY_LOCATION = `${SITE_URL}/${INDEXNOW_KEY}.txt`;

export interface CityHubInfo {
  name: string;
  slug: string;
  state: string;
  description: string;
  highlights: string[];
}

/**
 * Only cities backed by genuine live openings or verified industrial corridors.
 * Public city landing pages & sitemap URLs are emitted strictly when liveCount > 0.
 */
export const INDIA_PHARMA_CITY_HUBS: CityHubInfo[] = [
  {
    name: 'Jaipur',
    slug: 'jaipur',
    state: 'Rajasthan',
    description:
      'Explore corporate pharma jobs in Jaipur across WHO-GMP formulation plants, QA/QC labs, regulatory documentation, and regional sales headquarters.',
    highlights: ['Oral Solid Dosage (OSD)', 'IPQA & QMS', 'Fresher Trainee Roles'],
  },
  {
    name: 'Baddi',
    slug: 'baddi',
    state: 'Himachal Pradesh',
    description:
      'Find pharma manufacturing jobs in Baddi — North India’s premier pharmaceutical hub covering tablets, capsules, sterile injectables, QC, and plant engineering.',
    highlights: ['Sterile & OSD Plants', 'Production Chemist', 'QA Validation & HVAC'],
  },
  {
    name: 'Hyderabad',
    slug: 'hyderabad',
    state: 'Telangana',
    description:
      'Browse pharma jobs in Hyderabad across bulk drug / API manufacturing, USFDA-audited formulation sites, Pharmacovigilance, Clinical Research, and R&D.',
    highlights: ['API & Bulk Drugs', 'Pharmacovigilance (ICSR)', 'Analytical R&D'],
  },
  {
    name: 'Mumbai',
    slug: 'mumbai',
    state: 'Maharashtra',
    description:
      'Search corporate pharma jobs in Mumbai spanning Regulatory Affairs (eCTD/ANDA), Medical Affairs, Pharmaceutical Sales & Marketing, and export headquarters.',
    highlights: ['Regulatory Affairs', 'Medical Affairs', 'Corporate Sales & Export'],
  },
  {
    name: 'Ahmedabad',
    slug: 'ahmedabad',
    state: 'Gujarat',
    description:
      'Discover pharma jobs in Ahmedabad across formulation R&D centers, USFDA manufacturing plants, Quality Assurance, Quality Control, and Nutraceuticals.',
    highlights: ['Formulation R&D', 'USFDA QA/QC', 'Nutraceuticals'],
  },
  {
    name: 'Bengaluru',
    slug: 'bengaluru',
    state: 'Karnataka',
    description:
      'Apply to pharma and life-sciences jobs in Bengaluru across Clinical Research, Drug Safety / PV, Biologics QA, and Medical Writing teams.',
    highlights: ['Clinical Operations', 'Drug Safety / PV', 'Biologics & Medical Writing'],
  },
  {
    name: 'Indore',
    slug: 'indore',
    state: 'Madhya Pradesh',
    description:
      'View verified pharma jobs in Indore (Pithampur pharma belt) across manufacturing, IPQA, QC microbiology, packaging development, and utilities.',
    highlights: ['Pithampur Pharma Belt', 'QC Microbiology', 'Packaging & Production'],
  },
  {
    name: 'Vadodara',
    slug: 'vadodara',
    state: 'Gujarat',
    description:
      'Explore pharmaceutical jobs in Vadodara across API plants, injectables manufacturing, engineering maintenance, EHS, and supply chain roles.',
    highlights: ['API & Injectables', 'Plant Engineering', 'EHS & Supply Chain'],
  },
  {
    name: 'Pune',
    slug: 'pune',
    state: 'Maharashtra',
    description:
      'Find pharma jobs in Pune across Clinical Data Management, Pharmacovigilance, R&D labs, formulation manufacturing, and medical sales.',
    highlights: ['CDM & PV Centers', 'R&D & Formulation', 'Field & Key Accounts'],
  },
  {
    name: 'Delhi NCR',
    slug: 'delhi-ncr',
    state: 'Delhi / Gurugram / Noida',
    description:
      'Browse corporate pharma jobs in Delhi NCR including Gurugram, Noida, and New Delhi across Sales & Marketing, Regulatory Affairs, Nutraceuticals, and Medical Affairs.',
    highlights: ['Gurugram & Noida HQ', 'Sales & Brand Mgmt', 'Nutraceuticals & RA'],
  },
  {
    name: 'Visakhapatnam',
    slug: 'visakhapatnam',
    state: 'Andhra Pradesh',
    description:
      'Explore pharma jobs in Visakhapatnam (Vizag Pharma City) across API manufacturing, QC chemistry, QA compliance, and plant operations.',
    highlights: ['API Manufacturing', 'QC & Analytical', 'Regulatory Compliance'],
  },
  {
    name: 'Chennai',
    slug: 'chennai',
    state: 'Tamil Nadu',
    description:
      'Apply to pharma & nutraceuticals jobs in Chennai including Key Account Manager (KAM), hospital sales, and institutional nutrition roles.',
    highlights: ['KAM Nutraceuticals', 'Hospital Chains', 'Institutional Sales'],
  },
  {
    name: 'Jodhpur',
    slug: 'jodhpur',
    state: 'Rajasthan',
    description:
      'Find Medical Representative (MR), ABM, and pharma sales jobs at Jodhpur HQ covering Western Rajasthan & Marwar territories.',
    highlights: ['MR Jodhpur HQ', 'Cardiac & Diabetic', 'ABM Leadership'],
  },
  {
    name: 'Kota',
    slug: 'kota',
    state: 'Rajasthan',
    description:
      'Browse pharma MR, Territory Business Manager, ABM, and Nutraceuticals KAM jobs at Kota HQ covering the Hadoti belt.',
    highlights: ['MR Kota HQ', 'KAM Nutraceuticals', 'ABM Hadoti Belt'],
  },
  {
    name: 'Ajmer',
    slug: 'ajmer',
    state: 'Rajasthan',
    description:
      'Explore Medical Representative (MR) and Nutraceuticals Key Account Manager (KAM) jobs at Ajmer HQ, Kishangarh & Beawar.',
    highlights: ['MR Ajmer HQ', 'Gynecology Care', 'KAM Nutraceuticals'],
  },
  {
    name: 'Udaipur',
    slug: 'udaipur',
    state: 'Rajasthan',
    description:
      'Search Medical Representative (MR), Pediatrics, and Nutraceuticals KAM jobs at Udaipur HQ covering the Mewar region.',
    highlights: ['MR Udaipur HQ', 'KAM Nutraceuticals', 'Mewar Ex-Stations'],
  },
  {
    name: 'Bikaner',
    slug: 'bikaner',
    state: 'Rajasthan',
    description:
      'Apply to Medical Representative (MR) and pharma sales jobs at Bikaner HQ covering PBM Hospital belt and nearby districts.',
    highlights: ['MR Bikaner HQ', 'Internal Medicine', 'Fresher Welcome'],
  },
  {
    name: 'Alwar',
    slug: 'alwar',
    state: 'Rajasthan',
    description:
      'Find Medical Representative (MR) and ortho/nutraceutical sales jobs at Alwar HQ covering Bhiwadi, Behror & Neemrana corridor.',
    highlights: ['MR Alwar HQ', 'Bhiwadi & Neemrana', 'Ortho & Nutra'],
  },
  {
    name: 'Bhilwara',
    slug: 'bhilwara',
    state: 'Rajasthan',
    description:
      'Browse Medical Representative (MR) and acute-care pharma sales jobs at Bhilwara HQ for freshers and experienced candidates.',
    highlights: ['MR Bhilwara HQ', 'General Medicine', 'Fresher Welcome'],
  },
  {
    name: 'Sikar',
    slug: 'sikar',
    state: 'Rajasthan',
    description:
      'Explore cardiac, neuro, and specialty Medical Representative (MR) jobs at Sikar HQ across the Shekhawati region.',
    highlights: ['MR Sikar HQ', 'Cardiac & Neuro', 'Shekhawati Belt'],
  },
  {
    name: 'Sri Ganganagar',
    slug: 'sri-ganganagar',
    state: 'Rajasthan',
    description:
      'Apply to Medical Representative (MR) pharma jobs at Sri Ganganagar HQ covering gastro, derma, and primary care.',
    highlights: ['Sri Ganganagar HQ', 'Derma & Gastro', 'Fresher Welcome'],
  },
  {
    name: 'Pali',
    slug: 'pali',
    state: 'Rajasthan',
    description:
      'Find Medical Representative (MR) jobs at Pali HQ covering Sirohi, Jalore & Abu Road territories.',
    highlights: ['Pali & Sirohi HQ', 'Pediatrics Care', 'Field Sales'],
  },
  {
    name: 'Bharatpur',
    slug: 'bharatpur',
    state: 'Rajasthan',
    description:
      'Browse Medical Representative (MR) openings at Bharatpur HQ covering Dholpur, Karauli & Deeg patch.',
    highlights: ['Bharatpur HQ', 'Acute & Respiratory', 'Dholpur Patch'],
  },
  {
    name: 'Chittorgarh',
    slug: 'chittorgarh',
    state: 'Rajasthan',
    description:
      'Search Medical Representative (MR) pharma jobs at Chittorgarh HQ covering Nimbahera & Pratapgarh patch.',
    highlights: ['Chittorgarh HQ', 'Ortho & Gyne', 'Mewar Region'],
  },
  {
    name: 'Jhunjhunu',
    slug: 'jhunjhunu',
    state: 'Rajasthan',
    description:
      'Find Medical Representative (MR) jobs at Jhunjhunu HQ covering Chirawa, Nawalgarh, Pilani & Churu patch.',
    highlights: ['Jhunjhunu HQ', 'Churu Patch', 'Primary Care'],
  },
  {
    name: 'Hanumangarh',
    slug: 'hanumangarh',
    state: 'Rajasthan',
    description:
      'Apply to Medical Representative (MR) openings at Hanumangarh HQ covering Nohar, Bhadra & Pilibanga markets.',
    highlights: ['Hanumangarh HQ', 'Gastro & Acute', 'Fresher Welcome'],
  },
  {
    name: 'Barmer',
    slug: 'barmer',
    state: 'Rajasthan',
    description:
      'Explore Medical Representative (MR) jobs at Barmer HQ covering Balotra & Jaisalmer Western Rajasthan clinics.',
    highlights: ['Barmer HQ', 'Jaisalmer Patch', 'ENT & Acute Care'],
  },
];

export const UPCOMING_PHARMA_CORRIDORS: Array<{ name: string; nearbyHub: string }> = [
  { name: 'Chandigarh', nearbyHub: 'Baddi' },
  { name: 'Mohali', nearbyHub: 'Baddi' },
  { name: 'Neemrana', nearbyHub: 'Alwar' },
  { name: 'Bhiwadi', nearbyHub: 'Alwar' },
];

export function getCityHubBySlug(slug: string): CityHubInfo | null {
  const clean = slug.trim().toLowerCase();
  return INDIA_PHARMA_CITY_HUBS.find((h) => h.slug === clean) ?? null;
}

export function getCityHubByName(name: string): CityHubInfo | null {
  const clean = name.trim().toLowerCase();
  return INDIA_PHARMA_CITY_HUBS.find((h) => h.name.toLowerCase() === clean) ?? null;
}

export function slugifyText(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);
}

export function getJobSlug(job: PharmaJob): string {
  const city = job.location.split(',')[0].trim();
  return `${slugifyText(job.title)}-${slugifyText(city)}-${slugifyText(job.code)}`;
}

export function getJobCanonicalPath(job: PharmaJob): string {
  return `/jobs/${getJobSlug(job)}`;
}

export function getJobBySlug(slug: string, jobsList: PharmaJob[]): PharmaJob | null {
  const clean = slug.trim().toLowerCase().replace(/^\/+|\/+$/g, '');
  if (!clean) return null;
  return (
    jobsList.find((j) => getJobSlug(j) === clean) ??
    jobsList.find((j) => j.code.toLowerCase() === clean) ??
    jobsList.find((j) => j.id.toLowerCase() === clean) ??
    null
  );
}

export function getActiveCityHubs(jobsList: PharmaJob[]): Array<CityHubInfo & { count: number }> {
  return INDIA_PHARMA_CITY_HUBS.map((hub) => ({
    ...hub,
    count: getLocationJobCount(hub.name, jobsList),
  })).filter((hub) => hub.count > 0);
}

export function parseSalaryRangeInr(raw: string): { minValue: number; maxValue: number } | null {
  const cleaned = formatSalaryDisplay(raw);
  const nums = cleaned.match(/\d+(?:\.\d+)?/g);
  if (!nums || nums.length === 0) return null;
  const minLpa = parseFloat(nums[0]);
  const maxLpa = nums.length > 1 ? parseFloat(nums[1]) : minLpa;
  if (!Number.isFinite(minLpa) || !Number.isFinite(maxLpa)) return null;
  return {
    minValue: Math.round(minLpa * 100000),
    maxValue: Math.round(Math.max(minLpa, maxLpa) * 100000),
  };
}

export function parseExperienceMonths(expBucket: string): { minMonths?: number; maxMonths?: number } {
  const clean = expBucket.trim();
  if (clean === '0-1 Years') return { minMonths: 0, maxMonths: 12 };
  if (clean === '1-3 Years') return { minMonths: 12, maxMonths: 36 };
  if (clean === '3-6 Years') return { minMonths: 36, maxMonths: 72 };
  if (clean === '6-10 Years') return { minMonths: 72, maxMonths: 120 };
  if (clean === '10-15 Years') return { minMonths: 120, maxMonths: 180 };
  if (clean === '15+ Years') return { minMonths: 180 };
  return {};
}

export function buildSingleJobPostingSchema(job: PharmaJob, datePosted = '2026-12-20', validThrough = '2027-06-30') {
  const displaySalary = formatSalaryDisplay(job.salary);
  const salaryRange = parseSalaryRangeInr(displaySalary);
  const expMonths = parseExperienceMonths(job.experienceBucket);
  const cityPart = job.location.split(',')[0].trim();
  const statePart = job.location.split(',')[1]?.trim() || 'India';
  const jobUrl = `${SITE_URL}${getJobCanonicalPath(job)}`;

  return {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title,
    identifier: {
      '@type': 'PropertyValue',
      name: BRAND.shortLogo,
      value: job.code,
    },
    description: [
      `<p>${job.summary}</p>`,
      `<p><strong>Department:</strong> ${job.domain} | <strong>Experience:</strong> ${job.experience} | <strong>Salary:</strong> ${displaySalary} | <strong>Qualification:</strong> ${job.education}</p>`,
      job.responsibilities.length > 0
        ? `<h3>Key Responsibilities</h3><ul>${job.responsibilities.map((r) => `<li>${r}</li>`).join('')}</ul>`
        : '',
      job.requirements.length > 0
        ? `<h3>Requirements</h3><ul>${job.requirements.map((r) => `<li>${r}</li>`).join('')}</ul>`
        : '',
      `<p>Apply free with no login and direct WhatsApp apply via ${BRAND.name} (${SITE_URL}).</p>`,
    ]
      .filter(Boolean)
      .join(''),
    datePosted,
    validThrough,
    employmentType: 'FULL_TIME',
    hiringOrganization: {
      '@type': 'Organization',
      name: `${job.companyType} (Verified via ${BRAND.name})`,
      sameAs: SITE_URL,
      logo: `${SITE_URL}/assets/aistudio/Vardhman_consultancy_services_logo__481c3677.jpg`,
    },
    jobLocation: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        addressLocality: cityPart,
        addressRegion: statePart,
        addressCountry: 'IN',
      },
    },
    ...(salaryRange
      ? {
          baseSalary: {
            '@type': 'MonetaryAmount',
            currency: 'INR',
            value: {
              '@type': 'QuantitativeValue',
              minValue: salaryRange.minValue,
              maxValue: salaryRange.maxValue,
              unitText: 'YEAR',
            },
          },
        }
      : {}),
    educationRequirements: {
      '@type': 'EducationalOccupationalCredential',
      credentialCategory: job.education,
    },
    ...(expMonths.minMonths !== undefined
      ? {
          experienceRequirements: {
            '@type': 'OccupationalExperienceRequirements',
            monthsOfExperience: expMonths.minMonths,
          },
        }
      : {}),
    applicantLocationRequirements: {
      '@type': 'Country',
      name: 'IN',
    },
    industry: 'Pharmaceuticals',
    occupationalCategory: job.domain,
    skills: job.skills.join(', '),
    directApply: true,
    url: jobUrl,
  };
}

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export function buildBreadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url.startsWith('http') ? item.url : `${SITE_URL}${item.url}`,
    })),
  };
}

export const PHARMA_SEO_FAQS: Array<{ question: string; answer: string }> = [
  {
    question: 'Is VCS Pharma Jobs free for pharmaceutical job seekers?',
    answer:
      'Yes. Searching pharmaceutical jobs, building an ATS pharma resume, setting Free Job Alerts, and applying via Quick Apply or WhatsApp Apply are 100% free for job seekers on VCS Pharma Jobs (Vardhman Consultancy Services). We never charge candidates any registration or placement fee.',
  },
  {
    question: 'Do I need to create an account or log in to apply for pharma jobs?',
    answer:
      'No login is required. Candidates can browse live corporate openings across QA, QC, Production, R&D, Regulatory Affairs, Pharmacovigilance, Clinical Research, Medical Affairs, Sales, Plant Engineering, and Nutraceuticals and apply directly with their resume PDF or via WhatsApp.',
  },
  {
    question: 'Which Indian pharma hubs have live job openings right now?',
    answer:
      'Current openings cover major pharmaceutical manufacturing and corporate hubs across India including Jaipur, Baddi, Hyderabad, Mumbai, Ahmedabad, Bengaluru, Indore, Vadodara, Pune, Delhi NCR, and Visakhapatnam. Only cities with genuine active openings are indexed as live location pages.',
  },
  {
    question: 'Can B.Pharm, M.Pharm, D.Pharm, and M.Sc freshers find jobs here?',
    answer:
      'Yes. Our dedicated Fresher Pharma Jobs section lists entry-level trainee openings in Quality Assurance (IPQA & Documentation), Quality Control (HPLC / Microbiology), Production, Research & Development, Pharmacovigilance, and Medical Representative (MR) roles.',
  },
  {
    question: 'How do pharmaceutical employers post vacancies on VCS Pharma Jobs?',
    answer:
      'Pharma HR teams and employers can register on the Employer Portal, submit corporate job requirements, manage incoming candidate applications, review profiles, and coordinate shortlists with Vardhman Consultancy Services.',
  },
];

export function buildFaqSchema(faqs: Array<{ question: string; answer: string }> = PHARMA_SEO_FAQS) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

/**
 * Optional Google Analytics 4 loader.
 * Activates only when VITE_GA_MEASUREMENT_ID is explicitly provided at build time.
 */
export function initGoogleAnalytics(): void {
  const measurementId = (import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined)?.trim();
  if (!measurementId || !/^G-[A-Z0-9]+$/i.test(measurementId)) return;
  if (document.getElementById('vcs-ga4-script')) return;

  const w = window as unknown as {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  };
  w.dataLayer = w.dataLayer || [];
  w.gtag = function gtag(...args: unknown[]) {
    w.dataLayer?.push(args);
  };
  w.gtag('js', new Date());
  w.gtag('config', measurementId, { anonymize_ip: true });

  const script = document.createElement('script');
  script.id = 'vcs-ga4-script';
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  document.head.appendChild(script);
}

export function trackGaPageView(path: string, title: string): void {
  const w = window as unknown as { gtag?: (...args: unknown[]) => void };
  if (typeof w.gtag === 'function') {
    w.gtag('event', 'page_view', { page_path: path, page_title: title });
  }
}

/**
 * Formats a concise Open Graph / Twitter description for an individual job page:
 * company, location, qualification, and experience within 150 characters.
 */
export function buildJobSocialDescription(job: PharmaJob): string {
  const cleanCompany = (job.companyType || SITE_BRAND_NAME).trim().replace(/\s+/g, ' ');
  const cleanLocation = (job.location || 'India').trim().replace(/\s+/g, ' ');
  const cleanQualification = (job.education || '').trim().replace(/\s+/g, ' ');
  const cleanExperience = (job.experience || '').trim().replace(/\s+/g, ' ');

  const parts = [
    `${cleanCompany}, ${cleanLocation}`,
    cleanQualification ? `Qualification: ${cleanQualification}` : '',
    cleanExperience ? `Experience: ${cleanExperience}` : '',
  ].filter(Boolean);

  const text = `${parts.join('. ')}.`;
  if (text.length <= 150) return text;
  const sliced = text.slice(0, 147);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 100 ? sliced.slice(0, lastSpace) : sliced).replace(/[.,;:\s]+$/, '')}...`;
}

/**
 * Notifies IndexNow whenever a job is published, updated, or deleted.
 * Runs non-blocking so client-side network or CORS restrictions never interrupt the UI.
 */
export async function notifyIndexNow(urls: string[]): Promise<void> {
  const urlList = Array.from(
    new Set(
      urls
        .map((u) => u.trim())
        .filter((u) => u.startsWith(SITE_URL))
    )
  );
  if (urlList.length === 0) return;

  try {
    await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
      },
      body: JSON.stringify({
        host: new URL(SITE_URL).hostname,
        key: INDEXNOW_KEY,
        keyLocation: INDEXNOW_KEY_LOCATION,
        urlList,
      }),
    });
  } catch {
    // Non-blocking best-effort IndexNow notification
  }
}

