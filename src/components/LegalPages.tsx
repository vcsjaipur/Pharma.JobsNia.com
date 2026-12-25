import { ArrowLeft, BadgeCheck, FileText, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { BRAND, PHARMA_JOBS } from '../data/jobs';
import { INDUSTRY_DOMAINS } from '../data/industries';

function LegalBrandBlock() {
  return (
    <div className="mt-8 pt-6 border-t border-[#E6ECF2] text-[13px] text-slate-600 space-y-1.5">
      <div className="font-semibold text-slate-900">{BRAND.name} <span className="font-normal text-slate-500">({BRAND.brandSubtitle})</span></div>
      <div className="text-[12.5px] font-medium text-emerald-700">{BRAND.trustLine}</div>
      <div className="flex flex-wrap gap-x-3 gap-y-1">
        <a href={BRAND.websitePrimary} target="_blank" rel="noreferrer" className="text-[#1D6FD8] hover:underline">
          {BRAND.websitePrimary}
        </a>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1">
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          {BRAND.address}
        </span>
        <a href={`mailto:${BRAND.email}`} className="inline-flex items-center gap-1.5 hover:text-[#1D6FD8]">
          <Mail className="h-3.5 w-3.5 text-[#1D6FD8]" aria-hidden="true" />
          {BRAND.email}
        </a>
        <a href={`tel:${BRAND.phoneIntl}`} className="inline-flex items-center gap-1.5 font-medium text-[#1D6FD8] tabular-nums">
          <Phone className="h-3.5 w-3.5" aria-hidden="true" />
          Call Now {BRAND.phone}
        </a>
      </div>
    </div>
  );
}

export function PrivacyPolicyPage({ onBackHome }: { onBackHome: () => void }) {
  return (
    <main className="bg-[#F7F9FC] min-h-[calc(100vh-140px)] py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-6">
        <button type="button" onClick={onBackHome} className="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-500 hover:text-[#1D6FD8] cursor-pointer">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Back to Home
        </button>

        <article className="bg-white rounded-2xl border border-[#E6ECF2] p-8 sm:p-10 shadow-card space-y-5">
          <div className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1D6FD8]">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" /> Legal Document
          </div>
          <h1 className="font-display text-3xl font-semibold text-slate-900">Privacy Policy</h1>
          <p className="text-[13px] text-slate-500">Last updated: December 2026 · {BRAND.name}</p>

          <div className="space-y-4 text-[14px] leading-relaxed text-slate-600">
            <p>
              <strong>{BRAND.name}</strong>, operating through {BRAND.websitePrimary} from {BRAND.address}, respects the privacy of every pharmaceutical job seeker and corporate employer using our verified recruitment portal.
            </p>
            <h2 className="font-display text-[17px] font-semibold text-slate-900 pt-2">1. Information We Collect</h2>
            <p>
              We collect only information you voluntarily submit during profile registration, application form completion, resume upload, or contact inquiry — including name, mobile number, email ID, educational qualification, pharmaceutical domain experience, skills, preferred location, and CV document.
            </p>
            <h2 className="font-display text-[17px] font-semibold text-slate-900 pt-2">2. Resume Storage, Builder &amp; Job Alerts</h2>
            <p>
              Resumes uploaded via Quick Apply or created inside our Free Resume Builder are kept organized strictly for your job applications — drafts stay locally on your device unless you choose to submit them. We do not sell, rent, or publicly disclose personal candidate contact details to unverified third parties.
            </p>
            <h2 className="font-display text-[17px] font-semibold text-slate-900 pt-2">3. Verified Employer Sharing &amp; Communication</h2>
            <p>
              Candidate resumes are shared only with Verified Corporate Pharmaceutical Employers for matching roles. Free Job Alerts, recruitment updates, and interview coordination are delivered via your chosen channel — Email, WhatsApp, or direct phone call ({BRAND.phone}).
            </p>
            <h2 className="font-display text-[17px] font-semibold text-slate-900 pt-2">4. Data Access &amp; Deletion Requests</h2>
            <p>
              You may review, edit, or request deletion of your profile and resume data at any time by writing to {BRAND.email} or calling {BRAND.phone}.
            </p>
          </div>

          <LegalBrandBlock />
        </article>
      </div>
    </main>
  );
}

