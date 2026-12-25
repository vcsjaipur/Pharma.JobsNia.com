import { useState, type FormEvent } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  BellRing,
  BookOpen,
  Bookmark,
  Briefcase,
  Building2,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileText,
  GraduationCap,
  Heart,
  HelpCircle,
  IndianRupee,
  MapPin,
  MessageCircle,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserPlus,
  Users,
} from 'lucide-react';
import heroPanoramaImg from '../assets/images/hero_panorama_pharma_2027_1798119509894.jpg';
import indiaPanoramaImg from '../assets/images/india_pharma_panorama_2027_1798119509810.jpg';
import pharmaCareerGrowthImg from '../assets/images/pharma_career_growth_1798112897140.jpg';
import {
  BRAND,
  PHARMA_DOMAINS,
  PHARMA_JOBS,
  buildWhatsAppApplyUrl,
  formatSalaryDisplay,
  getCompanyDisplayLabel,
  getLocationJobCount,
  type DomainName,
  type ExperienceBucket,
  type PharmaJob,
} from '../data/jobs';
import { DOMAIN_COLOR_THEMES } from '../data/domainColors';
import { SeoContentSections } from './SeoContentSections';

interface HomePageProps {
  jobs?: PharmaJob[];
  savedIds: Set<string>;
  appliedIds: Set<string>;
  onToggleSave: (jobId: string) => void;
  onSelectJob: (job: PharmaJob) => void;
  onApplyJob: (job: PharmaJob) => void;
  onSearchSubmit: (params: { query: string; domain: string; location: string; experience?: string }) => void;
  onSelectDomain: (domain: DomainName) => void;
  onViewAllJobs: () => void;
  onStartRegistration: () => void;
  onNavigateEmployerPortal: () => void;
  onRequestManpower: () => void;
  onOpenFresherZone: () => void;
  onOpenExperiencedJobs?: () => void;
  onNavigateIndustry?: (slug: string) => void;
  onOpenCareerGuide: (tab: 'overview' | 'career-finder' | 'blog' | 'interview-prep' | 'resume-services') => void;
  onOpenCandidateTool: (tab: 'resume-builder' | 'free-job-alerts' | 'job-follow' | 'job-suggest') => void;
}

const LOCATION_OPTIONS = [
  'All Locations',
  'Jaipur',
  'Baddi',
  'Hyderabad',
  'Mumbai',
  'Ahmedabad',
  'Bengaluru',
  'Pune',
  'Indore',
  'Vadodara',
  'Delhi NCR',
  'Pan India',
];

const EXPERIENCE_OPTIONS: ExperienceBucket[] = [
  '0-1 Years',
  '1-3 Years',
  '3-6 Years',
  '6-10 Years',
  '10-15 Years',
  '15+ Years',
];

const POPULAR_TAGS: Array<{ label: string; query: string; classes: string; fresher?: boolean }> = [
  { label: 'MR Jobs', query: 'MR', classes: 'bg-rose-50/95 text-rose-700 border-rose-200 hover:bg-rose-100' },
  { label: 'QA Jobs', query: 'QA', classes: 'bg-green-50/95 text-green-700 border-green-200 hover:bg-green-100' },
  { label: 'Production Jobs', query: 'Production', classes: 'bg-orange-50/95 text-orange-700 border-orange-200 hover:bg-orange-100' },
  { label: 'Fresher Jobs', query: '', classes: 'bg-blue-50/95 text-blue-700 border-blue-200 hover:bg-blue-100', fresher: true },
  { label: 'Quality Control', query: 'QC', classes: 'bg-emerald-50/95 text-emerald-700 border-emerald-200 hover:bg-emerald-100' },
  { label: 'Pharmacovigilance', query: 'Pharmacovigilance', classes: 'bg-teal-50/95 text-teal-700 border-teal-200 hover:bg-teal-100' },
  { label: 'Clinical Research', query: 'Clinical', classes: 'bg-cyan-50/95 text-cyan-700 border-cyan-200 hover:bg-cyan-100' },
  { label: 'Nutraceuticals', query: 'Nutraceutical', classes: 'bg-lime-50/95 text-lime-800 border-lime-300 hover:bg-lime-100' },
];

const DEPARTMENT_SUBTITLES: Record<DomainName, string> = {
  'Research & Development (R&D)': 'Formulation, ADL, Pre-Formulation',
  'Quality Control': 'HPLC, GC, Microbiology, GLP',
  'Quality Assurance': 'GMP, QMS, Validation, Audits',
  'Production & Manufacturing': 'OSD, Injectables, API, Aseptic',
  'Regulatory Affairs': 'Dossier, eCTD, ANDA, Submissions',
  'Pharmaceutical Sales & Marketing': 'MR, ASM, Product & Key Accounts',
  'Clinical Research & Operations': 'CRA, CRC, CDM, ICH-GCP Trials',
  Pharmacovigilance: 'ICSR, MedDRA, Argus, Drug Safety',
  'Medical Affairs': 'MSL, Medical Advisor, Writing',
  'Plant Engineering & Maintenance': 'Supply Chain, HVAC, BMS, EHS',
  Nutraceuticals: 'Supplements, FSSAI, Probiotics, Wellness',
};

