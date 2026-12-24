import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Compass,
  FileText,
  GraduationCap,
  HelpCircle,
  Mail,
  Phone,
  X,
} from 'lucide-react';
import { BRAND } from '../data/jobs';
import type { BlogArticle } from '../data/industries';

type ResourceTab =
  | 'overview'
  | 'career-finder'
  | 'resume-services'
  | 'interview-prep'
  | 'counselling'
  | 'training'
  | 'blog';

interface ResourcesPageProps {
  initialTab?: ResourceTab;
  articles: BlogArticle[];
  onBackHome: () => void;
  onStartRegistration: () => void;
}

const EDU_OPTS = ['B.Pharm', 'M.Pharm', 'M.Sc', 'B.Tech', 'B.Sc', 'MBA', 'Pharm.D', 'PhD'] as const;
const EXP_OPTS = ['Fresher', '0-1', '1-3', '3-5', '5+ Years'] as const;
const ENV_OPTS = ['Laboratory', 'Manufacturing Plant', 'Corporate Office', 'Field Sales'] as const;

export function ResourcesPage({
  initialTab = 'overview',
  articles,
  onBackHome,
  onStartRegistration,
}: ResourcesPageProps) {
  const [tab, setTab] = useState<ResourceTab>(initialTab);
  const [activeArticle, setActiveArticle] = useState<BlogArticle | null>(null);

  // Career Finder state
  const [education, setEducation] = useState<string>('M.Pharm');
  const [experience, setExperience] = useState<string>('Fresher');
  const [environment, setEnvironment] = useState<string>('Laboratory');

  const careerResult = useMemo(() => {
    const isFresh = experience === 'Fresher' || experience === '0-1';
    const salaryMap: Record<string, string> = {
      Fresher: '₹2.6 – ₹4.5 LPA',
      '0-1': '₹3.0 – ₹5.0 LPA',
      '1-3': '₹4.5 – ₹9.5 LPA',
      '3-5': '₹7.5 – ₹15 LPA',
      '5+ Years': '₹14 – ₹55+ LPA',
    };

    if (environment === 'Laboratory') {
      return {
        entryPoints: isFresh
          ? ['QC Trainee Chemist', 'Research Associate Trainee (F&D / ADL)', 'Microbiology Trainee']
          : ['QC HPLC / GC Executive', 'Analytical R&D Scientist', 'Method Validation Specialist'],
        roles: ['Quality Control (QC)', 'Research & Development (R&D)', 'Stability & LIMS'],
        skills: ['HPLC', 'GC', 'LC-MS', 'Empower 3', 'GLP', 'ALCOA+', 'Method Validation'],
        progression: ['Trainee', 'Chemist / Officer', 'Senior Scientist', 'Manager QC / ARD', 'GM', 'CSO'],
        salary: salaryMap[experience],
      };
    }
    if (environment === 'Manufacturing Plant') {
      return {
        entryPoints: isFresh
          ? ['Production Trainee (OSD / Sterile)', 'QA Documentation Trainee', 'GET — Pharma Utilities']
          : ['IPQA Executive', 'Production Officer / Executive', 'HVAC / Validation Engineer'],
        roles: ['Production & Manufacturing', 'Quality Assurance (QA)', 'Plant Engineering & Maintenance'],
        skills: ['cGMP', 'IPQA', 'Granulation', 'Aseptic Processing', 'CAPA', 'IQ/OQ/PQ', 'HVAC / BMS'],
        progression: ['Trainee', 'Officer / Executive', 'Manager', 'AGM / DGM', 'Plant Head', 'CEO'],
        salary: salaryMap[experience],
      };
    }
    if (environment === 'Field Sales') {
      return {
        entryPoints: isFresh
          ? ['Territory Business Manager (TBM)', 'Management Trainee — Commercial', 'Key Account Trainee']
          : ['Area Business Manager (ASM)', 'Regional Sales Manager (RSM)', 'Medical Science Liaison (MSL)'],
        roles: ['Pharmaceutical Sales & Marketing', 'Medical Affairs (if Pharm.D / PhD / MD)', 'Institutional Accounts'],
        skills: ['Doctor Detailing', 'Territory Planning', 'Key Accounts', 'IQVIA Analysis', 'KOL Engagement'],
        progression: ['TBM / MR', 'ASM', 'RSM', 'Zonal Head', 'National Sales Head', 'VP Commercial'],
        salary: salaryMap[experience],
      };
    }
    return {
      entryPoints: isFresh
        ? ['RA Documentation Trainee', 'Drug Safety Associate Trainee', 'Clinical Trial Assistant (CTA)']
        : ['eCTD / ANDA Executive', 'Oracle Argus Safety Scientist', 'Clinical Research Associate (CRA)'],
      roles:
        education === 'MBA'
          ? ['Product / Brand Management', 'Supply Chain & Procurement', 'Business Development']
          : ['Regulatory Affairs', 'Pharmacovigilance', 'Clinical Research & Operations', 'Medical Writing'],
      skills: ['CTD / eCTD', 'ANDA / DMF', 'ICSR', 'MedDRA', 'Oracle Argus', 'ICH-GCP', 'MS Office'],
      progression: ['Trainee / Associate', 'Executive', 'Manager', 'Head Department', 'Director', 'VP'],
      salary: salaryMap[experience],
    };
  }, [education, experience, environment]);

  const navItems: Array<{ id: ResourceTab; label: string; icon: typeof Compass }> = [
    { id: 'overview', label: 'All Resources', icon: BookOpen },
    { id: 'career-finder', label: 'Career Finder', icon: Compass },
    { id: 'resume-services', label: 'Resume Services', icon: FileText },
    { id: 'interview-prep', label: 'Interview Prep', icon: HelpCircle },
    { id: 'counselling', label: 'Career Counselling', icon: GraduationCap },
    { id: 'training', label: 'Training Guidance', icon: BadgeCheck },
    { id: 'blog', label: 'Blog / Guide (6)', icon: BookOpen },
  ];

  return (
    <main className="bg-[#F7F9FC] min-h-[calc(100vh-140px)]">
      <section className="bg-white border-b border-[#E6ECF2]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-500 hover:text-[#1D6FD8] mb-4 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Home</span>
          </button>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#0F2A56]">
            Pharma Career Guide &amp; Resources
          </h1>
          <p className="mt-1.5 text-[15px] text-slate-600">
            Practical tools, interview questions &amp; ATS resume tips by {BRAND.name} ({BRAND.brandSubtitle}).
          </p>

          <div className="mt-6 flex gap-2 overflow-x-auto pb-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`px-3.5 py-2 rounded-lg text-[13px] font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  tab === item.id
                    ? 'bg-[#EFF6FF] text-[#1D6FD8] font-semibold'
                    : 'text-slate-600 hover:bg-[#F7F9FC]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-10">
        {tab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { id: 'career-finder', title: 'Career Finder Tool', desc: 'Pick Education, Experience & Work Environment to see best-fit pharma roles and salary paths.' },
              { id: 'resume-services', title: 'Resume Services', desc: 'ATS-friendly corporate pharmaceutical resume guidelines verified for recruiter screening.' },
              { id: 'interview-prep', title: 'Interview Preparation', desc: 'Domain-wise technical questions and mock interview guidance from VCS specialists.' },
              { id: 'counselling', title: 'Career Counselling', desc: 'Structured advice tailored to B.Pharm, M.Pharm, M.Sc, Pharm.D, B.Tech, and MBA candidates.' },
              { id: 'training', title: 'Training Guidance', desc: 'Essential learning paths in GMP, GDP, GLP, Pharmacovigilance, RA, and Clinical Research.' },
              { id: 'blog', title: 'Blog / Career Guide', desc: '6 concise corporate pharmaceutical career articles written for Verified Candidates.' },
            ].map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() => setTab(card.id as ResourceTab)}
                className="bg-white rounded-2xl border border-[#E6ECF2] p-6 text-left shadow-card hover:shadow-card-hover transition-all cursor-pointer flex flex-col justify-between gap-4"
              >
                <div>
                  <h2 className="font-display text-[18px] font-semibold text-slate-900">{card.title}</h2>
                  <p className="mt-2 text-[14px] text-slate-600 leading-relaxed">{card.desc}</p>
                </div>
                <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#1D6FD8]">
                  Open <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </button>
            ))}
          </div>
        )}

        {tab === 'career-finder' && (
          <div className="bg-white rounded-2xl border border-[#E6ECF2] p-6 sm:p-8 space-y-8">
            <div>
              <h2 className="font-display text-2xl font-semibold text-slate-900">
                Pharma Career Finder Tool
              </h2>
              <p className="mt-1 text-[14px] text-slate-500">
                Select your background to view recommended Entry Points, Best-Fit Domains, Key Skills, Salary Range, and Career Progression.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[13px] font-medium text-slate-700 mb-1.5">Education</label>
                <select
                  value={education}
                  onChange={(e) => setEducation(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#E6ECF2] bg-white text-[14px]"
                >
                  {EDU_OPTS.map((e) => <option key={e} value={e}>{e}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[13px] font-medium text-slate-700 mb-1.5">Experience</label>
                <select
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#E6ECF2] bg-white text-[14px]"
                >
                  {EXP_OPTS.map((e) => <option key={e} value={e}>{e}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[13px] font-medium text-slate-700 mb-1.5">Work Environment</label>
                <select
                  value={environment}
                  onChange={(e) => setEnvironment(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#E6ECF2] bg-white text-[14px]"
                >
                  {ENV_OPTS.map((e) => <option key={e} value={e}>{e}</option>)}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-[#E6ECF2]">
              <div className="p-5 rounded-xl bg-[#F7F9FC] space-y-2">
                <div className="text-[12px] font-semibold text-[#1D6FD8]">Best-Fit Entry Points / Titles</div>
                <ul className="space-y-1 text-[14px] font-medium text-slate-800 list-disc pl-5">
                  {careerResult.entryPoints.map((role) => <li key={role}>{role}</li>)}
                </ul>
              </div>
              <div className="p-5 rounded-xl bg-[#F0FDF4] space-y-2">
                <div className="text-[12px] font-semibold text-[#15803D]">Indicative Salary Range</div>
                <div className="font-display text-2xl font-semibold text-[#15803D] tabular-nums">
                  {careerResult.salary}
                </div>
                <p className="text-[13px] text-slate-600">
                  Best-Fit Domains: {careerResult.roles.join(' · ')}
                </p>
              </div>
              <div className="p-5 rounded-xl bg-[#F7F9FC] space-y-2">
                <div className="text-[12px] font-semibold text-[#1D6FD8]">Key Skills To Build</div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {careerResult.skills.map((s) => (
                    <span key={s} className="px-2.5 py-1 rounded-md bg-white border border-[#E6ECF2] text-[12px] text-slate-700 font-medium">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
              <div className="p-5 rounded-xl bg-[#EFF6FF] space-y-2">
                <div className="text-[12px] font-semibold text-[#1D6FD8]">Career Progression Path</div>
                <div className="flex flex-wrap items-center gap-1.5 text-[13px] font-medium text-slate-800 pt-1">
                  {careerResult.progression.map((p, i) => (
                    <span key={p} className="inline-flex items-center gap-1.5">
                      <span>{p}</span>
                      {i < careerResult.progression.length - 1 && <ArrowRight className="h-3 w-3 text-[#1D6FD8]" />}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onStartRegistration}
              className="px-6 py-2.5 rounded-xl bg-[#1D6FD8] text-white text-[14px] font-semibold hover:bg-[#1558B0] cursor-pointer"
            >
              Create Verified Profile For These Roles
            </button>
          </div>
        )}

        {tab === 'resume-services' && (
          <div className="bg-white rounded-2xl border border-[#E6ECF2] p-7 sm:p-9 space-y-5 max-w-3xl">
            <h2 className="font-display text-2xl font-semibold text-slate-900">ATS-Friendly Pharma Resume Services</h2>
            <p className="text-[15px] text-slate-600 leading-relaxed">
              Corporate pharma recruiters shortlist resumes that clearly present dosage-form exposure, instrumentation, regulatory audits, and clean formatting under 5 MB PDF/DOCX.
            </p>
            <ul className="space-y-2 text-[14px] text-slate-700 list-disc pl-5">
              <li>Clean single-column ATS layout highlighting Core Pharma Domain &amp; Keywords</li>
              <li>Dedicated Regulatory Exposure summary (USFDA, EU-GMP, MHRA, WHO-GMP)</li>
              <li>Direct review by Vardhman Consultancy Services Jaipur desk</li>
            </ul>
            <div className="flex flex-wrap gap-3 pt-2">
              <a href={`mailto:${BRAND.email}?subject=ATS%20Pharma%20Resume%20Review`} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1D6FD8] text-white text-[13px] font-semibold">
                <Mail className="h-4 w-4" /> Email Resume ({BRAND.email})
              </a>
              <a href={`tel:${BRAND.phoneIntl}`} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#16A34A] text-white text-[13px] font-semibold tabular-nums">
                <Phone className="h-4 w-4" /> Call Now {BRAND.phone}
              </a>
            </div>
          </div>
        )}

        {tab === 'interview-prep' && (
          <div className="bg-white rounded-2xl border border-[#E6ECF2] p-7 sm:p-9 space-y-5 max-w-3xl">
            <h2 className="font-display text-2xl font-semibold text-slate-900">Interview Preparation &amp; Mock Interviews</h2>
            <p className="text-[15px] text-slate-600 leading-relaxed">
              Prepare with domain-wise technical questions covering Quality Assurance, Quality Control, Production, Regulatory Affairs, Pharmacovigilance, Clinical Research, R&amp;D, and Sales.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px] text-slate-700">
              {['QA: ALCOA+, CAPA & Audit Readiness', 'QC: HPLC/GC Troubleshooting & OOS', 'Production: Annex 1, BMR & Yield', 'RA: eCTD Modules & ANDA Variations', 'PV: Seriousness, MedDRA & PSUR', 'Clinical: ICH-GCP, SDV & eTMF'].map((q) => (
                <div key={q} className="p-3.5 rounded-xl bg-[#F7F9FC] font-medium">{q}</div>
              ))}
            </div>
          </div>
        )}

        {tab === 'counselling' && (
          <div className="bg-white rounded-2xl border border-[#E6ECF2] p-7 sm:p-9 space-y-5 max-w-3xl">
            <h2 className="font-display text-2xl font-semibold text-slate-900">Career Counselling By Education &amp; Experience</h2>
            <p className="text-[15px] text-slate-600 leading-relaxed">
              Unsure whether to choose Quality Assurance, Regulatory Affairs, Pharmacovigilance, Clinical Operations, or R&amp;D? Connect with {BRAND.name} for clear, unbiased career mapping tailored to your degree and goals.
            </p>
            <a href={`tel:${BRAND.phoneIntl}`} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#16A34A] text-white text-[13px] font-semibold tabular-nums">
              <Phone className="h-4 w-4" /> Call Now {BRAND.phone}
            </a>
          </div>
        )}

        {tab === 'training' && (
          <div className="bg-white rounded-2xl border border-[#E6ECF2] p-7 sm:p-9 space-y-5 max-w-3xl">
            <h2 className="font-display text-2xl font-semibold text-slate-900">Pharma Training Guidance</h2>
            <p className="text-[15px] text-slate-600">
              Focused corporate readiness modules recommended for freshers and growing pharma professionals:
            </p>
            <div className="flex flex-wrap gap-2">
              {['GMP / cGMP', 'GDP (Documentation)', 'GLP (Laboratory)', 'Pharmacovigilance (ICSR / Argus)', 'Regulatory Affairs (CTD / eCTD)', 'Clinical Research (ICH-GCP)'].map((t) => (
                <span key={t} className="px-3.5 py-2 rounded-xl bg-[#EFF6FF] text-[#1D6FD8] text-[13px] font-semibold">
                  {t}
                </span>
              ))}
            </div>
          </div>
        )}

        {tab === 'blog' && (
          <div className="space-y-5">
            <h2 className="font-display text-2xl font-semibold text-slate-900">
              Blog / Pharma Career Guide ({articles.length} Articles)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {articles.slice(0, 6).map((article) => (
                <article
                  key={article.id}
                  onClick={() => setActiveArticle(article)}
                  className="bg-white rounded-2xl border border-[#E6ECF2] p-6 shadow-card hover:shadow-card-hover transition-all cursor-pointer flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="text-[12px] text-[#1D6FD8] font-medium">
                      {article.category} · {article.readTime}
                    </div>
                    <h3 className="mt-2 font-display text-[17px] font-semibold text-slate-900 leading-snug">
                      {article.title}
                    </h3>
                    <p className="mt-2 text-[13px] text-slate-600 leading-relaxed">
                      {article.summary}
                    </p>
                  </div>
                  <div className="text-[12px] text-slate-400 flex items-center justify-between pt-3 border-t border-[#E6ECF2]">
                    <span className="tabular-nums">{article.publishedAt}</span>
                    <span className="font-semibold text-[#1D6FD8]">Read Article</span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Article Reader Modal */}
      {activeArticle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/30"
          onClick={() => setActiveArticle(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-2xl bg-white rounded-2xl border border-[#E6ECF2] shadow-2xl p-6 sm:p-8 space-y-4 max-h-[85vh] overflow-y-auto animate-modal-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-[12px] font-semibold text-[#1D6FD8]">
                  {activeArticle.category} · {activeArticle.readTime} · {activeArticle.publishedAt}
                </div>
                <h2 className="mt-1 font-display text-2xl font-semibold text-slate-900">
                  {activeArticle.title}
                </h2>
              </div>
              <button type="button" onClick={() => setActiveArticle(null)} className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3 text-[15px] leading-relaxed text-slate-600 border-t border-[#E6ECF2] pt-4">
              {activeArticle.content.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