export function TermsConditionsPage({ onBackHome }: { onBackHome: () => void }) {
  return (
    <main className="bg-[#F7F9FC] min-h-[calc(100vh-140px)] py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-6">
        <button type="button" onClick={onBackHome} className="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-500 hover:text-[#1D6FD8] cursor-pointer">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Back to Home
        </button>

        <article className="bg-white rounded-2xl border border-[#E6ECF2] p-8 sm:p-10 shadow-card space-y-5">
          <div className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1D6FD8]">
            <FileText className="h-4 w-4" aria-hidden="true" /> Legal Document
          </div>
          <h1 className="font-display text-3xl font-semibold text-slate-900">Terms &amp; Conditions</h1>
          <p className="text-[13px] text-slate-500">Last updated: December 2026 · {BRAND.name}</p>

          <div className="space-y-4 text-[14px] leading-relaxed text-slate-600">
            <p>
              By accessing {BRAND.websitePrimary}, operated by <strong>{BRAND.name}</strong> ({BRAND.address}), you agree to abide by these terms governing our verified pharmaceutical jobs portal.
            </p>
            <h2 className="font-display text-[17px] font-semibold text-slate-900 pt-2">1. 100% Free For Job Seekers</h2>
            <p>
              Registration, Resume Builder, Free Job Alerts, Job Follow, Job Suggestions, and applying to corporate pharma openings are 100% free for job seekers. {BRAND.name} never charges candidates any registration fee, placement fee, or interview fee.
            </p>
            <h2 className="font-display text-[17px] font-semibold text-slate-900 pt-2">2. Verified Corporate Pharma Scope Only</h2>
            <p>
              This portal is dedicated strictly to corporate pharmaceutical roles across Quality Assurance, Quality Control, Production &amp; Manufacturing, Regulatory Affairs, Pharmacovigilance, Clinical Research, Medical Affairs, Sales &amp; Marketing, R&amp;D, and Plant Engineering.
            </p>
            <h2 className="font-display text-[17px] font-semibold text-slate-900 pt-2">3. Accuracy of Candidate &amp; Employer Submissions</h2>
            <p>
              Candidates must submit truthful education, experience, and resume documents. Employers must post only genuine, authorized corporate pharmaceutical openings. {BRAND.name} reserves the right to verify, pause, or remove any listing or account that breaches these rules.
            </p>
            <h2 className="font-display text-[17px] font-semibold text-slate-900 pt-2">4. Jurisdiction &amp; Contact</h2>
            <p>
              These terms are governed by the laws of India with jurisdiction in Jaipur, Rajasthan. For support, email {BRAND.email} or Call Now {BRAND.phone}.
            </p>
          </div>

          <LegalBrandBlock />
        </article>
      </div>
    </main>
  );
}

export function DisclaimerPage({ onBackHome }: { onBackHome: () => void }) {
  return (
    <main className="bg-[#F7F9FC] min-h-[calc(100vh-140px)] py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-6">
        <button type="button" onClick={onBackHome} className="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-500 hover:text-[#1D6FD8] cursor-pointer">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Back to Home
        </button>

        <article className="bg-white rounded-2xl border border-[#E6ECF2] p-8 sm:p-10 shadow-card space-y-5">
          <div className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1D6FD8]">
            <BadgeCheck className="h-4 w-4" aria-hidden="true" /> Portal Notice
          </div>
          <h1 className="font-display text-3xl font-semibold text-slate-900">Disclaimer</h1>
          <p className="text-[13px] text-slate-500">Published by {BRAND.name} · {BRAND.address}</p>

          <div className="space-y-4 text-[14px] leading-relaxed text-slate-600">
            <p>
              The information published on {BRAND.websitePrimary} is maintained by <strong>{BRAND.name}</strong> solely to facilitate verified corporate pharmaceutical career connections.
            </p>
            <p>
              Salary ranges, career progression ladders, experience bands, and domain guides are indicative industry references. Final employment terms, compensation, location, and hiring decisions rest solely with the respective Verified Corporate Pharmaceutical Employer.
            </p>
            <p>
              To protect employer confidentiality during initial screening, job listings identify employers by category (such as Leading MNC Pharma Company, Leading Formulation Company, USFDA Approved Plant, or Leading API Manufacturer) until shortlisted candidates advance to formal interviews.
            </p>
            <p>
              Please verify any recruitment communication directly through our official email ({BRAND.email}) or phone line ({BRAND.phone}). {BRAND.name} does not authorize third parties to collect fees from candidates.
            </p>
          </div>

          <LegalBrandBlock />
        </article>
      </div>
    </main>
  );
}