const DOMAIN_TOP_ACCENTS: Record<DomainName, string> = {
  'Research & Development (R&D)': 'from-blue-600 via-sky-500 to-cyan-500',
  'Quality Control': 'from-emerald-600 via-green-500 to-teal-500',
  'Quality Assurance': 'from-green-600 via-emerald-500 to-lime-500',
  'Production & Manufacturing': 'from-orange-500 via-amber-500 to-rose-500',
  'Regulatory Affairs': 'from-purple-600 via-violet-500 to-indigo-500',
  'Pharmaceutical Sales & Marketing': 'from-rose-600 via-pink-500 to-orange-500',
  'Clinical Research & Operations': 'from-teal-600 via-cyan-500 to-sky-500',
  Pharmacovigilance: 'from-cyan-600 via-teal-500 to-emerald-500',
  'Medical Affairs': 'from-cyan-700 via-sky-600 to-blue-500',
  'Plant Engineering & Maintenance': 'from-indigo-600 via-blue-600 to-purple-500',
  Nutraceuticals: 'from-lime-500 via-emerald-500 to-teal-500',
};

const LOCATION_CARDS: Array<{
  name: string;
  subtitle: string;
  colorClasses: string;
  topBar: string;
  badgeText: string;
}> = [
  {
    name: 'Jaipur',
    subtitle: 'Rajasthan HQ Hub',
    colorClasses: 'bg-blue-50/90 border-blue-200/90 hover:border-blue-400',
    topBar: 'from-blue-600 to-cyan-500',
    badgeText: 'text-blue-700',
  },
  {
    name: 'Baddi',
    subtitle: 'Manufacturing Belt',
    colorClasses: 'bg-orange-50/90 border-orange-200/90 hover:border-orange-400',
    topBar: 'from-orange-500 to-amber-500',
    badgeText: 'text-orange-700',
  },
  {
    name: 'Hyderabad',
    subtitle: 'Bulk Drug & PV Hub',
    colorClasses: 'bg-emerald-50/90 border-emerald-200/90 hover:border-emerald-400',
    topBar: 'from-emerald-600 to-teal-500',
    badgeText: 'text-emerald-700',
  },
  {
    name: 'Mumbai',
    subtitle: 'Corporate & RA HQ',
    colorClasses: 'bg-purple-50/90 border-purple-200/90 hover:border-purple-400',
    topBar: 'from-purple-600 to-indigo-500',
    badgeText: 'text-purple-700',
  },
  {
    name: 'Ahmedabad',
    subtitle: 'OSD & R&D Cluster',
    colorClasses: 'bg-rose-50/90 border-rose-200/90 hover:border-rose-400',
    topBar: 'from-rose-500 to-pink-500',
    badgeText: 'text-rose-700',
  },
  {
    name: 'Pan India',
    subtitle: 'All Indian Pharma Cities',
    colorClasses: 'bg-indigo-50/90 border-indigo-200/90 hover:border-indigo-400',
    topBar: 'from-indigo-600 via-blue-600 to-cyan-500',
    badgeText: 'text-indigo-700',
  },
];

const FEATURED_LATEST_IDS = ['qa-01', 'qc-02', 'pm-02', 'ra-02', 'pv-01', 'sm-02'];

const CAREER_GUIDE_CARDS: Array<{
  title: string;
  desc: string;
  tag: string;
  icon: typeof BookOpen;
  cardClasses: string;
  topBar: string;
  iconClass: string;
  tagClass: string;
  linkClass: string;
  tab: 'blog' | 'interview-prep' | 'resume-services' | 'career-finder';
}> = [
  {
    title: 'How to Get a Corporate Pharma Job in India',
    desc: 'Step-by-step roadmap to shortlist verified openings and stand out with regulatory-ready profiles.',
    tag: 'Career Strategy',
    icon: BookOpen,
    cardClasses: 'bg-sky-50/90 border-sky-200/90 hover:border-blue-400',
    topBar: 'from-blue-600 via-sky-500 to-cyan-500',
    iconClass: 'bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-sm',
    tagClass: 'text-blue-800',
    linkClass: 'text-blue-700',
    tab: 'blog',
  },
  {
    title: 'Interview Questions by Department',
    desc: 'Real technical & cGMP questions asked in R&D, QC, QA, Production, RA, PV, Clinical & Sales interviews.',
    tag: 'Interview Prep',
    icon: HelpCircle,
    cardClasses: 'bg-purple-50/90 border-purple-200/90 hover:border-purple-400',
    topBar: 'from-purple-600 via-violet-500 to-fuchsia-500',
    iconClass: 'bg-gradient-to-br from-purple-600 to-indigo-600 text-white shadow-sm',
    tagClass: 'text-purple-800',
    linkClass: 'text-purple-700',
    tab: 'interview-prep',
  },
  {
    title: 'ATS Resume Tips',
    desc: 'Format your B.Pharm, M.Pharm or M.Sc CV cleanly with keywords that pass corporate pharma screening.',
    tag: 'Resume Guide',
    icon: FileText,
    cardClasses: 'bg-emerald-50/90 border-emerald-200/90 hover:border-emerald-400',
    topBar: 'from-emerald-600 via-green-500 to-teal-500',
    iconClass: 'bg-gradient-to-br from-emerald-600 to-teal-500 text-white shadow-sm',
    tagClass: 'text-emerald-800',
    linkClass: 'text-emerald-700',
    tab: 'resume-services',
  },
  {
    title: 'Best Entry-Level Roles for Freshers',
    desc: 'Compare starting paths, skills & salary bands for trainees across labs, plants, desk roles & field sales.',
    tag: 'Fresher Guide',
    icon: GraduationCap,
    cardClasses: 'bg-amber-50/95 border-amber-200/90 hover:border-orange-400',
    topBar: 'from-orange-500 via-amber-500 to-rose-500',
    iconClass: 'bg-gradient-to-br from-orange-500 to-rose-500 text-white shadow-sm',
    tagClass: 'text-orange-800',
    linkClass: 'text-orange-700',
    tab: 'career-finder',
  },
];