export function SitemapViewPage({
  onBackHome,
  onNavigatePath,
}: {
  onBackHome: () => void;
  onNavigatePath: (path: string) => void;
}) {
  const staticUrls = [
    { path: '/', label: 'Home Page — Verified Pharma Jobs' },
    { path: '/find-jobs', label: `Find All ${PHARMA_JOBS.length} Verified Corporate Pharma Jobs` },
    { path: '/find-jobs/fresher-jobs', label: 'Fresher Corner — Fresher Pharma Jobs' },
    { path: '/find-jobs/walk-in-jobs', label: 'Walk-in Pharma Drives' },
    { path: '/find-jobs/work-from-home-jobs', label: 'Work From Home & Hybrid Pharma Jobs' },
    { path: '/resources', label: 'Career Guide, Career Finder & Articles' },
    { path: '/resume-builder', label: 'Free Pharma Resume Builder' },
    { path: '/free-job-alerts', label: 'Free Job Alert (Email & WhatsApp)' },
    { path: '/job-follow', label: 'Job Follow — Personalized Feed' },
    { path: '/job-suggest', label: 'Job Suggest — Skill Matcher' },
    { path: '/why-vcs', label: `Why VCS — ${BRAND.name}` },
    { path: '/about', label: `About ${BRAND.name}` },
    { path: '/contact', label: 'Contact Us — Vaishali Nagar, Jaipur' },
    { path: '/privacy-policy', label: 'Privacy Policy' },
    { path: '/terms-conditions', label: 'Terms & Conditions' },
    { path: '/disclaimer', label: 'Disclaimer' },
    { path: '/sitemap.xml', label: 'Sitemap (/sitemap.xml)' },
    { path: '/robots.txt', label: 'Robots.txt (/robots.txt)' },
  ];

  return (
    <main className="bg-[#F7F9FC] min-h-[calc(100vh-140px)] py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-6">
        <button type="button" onClick={onBackHome} className="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-500 hover:text-[#1D6FD8] cursor-pointer">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Back to Home
        </button>

        <section className="bg-white rounded-2xl border border-[#E6ECF2] p-8 sm:p-10 shadow-card space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="font-display text-3xl font-semibold text-slate-900">Portal Sitemap</h1>
              <p className="mt-1 text-[14px] text-slate-500">
                Complete index of pages for {BRAND.websitePrimary}.
              </p>
            </div>
            <a
              href="/sitemap.xml"
              className="px-4 py-2 rounded-lg bg-[#EFF6FF] text-[#1D6FD8] text-[13px] font-semibold hover:bg-blue-100/80"
            >
              Open Raw sitemap.xml
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
            <div>
              <h2 className="font-display text-[15px] font-semibold text-slate-900 mb-3">Core &amp; Legal Pages</h2>
              <ul className="space-y-2 text-[13px]">
                {staticUrls.map((u) => (
                  <li key={u.path}>
                    <button
                      type="button"
                      onClick={() => onNavigatePath(u.path)}
                      className="text-[#1D6FD8] hover:underline text-left cursor-pointer"
                    >
                      {u.label} <span className="text-slate-400">({u.path})</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="font-display text-[15px] font-semibold text-slate-900 mb-3">{INDUSTRY_DOMAINS.length} Pharma &amp; Nutraceuticals Industry Pages</h2>
              <ul className="space-y-2 text-[13px]">
                {INDUSTRY_DOMAINS.map((d) => (
                  <li key={d.slug}>
                    <button
                      type="button"
                      onClick={() => onNavigatePath(`/industries/${d.slug}`)}
                      className="text-[#1D6FD8] hover:underline text-left cursor-pointer"
                    >
                      {d.domain} <span className="text-slate-400">(/industries/{d.slug})</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <LegalBrandBlock />
        </section>
      </div>
    </main>
  );
}

export function RobotsViewPage({ onBackHome }: { onBackHome: () => void }) {
  const robotsContent = [
    `# Robots.txt for ${BRAND.legalName}`,
    `# Website: ${BRAND.websitePrimary}/`,
    `# Email: ${BRAND.email}`,
    `# Call: ${BRAND.phone}`,
    `# Address: ${BRAND.address}`,
    `# llms.txt: ${BRAND.websitePrimary}/llms.txt`,
    '',
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /dashboard/',
    '',
    `Sitemap: ${BRAND.websitePrimary}/sitemap.xml`,
  ].join('\n');

  return (
    <main className="bg-[#F7F9FC] min-h-[calc(100vh-140px)] py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-6">
        <button type="button" onClick={onBackHome} className="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-500 hover:text-[#1D6FD8] cursor-pointer">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Back to Home
        </button>

        <section className="bg-white rounded-2xl border border-[#E6ECF2] p-8 sm:p-10 shadow-card space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="font-display text-3xl font-semibold text-slate-900">Robots.txt</h1>
            <a href="/robots.txt" className="px-4 py-2 rounded-lg bg-[#EFF6FF] text-[#1D6FD8] text-[13px] font-semibold">
              Open Raw robots.txt
            </a>
          </div>
          <pre className="rounded-xl bg-[#F7F9FC] border border-[#E6ECF2] p-5 text-[13px] text-slate-700 overflow-x-auto leading-relaxed">
            {robotsContent}
          </pre>
          <LegalBrandBlock />
        </section>
      </div>
    </main>
  );
}