export function HomePage({
  jobs,
  savedIds,
  appliedIds,
  onToggleSave,
  onSelectJob,
  onApplyJob,
  onSearchSubmit,
  onSelectDomain,
  onViewAllJobs,
  onStartRegistration,
  onNavigateEmployerPortal,
  onRequestManpower,
  onOpenFresherZone,
  onOpenExperiencedJobs,
  onNavigateIndustry,
  onOpenCareerGuide,
  onOpenCandidateTool,
}: HomePageProps) {
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState('All Locations');
  const [experience, setExperience] = useState('All Experience');

  const sourceJobs = jobs && jobs.length > 0 ? jobs : PHARMA_JOBS;
  const totalJobsCount = sourceJobs.length;
  const domainCounts = sourceJobs.reduce<Record<DomainName, number>>((acc, job) => {
    acc[job.domain] = (acc[job.domain] || 0) + 1;
    return acc;
  }, {} as Record<DomainName, number>);
  const featuredLatestJobs = (() => {
    const picked = FEATURED_LATEST_IDS.map((id) => sourceJobs.find((j) => j.id === id)).filter(
      (j): j is PharmaJob => Boolean(j)
    );
    if (picked.length >= 6) return picked.slice(0, 6);
    const seen = new Set(picked.map((j) => j.id));
    for (const j of sourceJobs) {
      if (!seen.has(j.id)) {
        picked.push(j);
        seen.add(j.id);
      }
      if (picked.length >= 6) break;
    }
    return picked;
  })();
  const topHubNames = ['Jaipur', 'Baddi', 'Hyderabad', 'Mumbai', 'Ahmedabad'];
  const topHubsTotal = topHubNames.reduce(
    (sum, name) => sum + getLocationJobCount(name, sourceJobs),
    0
  );
  const otherCitiesTotal = Math.max(0, totalJobsCount - topHubsTotal);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSearchSubmit({ query, domain: 'All Domains', location, experience });
  };

  return (
    <main className="overflow-x-clip">
      {/* 1. HERO PANORAMA — 2027 Colourful Wide-Angle Campus Experience */}
      <section className="bg-panorama-hero pt-8 pb-12 sm:pt-11 sm:pb-14 border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#1D6FD8] bg-white/85 border border-blue-200/80 shadow-xs rounded-full px-4 py-1 mb-4">
              <BadgeCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{BRAND.since} · India&apos;s Corporate Pharma Jobs Portal</span>
            </div>

            <h1 className="font-display font-extrabold tracking-tight text-[#0F2A56] text-[clamp(2.25rem,4.7vw,3.85rem)] leading-[1.06] [text-wrap:balance]">
              Find Your Dream{' '}
              <span className="bg-gradient-to-r from-[#1D6FD8] via-indigo-600 to-teal-600 bg-clip-text text-transparent">
                Pharma Job
              </span>
            </h1>

            <p className="mt-3.5 text-[15.5px] sm:text-[17px] leading-relaxed text-slate-600 max-w-2xl mx-auto">
              Browse{' '}
              <span className="font-bold text-[#0F2A56] tabular-nums">{totalJobsCount} live corporate openings</span>{' '}
              across {PHARMA_DOMAINS.length} core pharma &amp; nutraceutical departments.{' '}
              <span className="text-emerald-700 font-semibold">100% Free</span> for Job Seekers · No Login Needed to Apply.
            </p>
          </div>

          {/* Frosted Panoramic Search Bar: Job Title | Location | Any Experience | Search Jobs */}
          <form
            onSubmit={handleSubmit}
            className="mt-7 glass-panorama rounded-2xl p-2 max-w-5xl mx-auto"
          >
            <div className="grid grid-cols-1 md:grid-cols-[1.35fr_1fr_1.15fr_auto] gap-2">
              <label className="relative flex items-center min-w-0">
                <Search className="h-4 w-4 text-[#1D6FD8] absolute left-3.5 pointer-events-none" aria-hidden="true" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Job Title or Keyword..."
                  aria-label="Job Title"
                  className="w-full h-12 pl-10 pr-3 rounded-xl text-[14.5px] text-slate-900 placeholder:text-slate-400 bg-transparent hover:bg-white/80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D6FD8]/25 transition-colors"
                />
              </label>

              <label className="relative flex items-center min-w-0 md:border-l md:border-slate-200/90">
                <MapPin className="h-4 w-4 text-orange-500 absolute left-3.5 pointer-events-none" aria-hidden="true" />
                <select
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  aria-label="Location"
                  className="w-full h-12 pl-10 pr-3 rounded-xl text-[14px] font-medium text-slate-800 bg-transparent hover:bg-white/80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D6FD8]/25 cursor-pointer"
                >
                  {LOCATION_OPTIONS.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </label>

              <label className="relative flex items-center min-w-0 md:border-l md:border-slate-200/90">
                <Briefcase className="h-4 w-4 text-purple-600 absolute left-3.5 pointer-events-none" aria-hidden="true" />
                <select
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                  aria-label="Experience"
                  className="w-full h-12 pl-10 pr-3 rounded-xl text-[14px] font-medium text-slate-800 bg-transparent hover:bg-white/80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D6FD8]/25 cursor-pointer"
                >
                  <option value="All Experience">Any Experience</option>
                  {EXPERIENCE_OPTIONS.map((exp) => (
                    <option key={exp} value={exp}>
                      {exp}
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="submit"
                className="h-12 px-6 rounded-xl bg-gradient-to-r from-[#1D6FD8] via-indigo-600 to-purple-600 text-white text-[14px] font-semibold hover:brightness-105 transition-all whitespace-nowrap shrink-0 cursor-pointer shadow-md shadow-indigo-200/70"
              >
                Search Jobs
              </button>
            </div>
          </form>

          {/* Popular Quick Filters */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <span className="text-[12px] font-semibold text-slate-500 mr-1">Popular:</span>
            {POPULAR_TAGS.map((tag) => (
              <button
                key={tag.label}
                type="button"
                onClick={() =>
                  tag.fresher
                    ? onOpenFresherZone()
                    : onSearchSubmit({
                        query: tag.query,
                        domain: 'All Domains',
                        location: 'All Locations',
                        experience: 'All Experience',
                      })
                }
                className={`px-3.5 py-1 rounded-full border text-[12px] font-semibold transition-all hover:-translate-y-0.5 cursor-pointer shadow-2xs ${tag.classes}`}
              >
                {tag.label}
              </button>
            ))}
          </div>

          {/* Wide-Angle 2027 Panoramic Hero Showcase */}
          <div className="mt-7 relative rounded-3xl overflow-hidden border-[5px] border-white shadow-[0_24px_60px_-20px_rgba(15,42,86,0.28)] bg-gradient-to-br from-sky-100 via-indigo-50 to-emerald-50 aspect-[16/9] sm:aspect-[16/7] lg:aspect-[21/8] group">
            <img
              src={heroPanoramaImg}
              alt="Pharma jobs in India — QA QC production R&D and fresher pharmacy professionals at a modern pharmaceutical campus"
              fetchPriority="high"
              decoding="async"
              referrerPolicy="no-referrer"
              className="photo-card-img w-full h-full object-cover object-center"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#091834]/85 via-[#091834]/22 to-transparent pointer-events-none"
              aria-hidden="true"
            />
            <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6 lg:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-white">
              <div className="grid grid-cols-3 gap-4 sm:gap-9 max-w-2xl">
                <div>
                  <div className="font-display font-extrabold text-xl sm:text-3xl leading-none tabular-nums">
                    {totalJobsCount}
                  </div>
                  <div className="mt-1 text-[11px] sm:text-[13px] font-medium text-sky-100">
                    Live Corporate Jobs
                  </div>
                </div>
                <div className="border-l border-white/25 pl-4 sm:pl-8">
                  <div className="font-display font-extrabold text-xl sm:text-3xl leading-none tabular-nums">
                    {PHARMA_DOMAINS.length}
                  </div>
                  <div className="mt-1 text-[11px] sm:text-[13px] font-medium text-sky-100">
                    Pharma Departments
                  </div>
                </div>
                <div className="border-l border-white/25 pl-4 sm:pl-8">
                  <div className="font-display font-extrabold text-xl sm:text-3xl leading-none">
                    100% Free
                  </div>
                  <div className="mt-1 text-[11px] sm:text-[13px] font-medium text-emerald-200">
                    For Job Seekers
                  </div>
                </div>
              </div>
              <div className="hidden md:flex items-center gap-1.5 text-[12.5px] font-semibold text-white/95 whitespace-nowrap">
                <MapPin className="h-4 w-4 text-amber-300 shrink-0" aria-hidden="true" />
                <span>All India Coverage · Jaipur HQ</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. TWO LUMINOUS MARQUEE CARDS: Find Jobs - For Candidates & Post a Job - For Employers */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-6 relative z-10 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <button
            type="button"
            onClick={onViewAllJobs}
            className="group panorama-card rounded-3xl bg-gradient-to-br from-[#0E5FD8] via-[#3454D1] to-[#0D9488] border border-white/25 text-white p-6 sm:p-7 text-left shadow-xl shadow-blue-200/60 cursor-pointer flex flex-col justify-between gap-4"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-sky-100 mb-2">
                  <Users className="h-3.5 w-3.5" aria-hidden="true" />
                  100% Free · No Login Needed
                </span>
                <h2 className="font-display text-2xl sm:text-[26px] font-bold leading-snug">
                  Find Jobs - For Candidates
                </h2>
                <p className="mt-2 text-[14px] text-blue-50 leading-relaxed max-w-md">
                  Explore all {totalJobsCount} live corporate pharma openings across R&amp;D, QC, QA, Production, Regulatory, Clinical &amp; Sales. Apply instantly with your resume PDF.
                </p>
              </div>
              <span className="h-12 w-12 rounded-2xl bg-white/15 border border-white/20 inline-flex items-center justify-center shrink-0">
                <Search className="h-6 w-6 text-white" aria-hidden="true" />
              </span>
            </div>
            <div className="inline-flex items-center gap-2 text-[14px] font-semibold text-white group-hover:translate-x-1 transition-transform">
              <span>Browse All {totalJobsCount} Jobs</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </div>
          </button>

          <button
            type="button"
            onClick={onNavigateEmployerPortal}
            className="group panorama-card rounded-3xl bg-gradient-to-br from-[#F97316] via-[#EA4C57] to-[#9333EA] border border-white/25 text-white p-6 sm:p-7 text-left shadow-xl shadow-rose-200/60 cursor-pointer flex flex-col justify-between gap-4"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-100 mb-2">
                  <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                  For Pharma Companies &amp; HR
                </span>
                <h2 className="font-display text-2xl sm:text-[26px] font-bold leading-snug">
                  Post a Job - For Employers
                </h2>
                <p className="mt-2 text-[14px] text-orange-50 leading-relaxed max-w-md">
                  Hire pre-screened corporate pharma professionals from Fresher to Plant Head. Post jobs, run bulk hiring, or request manpower support.
                </p>
              </div>
              <span className="h-12 w-12 rounded-2xl bg-white/15 border border-white/20 inline-flex items-center justify-center shrink-0">
                <Briefcase className="h-6 w-6 text-white" aria-hidden="true" />
              </span>
            </div>
            <div className="inline-flex items-center gap-2 text-[14px] font-semibold text-white group-hover:translate-x-1 transition-transform">
              <span>Post a Job Now</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </div>
          </button>
        </div>
      </section>

      {/* 3. BROWSE BY DEPARTMENT — Colourful 2027 cards with REAL job counts */}
      <section id="departments-section" className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-[12px] font-bold uppercase tracking-wider text-[#1D6FD8] mb-1">
              DEPARTMENTS
            </p>
            <h2 className="font-display text-2xl sm:text-[31px] font-bold tracking-tight text-[#0F2A56]">
              Browse by Department
            </h2>
            <p className="mt-1.5 text-[15px] text-slate-600">
              Colour-coded corporate pharma functions with live job counts from our database.
            </p>
          </div>
          <button
            type="button"
            onClick={onViewAllJobs}
            className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#1D6FD8] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>View all {totalJobsCount} jobs</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {PHARMA_DOMAINS.map((item) => {
            const theme = DOMAIN_COLOR_THEMES[item];
            const Icon = theme.icon;
            const realCount = domainCounts[item] || 0;
            const topAccent = DOMAIN_TOP_ACCENTS[item];
            return (
              <button
                key={item}
                type="button"
                onClick={() => onSelectDomain(item)}
                className={`group panorama-card relative overflow-hidden rounded-2xl border p-5 pt-6 text-left cursor-pointer shadow-xs flex flex-col justify-between gap-4 ${theme.cardBg} ${theme.cardBorder} ${theme.cardHoverBorder}`}
              >
                <span
                  className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${topAccent}`}
                  aria-hidden="true"
                />
                <div className="flex items-start justify-between gap-2">
                  <span className={`h-10 w-10 rounded-xl inline-flex items-center justify-center shrink-0 shadow-sm ${theme.iconBg}`}>
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className={`px-2.5 py-0.5 rounded-full bg-white/95 text-[12px] font-bold tabular-nums shadow-2xs ${theme.countText}`}>
                    {realCount} {realCount === 1 ? 'Job' : 'Jobs'}
                  </span>
                </div>
                <div>
                  <h3 className="font-display text-[15px] font-bold text-[#0F2A56] leading-snug">
                    {item}
                  </h3>
                  <p className="mt-1 text-[12px] text-slate-600 leading-snug">
                    {DEPARTMENT_SUBTITLES[item]}
                  </p>
                </div>
                <div className={`inline-flex items-center gap-1 text-[12px] font-semibold ${theme.countText}`}>
                  <span>Explore</span>
                  <ChevronRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. LATEST PHARMA JOBS — Sleek 2027 tinted panoramic cards */}
      <section className="bg-panorama-band border-y border-slate-200/75 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
            <div>
              <p className="text-[12px] font-bold uppercase tracking-wider text-emerald-700 mb-1">
                LATEST OPENINGS
              </p>
              <h2 className="font-display text-2xl sm:text-[31px] font-bold tracking-tight text-[#0F2A56]">
                Latest Pharma Jobs
              </h2>
              <p className="mt-1.5 text-[15px] text-slate-600">
                Apply instantly without login or connect directly on WhatsApp.
              </p>
            </div>
            <button
              type="button"
              onClick={onViewAllJobs}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#1D6FD8] to-indigo-600 text-white text-[13px] font-semibold hover:brightness-105 transition-all whitespace-nowrap shrink-0 cursor-pointer shadow-sm shadow-indigo-200/70"
            >
              <span>View All {totalJobsCount} Jobs</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {featuredLatestJobs.map((job) => {
              const isSaved = savedIds.has(job.id);
              const isApplied = appliedIds.has(job.id);
              const theme = DOMAIN_COLOR_THEMES[job.domain];
              const topAccent = DOMAIN_TOP_ACCENTS[job.domain];
              return (
                <article
                  key={job.id}
                  onClick={() => onSelectJob(job)}
                  className={`${theme.jobCardBg} panorama-card relative overflow-hidden rounded-2xl border ${theme.cardBorder} p-5 pt-6 flex flex-col justify-between shadow-card cursor-pointer`}
                >
                  <span
                    className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${topAccent}`}
                    aria-hidden="true"
                  />
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-bold ${theme.badgeBg} ${theme.badgeText}`}>
                        {theme.label}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleSave(job.id);
                        }}
                        aria-label={isSaved ? 'Remove from saved jobs' : 'Save job'}
                        className={`p-1.5 -m-1.5 rounded-lg transition-colors cursor-pointer ${
                          isSaved ? 'text-[#1D6FD8] bg-white/95 shadow-2xs' : 'text-slate-500 hover:text-[#1D6FD8] hover:bg-white/80'
                        }`}
                      >
                        <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-[#1D6FD8]' : ''}`} aria-hidden="true" />
                      </button>
                    </div>

                    <h3 className="mt-3 font-display text-[17.5px] font-bold text-[#0F2A56] leading-snug line-clamp-2">
                      {job.title}
                    </h3>

                    <p className="mt-1.5 text-[13px] font-medium text-slate-700 flex items-center gap-1.5">
                      <Building2 className="h-3.5 w-3.5 text-slate-500 shrink-0" aria-hidden="true" />
                      <span className="truncate">{getCompanyDisplayLabel(job)}</span>
                    </p>

                    <div className="mt-3.5 pt-3 border-t border-slate-900/10 flex flex-wrap items-center gap-x-3.5 gap-y-2 text-[12.5px] text-slate-700 tabular-nums">
                      <span className="inline-flex items-center gap-1 font-medium">
                        <MapPin className="h-3.5 w-3.5 text-slate-500 shrink-0" aria-hidden="true" />
                        <span>{job.location}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium">
                        <Clock className="h-3.5 w-3.5 text-slate-500 shrink-0" aria-hidden="true" />
                        <span>{job.experience}</span>
                      </span>
                      <span className="inline-flex items-center gap-0.5 font-bold text-emerald-800">
                        <IndianRupee className="h-3.5 w-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
                        <span>{formatSalaryDisplay(job.salary).replace(/^₹\s*/, '')}</span>
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 pt-3.5 border-t border-slate-900/10 grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onApplyJob(job);
                      }}
                      className={`inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-xl text-[13px] font-semibold transition-all whitespace-nowrap cursor-pointer ${
                        isApplied
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-gradient-to-r from-[#1D6FD8] to-indigo-600 text-white hover:brightness-105 shadow-xs'
                      }`}
                    >
                      {isApplied ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Applied</span>
                        </>
                      ) : (
                        <>
                          <Send className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Apply Now</span>
                        </>
                      )}
                    </button>
                    <a
                      href={buildWhatsAppApplyUrl(job)}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-xl bg-gradient-to-r from-[#16A34A] to-teal-600 text-white text-[13px] font-semibold hover:brightness-105 transition-all whitespace-nowrap shadow-xs"
                    >
                      <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. BROWSE BY LOCATION — India Pharma Hub Panoramic Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-[1.08fr_0.92fr] gap-8 items-center">
          <div>
            <p className="text-[12px] font-bold uppercase tracking-wider text-orange-600 mb-1">
              LOCATIONS
            </p>
            <h2 className="font-display text-2xl sm:text-[31px] font-bold tracking-tight text-[#0F2A56]">
              Browse by Location
            </h2>
            <p className="mt-1.5 text-[15px] text-slate-600 mb-5 tabular-nums">
              <span className="font-semibold text-[#0F2A56]">{totalJobsCount} total live pharma jobs</span> across India ({topHubsTotal} in top 5 hubs + {otherCitiesTotal} in other cities).
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
              {LOCATION_CARDS.map((loc) => {
                const count = getLocationJobCount(loc.name, sourceJobs);
                const cardSubtitle =
                  loc.name === 'Pan India'
                    ? `All ${totalJobsCount} Jobs in India`
                    : loc.subtitle;
                return (
                  <button
                    key={loc.name}
                    type="button"
                    onClick={() =>
                      onSearchSubmit({
                        query: '',
                        domain: 'All Domains',
                        location: loc.name,
                        experience: 'All Experience',
                      })
                    }
                    className={`panorama-card relative overflow-hidden rounded-2xl border p-4 pt-5 text-left cursor-pointer ${loc.colorClasses}`}
                  >
                    <span
                      className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${loc.topBar}`}
                      aria-hidden="true"
                    />
                    <div className="flex items-center justify-between gap-2">
                      <MapPin className={`h-4 w-4 ${loc.badgeText}`} aria-hidden="true" />
                      <span className={`text-[12px] font-bold tabular-nums ${loc.badgeText}`}>
                        {count} {count === 1 ? 'Job' : 'Jobs'}
                      </span>
                    </div>
                    <div className="mt-2.5 font-display text-[16px] font-bold text-[#0F2A56]">
                      {loc.name}
                    </div>
                    <div className="text-[12px] text-slate-600 mt-0.5">{cardSubtitle}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="relative rounded-3xl overflow-hidden border-[5px] border-white shadow-[0_20px_50px_-18px_rgba(15,42,86,0.24)] bg-gradient-to-br from-sky-100 to-amber-50 aspect-[16/10] w-full group">
            <img
              src={indiaPanoramaImg}
              alt="Pharma jobs across India — Jaipur Baddi Hyderabad Mumbai Ahmedabad pharmaceutical R&D and manufacturing hub"
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="photo-card-img w-full h-full object-cover"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#091834]/75 via-transparent to-transparent pointer-events-none"
              aria-hidden="true"
            />
            <div className="absolute inset-x-0 bottom-0 p-5 flex items-end justify-between gap-3 text-white">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                  Pan-India Network
                </div>
                <div className="font-display text-lg font-bold leading-snug">
                  Leading Indian &amp; MNC Pharma Hubs
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-[12px] font-semibold tabular-nums shrink-0">
                {totalJobsCount} Live
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 6. WHY VCS — 4 Colourful 2027 Pillars */}
      <section id="why-vcs-section" className="bg-panorama-band border-y border-slate-200/75 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <p className="text-[12px] font-bold uppercase tracking-wider text-[#1D6FD8] mb-1">
              WHY VCS
            </p>
            <h2 className="font-display text-2xl sm:text-[31px] font-bold tracking-tight text-[#0F2A56]">
              Why Choose {BRAND.name}
            </h2>
            <p className="mt-2 text-[15px] text-slate-600">
              {BRAND.trustLine}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                title: '100% Corporate Pharma Only',
                desc: 'Exclusively dedicated to pharmaceutical roles — no unrelated generic listings or clutter.',
                icon: Building2,
                cardBg: 'bg-blue-50/90 border-blue-200/90',
                topBar: 'from-blue-600 to-cyan-500',
                iconClass: 'bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-sm',
              },
              {
                title: 'Free for Job Seekers',
                desc: 'Zero registration fees, zero placement charges, and zero hidden costs for candidates, ever.',
                icon: ShieldCheck,
                cardBg: 'bg-emerald-50/90 border-emerald-200/90',
                topBar: 'from-emerald-600 to-teal-500',
                iconClass: 'bg-gradient-to-br from-emerald-600 to-teal-500 text-white shadow-sm',
              },
              {
                title: 'No Login Needed to Apply',
                desc: 'Browse freely and apply in seconds with your Resume PDF or directly via WhatsApp Apply.',
                icon: Send,
                cardBg: 'bg-orange-50/90 border-orange-200/90',
                topBar: 'from-orange-500 to-rose-500',
                iconClass: 'bg-gradient-to-br from-orange-500 to-rose-500 text-white shadow-sm',
              },
              {
                title: 'Fresher to Leadership Level',
                desc: 'Opportunities spanning Trainee, Executive, Manager, DGM, Plant Head, VP & Director mandates.',
                icon: TrendingUp,
                cardBg: 'bg-purple-50/90 border-purple-200/90',
                topBar: 'from-purple-600 to-pink-500',
                iconClass: 'bg-gradient-to-br from-purple-600 to-pink-500 text-white shadow-sm',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className={`${item.cardBg} panorama-card relative overflow-hidden rounded-2xl border p-6 pt-7 shadow-card space-y-3`}
                >
                  <span
                    className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${item.topBar}`}
                    aria-hidden="true"
                  />
                  <span className={`h-11 w-11 rounded-xl inline-flex items-center justify-center ${item.iconClass}`}>
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="font-display text-[17px] font-bold text-[#0F2A56]">
                    {item.title}
                  </h3>
                  <p className="text-[14px] text-slate-700 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. CAREER GUIDE SECTION — 4 Vibrant Editorial Guides */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <p className="text-[12px] font-bold uppercase tracking-wider text-purple-700 mb-1">
              CAREER GUIDE
            </p>
            <h2 className="font-display text-2xl sm:text-[31px] font-bold tracking-tight text-[#0F2A56]">
              Pharma Career Guide
            </h2>
            <p className="mt-1.5 text-[15px] text-slate-600">
              Practical resources written for B.Pharm, M.Pharm, M.Sc, Pharm.D &amp; Pharma professionals.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenCareerGuide('blog')}
            className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#1D6FD8] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Explore Full Career Guide</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {CAREER_GUIDE_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.title}
                type="button"
                onClick={() => onOpenCareerGuide(card.tab)}
                className={`group panorama-card relative overflow-hidden rounded-2xl border ${card.cardClasses} p-6 pt-7 text-left shadow-card cursor-pointer flex flex-col justify-between gap-4`}
              >
                <span
                  className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${card.topBar}`}
                  aria-hidden="true"
                />
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`h-10 w-10 rounded-xl inline-flex items-center justify-center ${card.iconClass}`}>
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className={`text-[11px] font-bold uppercase tracking-wide ${card.tagClass}`}>
                      {card.tag}
                    </span>
                  </div>
                  <h3 className="font-display text-[16px] font-bold text-[#0F2A56] leading-snug">
                    {card.title}
                  </h3>
                  <p className="text-[13px] text-slate-700 leading-relaxed">{card.desc}</p>
                </div>
                <span className={`inline-flex items-center gap-1 text-[13px] font-semibold group-hover:translate-x-0.5 transition-transform ${card.linkClass}`}>
                  <span>Read Guide</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </button>
            );
          })}
        </div>

        {/* Free Candidate Smart Tools Strip — Resume Builder | Free Job Alert | Job Follow | Job Suggest */}
        <div className="mt-8 pt-8 border-t border-slate-200/80">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
            <div>
              <p className="text-[12px] font-bold uppercase tracking-wider text-emerald-700 mb-1">
                FREE CANDIDATE TOOLS
              </p>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0F2A56]">
                Resume Builder, Alerts, Follow &amp; Job Suggest
              </h3>
            </div>
            <span className="text-[12.5px] font-semibold text-slate-500">
              100% Free · No Login Required
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                tab: 'resume-builder' as const,
                title: 'Free Resume Builder',
                desc: 'Build an ATS-friendly pharma CV with live preview & PDF download.',
                icon: FileText,
                bg: 'bg-blue-50/90 border-blue-200/90 hover:border-blue-400',
                topBar: 'from-blue-600 to-indigo-600',
                iconClass: 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white',
                ctaColor: 'text-blue-700',
                cta: 'Build Resume',
              },
              {
                tab: 'free-job-alerts' as const,
                title: 'Free Job Alert',
                desc: 'Get instant WhatsApp & Email alerts for matching pharma openings.',
                icon: BellRing,
                bg: 'bg-orange-50/90 border-orange-200/90 hover:border-orange-400',
                topBar: 'from-orange-500 to-rose-500',
                iconClass: 'bg-gradient-to-br from-orange-500 to-rose-500 text-white',
                ctaColor: 'text-orange-700',
                cta: 'Set Free Alert',
              },
              {
                tab: 'job-follow' as const,
                title: 'Job Follow',
                desc: 'Follow departments, cities & employer types in one live feed.',
                icon: Heart,
                bg: 'bg-purple-50/90 border-purple-200/90 hover:border-purple-400',
                topBar: 'from-purple-600 to-pink-500',
                iconClass: 'bg-gradient-to-br from-purple-600 to-pink-500 text-white',
                ctaColor: 'text-purple-700',
                cta: 'Follow Now',
              },
              {
                tab: 'job-suggest' as const,
                title: 'Job Suggest',
                desc: 'Get tailored pharma role recommendations matched to your skills.',
                icon: Sparkles,
                bg: 'bg-emerald-50/90 border-emerald-200/90 hover:border-emerald-400',
                topBar: 'from-emerald-600 to-teal-500',
                iconClass: 'bg-gradient-to-br from-emerald-600 to-teal-500 text-white',
                ctaColor: 'text-emerald-700',
                cta: 'See Suggestions',
              },
            ].map((tool) => {
              const Icon = tool.icon;
              return (
                <button
                  key={tool.tab}
                  type="button"
                  onClick={() => onOpenCandidateTool(tool.tab)}
                  className={`group panorama-card relative overflow-hidden rounded-2xl border p-5 pt-6 text-left shadow-xs cursor-pointer flex flex-col justify-between gap-3 ${tool.bg}`}
                >
                  <span
                    className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${tool.topBar}`}
                    aria-hidden="true"
                  />
                  <div className="space-y-2.5">
                    <span className={`h-10 w-10 rounded-xl inline-flex items-center justify-center shadow-sm ${tool.iconClass}`}>
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h4 className="font-display text-[15.5px] font-bold text-[#0F2A56] leading-snug">
                      {tool.title}
                    </h4>
                    <p className="text-[12.5px] text-slate-600 leading-relaxed">
                      {tool.desc}
                    </p>
                  </div>
                  <span className={`inline-flex items-center gap-1 text-[12.5px] font-bold group-hover:translate-x-0.5 transition-transform ${tool.ctaColor}`}>
                    <span>{tool.cta}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* SEO Content Sections: Active Cities, Freshers vs Experienced, Employer Types & FAQs */}
      <SeoContentSections
        jobs={sourceJobs}
        onSelectLocation={(loc) =>
          onSearchSubmit({
            query: '',
            domain: 'All Domains',
            location: loc,
            experience: 'All Experience',
          })
        }
        onSelectDomain={onSelectDomain}
        onOpenFresherZone={onOpenFresherZone}
        onOpenExperiencedJobs={() =>
          onOpenExperiencedJobs
            ? onOpenExperiencedJobs()
            : onSearchSubmit({
                query: '',
                domain: 'All Domains',
                location: 'All Locations',
                experience: '1-3 Years',
              })
        }
        onNavigateIndustry={(slug) => {
          if (onNavigateIndustry) {
            onNavigateIndustry(slug);
          } else {
            onViewAllJobs();
          }
        }}
      />

      {/* 8. EMPLOYER PANORAMIC CTA BANNER: Post a Job | Bulk Hiring | Request Manpower */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-4">
        <div className="relative rounded-3xl overflow-hidden shadow-2xl shadow-indigo-950/20 bg-gradient-to-br from-[#091834] via-[#133570] to-[#3B1D6E]">
          <img
            src={pharmaCareerGrowthImg}
            alt="Pharma employers hiring QA QC production and R&D talent in India through VCS Jobs"
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-center opacity-20 mix-blend-luminosity"
          />
          <div
            className="absolute inset-0 bg-[radial-gradient(ellipse_55%_55%_at_92%_10%,rgba(244,114,182,0.26),transparent_65%),radial-gradient(ellipse_50%_55%_at_8%_95%,rgba(34,211,238,0.22),transparent_65%)] pointer-events-none"
            aria-hidden="true"
          />
          <div className="relative p-8 sm:p-12 text-white">
            <div className="max-w-2xl mb-9">
              <p className="text-[12px] font-bold uppercase tracking-wider text-amber-300 mb-1.5">
                FOR PHARMA EMPLOYERS
              </p>
              <h2 className="font-display text-2xl sm:text-[34px] font-bold leading-tight [text-wrap:balance]">
                Hire Verified Pharmaceutical Talent Faster
              </h2>
              <p className="mt-2 text-[15px] text-blue-100 leading-relaxed">
                Dedicated recruitment partner for Leading Pharma Companies across India since 2012.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 p-6 flex flex-col justify-between gap-4 hover:bg-white/14 transition-colors">
                <div>
                  <span className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 text-white inline-flex items-center justify-center mb-3 shadow-sm">
                    <Briefcase className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="font-display text-[18px] font-bold">Post a Job</h3>
                  <p className="mt-1.5 text-[13px] text-blue-100 leading-relaxed">
                    Publish verified openings directly to domain-specific pharma candidates across India.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onNavigateEmployerPortal}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#0F2A56] text-[13px] font-bold hover:bg-blue-50 transition-colors cursor-pointer"
                >
                  <span>Post a Job</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 p-6 flex flex-col justify-between gap-4 hover:bg-white/14 transition-colors">
                <div>
                  <span className="h-10 w-10 rounded-xl bg-gradient-to-br from-orange-500 to-rose-500 text-white inline-flex items-center justify-center mb-3 shadow-sm">
                    <Users className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="font-display text-[18px] font-bold">Bulk Hiring</h3>
                  <p className="mt-1.5 text-[13px] text-blue-100 leading-relaxed">
                    Plant expansion, commissioning teams, or territory sales drives across multiple locations.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onNavigateEmployerPortal}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 text-white text-[13px] font-bold hover:brightness-105 transition-all cursor-pointer"
                >
                  <span>Start Bulk Hiring</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 p-6 flex flex-col justify-between gap-4 hover:bg-white/14 transition-colors">
                <div>
                  <span className="h-10 w-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-400 text-white inline-flex items-center justify-center mb-3 shadow-sm">
                    <UserPlus className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="font-display text-[18px] font-bold">Request Manpower</h3>
                  <p className="mt-1.5 text-[13px] text-blue-100 leading-relaxed">
                    Share your JD directly with our Jaipur desk for tailored shortlist coordination.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onRequestManpower}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-[13px] font-bold hover:brightness-105 transition-all cursor-pointer"
                >
                  <span>Request Manpower</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="mt-7 pt-6 border-t border-white/15 flex flex-wrap items-center justify-between gap-3 text-[13px] text-blue-100">
              <span>Candidate looking for better tracking?</span>
              <button
                type="button"
                onClick={onStartRegistration}
                className="font-semibold text-white underline underline-offset-4 hover:text-amber-300 cursor-pointer"
              >
                Create Free Candidate Profile
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
