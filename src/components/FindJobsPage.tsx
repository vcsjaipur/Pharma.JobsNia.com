import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Bell,
  Bookmark,
  Building2,
  CheckCircle2,
  FileText,
  Heart,
  MapPin,
  MessageCircle,
  RotateCcw,
  Search,
  Send,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import {
  BRAND,
  PHARMA_DOMAINS,
  PHARMA_JOBS,
  buildWhatsAppApplyUrl,
  formatSalaryDisplay,
  getCompanyDisplayLabel,
  type DesignationLevel,
  type ExperienceBucket,
  type PharmaJob,
  type SalaryBucket,
} from '../data/jobs';
import { DOMAIN_COLOR_THEMES, getSkillPillClass } from '../data/domainColors';
import { VerifiedBadge } from './VerifiedBadge';

export interface JobFilters {
  query: string;
  domain: string;
  designation: string;
  location: string;
  experience: string;
  salary: string;
  jobType: string;
  education: string;
  freshersOnly: boolean;
  walkInOnly: boolean;
  wfhOnly: boolean;
  savedOnly: boolean;
  sortBy: 'latest' | 'salary-high' | 'most-applied' | 'experience-high' | 'title-az';
}

interface FindJobsPageProps {
  filters: JobFilters;
  jobs?: PharmaJob[];
  savedIds: Set<string>;
  appliedIds: Set<string>;
  applicationCountsByJob?: Record<string, number>;
  onFiltersChange: (next: JobFilters) => void;
  onResetFilters: () => void;
  onToggleSave: (jobId: string) => void;
  onSelectJob: (job: PharmaJob) => void;
  onApplyJob: (job: PharmaJob) => void;
  onCreateAlert?: (alert: { domain: string; location: string; experience: string; salary: string }) => void;
  onOpenCandidateTool?: (tab: 'resume-builder' | 'free-job-alerts' | 'job-follow' | 'job-suggest') => void;
  onBackHome: () => void;
}

const DESIGNATION_OPTIONS: DesignationLevel[] = [
  'Fresher / Trainee',
  'Officer / Executive',
  'Manager / Senior Manager',
  'Head / DGM / GM',
  'VP / Director / CEO',
];

const EXPERIENCE_OPTIONS: ExperienceBucket[] = [
  '0-1 Years',
  '1-3 Years',
  '3-6 Years',
  '6-10 Years',
  '10-15 Years',
  '15+ Years',
];

const SALARY_OPTIONS: SalaryBucket[] = [
  'Up to ₹5 LPA',
  '₹5 - 12 LPA',
  '₹12 - 25 LPA',
  '₹25 - 50 LPA',
  '₹50+ LPA',
];

const JOB_TYPE_OPTIONS = [
  'Full-Time · On-Site',
  'Full-Time · Hybrid',
  'Full-Time · Field Corporate',
];

const EDUCATION_OPTIONS = [
  'B.Pharm',
  'M.Pharm',
  'D.Pharm',
  'B.Sc / M.Sc',
  'Ph.D',
  'MBBS / MD',
  'B.Tech / BE',
  'MBA Pharma',
];

const LOCATION_OPTIONS = [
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
  'Pan India',
];

const WALKIN_JOB_IDS = new Set(['qa-01', 'qc-01', 'pm-01', 'qa-02', 'pm-02', 'ra-01', 'pv-01', 'cr-01']);

function parseMinExp(exp: string): number {
  const match = exp.match(/\d+/);
  return match ? Number(match[0]) : 0;
}

function parseMaxSalaryLpa(salary: string): number {
  const lower = salary.toLowerCase();
  if (/usd|gbp|eur|aed|sgd|international|global/i.test(lower) && !lower.includes('lpa') && !lower.includes('cr')) {
    return 180;
  }
  const nums = Array.from(salary.matchAll(/(\d+(?:\.\d+)?)/g)).map((m) => Number(m[1]));
  if (nums.length === 0) return 0;
  const maxVal = Math.max(...nums);
  if (lower.includes('cr')) return maxVal * 100;
  return maxVal;
}

function getBaselineApplies(job: PharmaJob): number {
  let hash = 0;
  for (let i = 0; i < job.id.length; i += 1) {
    hash = (hash * 31 + job.id.charCodeAt(i)) % 90;
  }
  return 18 + hash;
}

export function FindJobsPage({
  filters,
  jobs,
  savedIds,
  appliedIds,
  applicationCountsByJob,
  onFiltersChange,
  onResetFilters,
  onToggleSave,
  onSelectJob,
  onApplyJob,
  onCreateAlert,
  onOpenCandidateTool,
  onBackHome,
}: FindJobsPageProps) {
  const sourceJobs = jobs && jobs.length >= 0 ? jobs : PHARMA_JOBS;
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);
  const [alertSavedMsg, setAlertSavedMsg] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 12;

  const update = <K extends keyof JobFilters>(key: K, value: JobFilters[K]) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  const handleSaveAlert = (e: FormEvent) => {
    e.preventDefault();
    onCreateAlert?.({
      domain: filters.domain === 'All Domains' ? 'Quality Assurance' : filters.domain,
      location: filters.location === 'All Locations' ? 'Pan India' : filters.location,
      experience: filters.experience === 'All Experience' ? 'Any' : filters.experience,
      salary: filters.salary === 'All Salaries' ? 'As per industry' : filters.salary,
    });
    setAlertSavedMsg(true);
    window.setTimeout(() => setAlertSavedMsg(false), 3000);
  };

  const filteredJobs = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    const list = sourceJobs.filter((job) => {
      if (q) {
        const haystack = [
          job.title,
          job.domain,
          job.designationLevel,
          job.location,
          job.education,
          job.companyType,
          getCompanyDisplayLabel(job),
          job.code,
          ...job.skills,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (filters.domain !== 'All Domains' && job.domain !== filters.domain) return false;
      if (filters.designation !== 'All Designations' && job.designationLevel !== filters.designation) return false;
      if (filters.location !== 'All Locations' && filters.location !== 'Pan India') {
        const matchesRegion = job.regionGroup === filters.location;
        const matchesCity = job.location.toLowerCase().includes(filters.location.toLowerCase());
        if (!matchesRegion && !matchesCity) return false;
      }
      if (filters.experience !== 'All Experience' && job.experienceBucket !== filters.experience) return false;
      if (filters.salary !== 'All Salaries' && job.salaryBucket !== filters.salary) return false;
      if (filters.jobType !== 'All Job Types' && job.jobType !== filters.jobType) return false;
      if (filters.education !== 'All Education' && job.educationGroup !== filters.education) return false;
      if (filters.freshersOnly && !job.isFresher) return false;
      if (filters.walkInOnly && !WALKIN_JOB_IDS.has(job.id) && job.regionGroup !== 'Jaipur') return false;
      if (filters.wfhOnly && !job.jobType.includes('Hybrid')) return false;
      if (filters.savedOnly && !savedIds.has(job.id)) return false;
      return true;
    });

    if (filters.sortBy === 'salary-high') {
      return [...list].sort((a, b) => parseMaxSalaryLpa(b.salary) - parseMaxSalaryLpa(a.salary));
    }
    if (filters.sortBy === 'most-applied') {
      return [...list].sort(
        (a, b) =>
          (getBaselineApplies(b) + (applicationCountsByJob?.[b.id] ?? 0)) -
          (getBaselineApplies(a) + (applicationCountsByJob?.[a.id] ?? 0))
      );
    }
    if (filters.sortBy === 'experience-high') {
      return [...list].sort((a, b) => parseMinExp(b.experience) - parseMinExp(a.experience));
    }
    if (filters.sortBy === 'title-az') {
      return [...list].sort((a, b) => a.title.localeCompare(b.title));
    }
    return list;
  }, [sourceJobs, filters, savedIds, applicationCountsByJob]);

  useEffect(() => {
    setCurrentPage(1);
  }, [
    filters.query,
    filters.domain,
    filters.designation,
    filters.location,
    filters.experience,
    filters.salary,
    filters.jobType,
    filters.education,
    filters.freshersOnly,
    filters.walkInOnly,
    filters.wfhOnly,
    filters.savedOnly,
    filters.sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredJobs.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedJobs = useMemo(
    () => filteredJobs.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filteredJobs, safePage]
  );

  const activeFilterCount = [
    filters.query.trim() !== '',
    filters.domain !== 'All Domains',
    filters.designation !== 'All Designations',
    filters.location !== 'All Locations',
    filters.experience !== 'All Experience',
    filters.salary !== 'All Salaries',
    filters.jobType !== 'All Job Types',
    filters.education !== 'All Education',
    filters.freshersOnly,
    filters.walkInOnly,
    filters.wfhOnly,
    filters.savedOnly,
  ].filter(Boolean).length;

  return (
    <main className="bg-panorama-band min-h-[calc(100vh-140px)]">
      {/* Top heading + search bar */}
      <section className="bg-panorama-hero border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <nav aria-label="Breadcrumb" className="mb-3 flex flex-wrap items-center gap-1.5 text-[12.5px] text-slate-500">
            <button type="button" onClick={onBackHome} className="hover:text-[#1D6FD8] font-medium cursor-pointer">
              Home
            </button>
            <span aria-hidden="true">/</span>
            <button
              type="button"
              onClick={onResetFilters}
              className={`hover:text-[#1D6FD8] cursor-pointer ${
                filters.domain === 'All Domains' && (filters.location === 'All Locations' || filters.location === 'Pan India')
                  ? 'text-[#0F2A56] font-semibold'
                  : 'font-medium'
              }`}
            >
              Pharma Jobs
            </button>
            {filters.domain !== 'All Domains' && (
              <>
                <span aria-hidden="true">/</span>
                <span className="text-[#0F2A56] font-semibold">{filters.domain}</span>
              </>
            )}
            {filters.location !== 'All Locations' && filters.location !== 'Pan India' && (
              <>
                <span aria-hidden="true">/</span>
                <span className="text-[#0F2A56] font-semibold">{filters.location}</span>
              </>
            )}
          </nav>

          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-600 hover:text-[#1D6FD8] transition-colors mb-4 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Home</span>
          </button>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F2A56]">
                {filters.domain !== 'All Domains' && filters.location !== 'All Locations' && filters.location !== 'Pan India'
                  ? `${filters.domain} Jobs in ${filters.location}`
                  : filters.location !== 'All Locations' && filters.location !== 'Pan India'
                  ? `Pharma Jobs in ${filters.location}`
                  : filters.domain !== 'All Domains'
                  ? `${filters.domain} Jobs in India`
                  : 'Corporate Pharma Jobs in India'}
              </h1>
              <p className="mt-1.5 text-[14px] text-slate-600">
                100% Free for Job Seekers · No Login Needed to Apply · WhatsApp Apply Available · Call {BRAND.phone}
              </p>
            </div>
            <div className="text-[13px] text-slate-600 tabular-nums shrink-0 px-3.5 py-1.5 rounded-full bg-white/85 border border-slate-200/90 shadow-2xs">
              Showing <span className="font-bold text-[#0F2A56]">{filteredJobs.length}</span> of{' '}
              <span className="font-bold text-[#0F2A56]">{sourceJobs.length}</span> Jobs
            </div>
          </div>

          {/* Search input row */}
          <div className="mt-6 glass-panorama rounded-2xl p-2 flex flex-col sm:flex-row gap-2">
            <label className="relative flex-1 flex items-center">
              <Search className="h-4 w-4 text-[#1D6FD8] absolute left-3.5 pointer-events-none" aria-hidden="true" />
              <input
                type="text"
                value={filters.query}
                onChange={(e) => update('query', e.target.value)}
                placeholder="Search by job title, skills (HPLC, eCTD, Argus, QA...), location or job code"
                aria-label="Search pharma jobs"
                className="w-full h-11 pl-10 pr-4 rounded-xl bg-transparent hover:bg-white/80 text-[14px] text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D6FD8]/30 transition-colors"
              />
            </label>

            <button
              type="button"
              onClick={() => setShowFiltersMobile((prev) => !prev)}
              className="lg:hidden inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl bg-white border border-slate-200 text-[14px] font-medium text-slate-700 cursor-pointer"
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              <span>Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}</span>
            </button>

            <select
              value={filters.sortBy}
              onChange={(e) => update('sortBy', e.target.value as JobFilters['sortBy'])}
              aria-label="Sort jobs"
              className="h-11 px-3.5 rounded-xl bg-white/95 border border-slate-200/90 text-[13px] font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1D6FD8]/30 cursor-pointer shrink-0"
            >
              <option value="latest">Sort: Latest</option>
              <option value="salary-high">Sort: Salary High to Low</option>
              <option value="most-applied">Sort: Most Applied</option>
              <option value="experience-high">Sort: Seniority (High to Low)</option>
              <option value="title-az">Sort: Title (A to Z)</option>
            </select>
          </div>

          {onOpenCandidateTool && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-[12px] font-semibold text-slate-500 mr-1">Free Tools:</span>
              <button
                type="button"
                onClick={() => onOpenCandidateTool('resume-builder')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-[12px] font-semibold hover:bg-blue-100 transition-colors cursor-pointer"
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Resume Builder</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenCandidateTool('free-job-alerts')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-orange-50 text-orange-700 border border-orange-200 text-[12px] font-semibold hover:bg-orange-100 transition-colors cursor-pointer"
              >
                <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Free Job Alert</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenCandidateTool('job-follow')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200 text-[12px] font-semibold hover:bg-purple-100 transition-colors cursor-pointer"
              >
                <Heart className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Job Follow</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenCandidateTool('job-suggest')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[12px] font-semibold hover:bg-emerald-100 transition-colors cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Job Suggest</span>
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Main layout */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-8 items-start">
          {/* Filter Panel */}
          <aside
            className={`${
              showFiltersMobile ? 'block' : 'hidden'
            } lg:block bg-white rounded-2xl border border-slate-200 p-5 space-y-5 lg:sticky lg:top-24 shadow-xs`}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="font-display text-[14px] font-bold text-[#0F2A56]">
                Filter Jobs {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
              </span>
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#1D6FD8] hover:underline cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              )}
            </div>

            {/* Quick checkboxes: Fresher, Walk-in, WFH, Saved */}
            <div className="space-y-2.5 pb-4 border-b border-slate-100">
              <label className="flex items-center justify-between gap-2 text-[13px] text-slate-700 cursor-pointer select-none">
                <span className="font-medium">Fresher Jobs</span>
                <input
                  type="checkbox"
                  checked={filters.freshersOnly}
                  onChange={(e) => update('freshersOnly', e.target.checked)}
                  className="h-4 w-4 accent-[#1D6FD8] rounded cursor-pointer"
                />
              </label>
              <label className="flex items-center justify-between gap-2 text-[13px] text-slate-700 cursor-pointer select-none">
                <span className="font-medium">Walk-in Drives</span>
                <input
                  type="checkbox"
                  checked={filters.walkInOnly}
                  onChange={(e) => update('walkInOnly', e.target.checked)}
                  className="h-4 w-4 accent-orange-500 rounded cursor-pointer"
                />
              </label>
              <label className="flex items-center justify-between gap-2 text-[13px] text-slate-700 cursor-pointer select-none">
                <span className="font-medium">Work From Home / Hybrid</span>
                <input
                  type="checkbox"
                  checked={filters.wfhOnly}
                  onChange={(e) => update('wfhOnly', e.target.checked)}
                  className="h-4 w-4 accent-teal-600 rounded cursor-pointer"
                />
              </label>
              <label className="flex items-center justify-between gap-2 text-[13px] text-slate-700 cursor-pointer select-none">
                <span className="font-medium tabular-nums">Saved Jobs ({savedIds.size})</span>
                <input
                  type="checkbox"
                  checked={filters.savedOnly}
                  onChange={(e) => update('savedOnly', e.target.checked)}
                  className="h-4 w-4 accent-[#1D6FD8] rounded cursor-pointer"
                />
              </label>
            </div>

            <div className="space-y-4 text-[13px]">
              <div>
                <label htmlFor="filter-domain" className="block font-semibold text-slate-700 mb-1.5">
                  Department
                </label>
                <select
                  id="filter-domain"
                  value={filters.domain}
                  onChange={(e) => update('domain', e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg border border-slate-200 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1D6FD8]/30 cursor-pointer"
                >
                  <option value="All Domains">All Departments</option>
                  {PHARMA_DOMAINS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="filter-location" className="block font-semibold text-slate-700 mb-1.5">
                  Location
                </label>
                <select
                  id="filter-location"
                  value={filters.location}
                  onChange={(e) => update('location', e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg border border-slate-200 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1D6FD8]/30 cursor-pointer"
                >
                  <option value="All Locations">All Locations</option>
                  {LOCATION_OPTIONS.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="filter-experience" className="block font-semibold text-slate-700 mb-1.5">
                  Experience
                </label>
                <select
                  id="filter-experience"
                  value={filters.experience}
                  onChange={(e) => update('experience', e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg border border-slate-200 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1D6FD8]/30 cursor-pointer"
                >
                  <option value="All Experience">Any Experience</option>
                  {EXPERIENCE_OPTIONS.map((exp) => (
                    <option key={exp} value={exp}>
                      {exp}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="filter-salary" className="block font-semibold text-slate-700 mb-1.5">
                  Salary
                </label>
                <select
                  id="filter-salary"
                  value={filters.salary}
                  onChange={(e) => update('salary', e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg border border-slate-200 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1D6FD8]/30 cursor-pointer"
                >
                  <option value="All Salaries">Any Salary</option>
                  {SALARY_OPTIONS.map((sal) => (
                    <option key={sal} value={sal}>
                      {sal}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="filter-designation" className="block font-semibold text-slate-700 mb-1.5">
                  Level
                </label>
                <select
                  id="filter-designation"
                  value={filters.designation}
                  onChange={(e) => update('designation', e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg border border-slate-200 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1D6FD8]/30 cursor-pointer"
                >
                  <option value="All Designations">Fresher to Leadership</option>
                  {DESIGNATION_OPTIONS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="filter-jobtype" className="block font-semibold text-slate-700 mb-1.5">
                  Job Type
                </label>
                <select
                  id="filter-jobtype"
                  value={filters.jobType}
                  onChange={(e) => update('jobType', e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg border border-slate-200 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1D6FD8]/30 cursor-pointer"
                >
                  <option value="All Job Types">All Job Types</option>
                  {JOB_TYPE_OPTIONS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="filter-education" className="block font-semibold text-slate-700 mb-1.5">
                  Education
                </label>
                <select
                  id="filter-education"
                  value={filters.education}
                  onChange={(e) => update('education', e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg border border-slate-200 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1D6FD8]/30 cursor-pointer"
                >
                  <option value="All Education">Any Qualification</option>
                  {EDUCATION_OPTIONS.map((ed) => (
                    <option key={ed} value={ed}>
                      {ed}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Job Alert creator inside filter sidebar */}
            {onCreateAlert && (
              <form onSubmit={handleSaveAlert} className="pt-4 border-t border-slate-100 space-y-2.5">
                <div className="flex items-center gap-1.5 text-[12px] font-bold text-[#0F2A56]">
                  <Bell className="h-3.5 w-3.5 text-[#1D6FD8]" aria-hidden="true" />
                  <span>Create Job Alert</span>
                </div>
                <p className="text-[11px] text-slate-500 leading-snug">
                  Save your current department, location &amp; experience filter as a Job Alert.
                </p>
                <button
                  type="submit"
                  className="w-full h-9 rounded-lg bg-blue-50 text-[#1D6FD8] border border-blue-200 text-[12px] font-semibold hover:bg-blue-100 transition-colors cursor-pointer"
                >
                  {alertSavedMsg ? 'Job Alert Saved!' : 'Save Job Alert'}
                </button>
              </form>
            )}
          </aside>

          {/* Job List */}
          <div className="space-y-4">
            {filteredJobs.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 px-6 py-16 text-center">
                <h2 className="font-display text-lg font-bold text-[#0F2A56]">
                  No matching pharma jobs found
                </h2>
                <p className="mt-1.5 text-[14px] text-slate-500 max-w-md mx-auto">
                  Try widening your search or clearing one or more filters to view all {sourceJobs.length} openings.
                </p>
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1D6FD8] text-white text-[13px] font-semibold hover:bg-[#1558B0] transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Clear All Filters</span>
                </button>
              </div>
            ) : (
              paginatedJobs.map((job) => {
                const isSaved = savedIds.has(job.id);
                const isApplied = appliedIds.has(job.id);
                const theme = DOMAIN_COLOR_THEMES[job.domain];
                return (
                  <article
                    key={job.id}
                    onClick={() => onSelectJob(job)}
                    className={`${theme.jobCardBg} rounded-2xl border ${theme.cardBorder} ${theme.leftBorder} p-6 shadow-card hover:shadow-card-hover transition-all cursor-pointer`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-[12px]">
                          <span className={`px-2 py-0.5 rounded-md font-bold ${theme.badgeBg} ${theme.badgeText}`}>
                            {theme.label}
                          </span>
                          <VerifiedBadge label="Verified" compact />
                          <span className="text-slate-500 tabular-nums">{job.code}</span>
                          {job.isFresher && (
                            <span className="px-2 py-0.5 rounded-md bg-white/80 text-blue-700 border border-blue-200 font-semibold">
                              Fresher
                            </span>
                          )}
                          {job.jobType.includes('Hybrid') && (
                            <span className="px-2 py-0.5 rounded-md bg-white/80 text-teal-700 border border-teal-200 font-semibold">
                              Hybrid / WFH
                            </span>
                          )}
                        </div>

                        <h2 className="mt-2.5 font-display text-[19px] font-bold text-[#0F2A56] leading-snug hover:text-[#1D6FD8] transition-colors">
                          {job.title}
                        </h2>

                        <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[14px] text-slate-700">
                          <span className="inline-flex items-center gap-1.5 font-medium">
                            <Building2 className="h-4 w-4 text-slate-500 shrink-0" aria-hidden="true" />
                            <span>{getCompanyDisplayLabel(job)}</span>
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin className="h-4 w-4 text-slate-500 shrink-0" aria-hidden="true" />
                            <span>{job.location}</span>
                          </span>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-slate-700 tabular-nums">
                          <span>{job.experience}</span>
                          <span className="text-slate-400" aria-hidden="true">·</span>
                          <span className="font-bold text-emerald-800">{formatSalaryDisplay(job.salary)}</span>
                          <span className="text-slate-400" aria-hidden="true">·</span>
                          <span>{job.education}</span>
                          <span className="text-slate-400" aria-hidden="true">·</span>
                          <span>{job.jobType}</span>
                        </div>

                        <div className="mt-3.5 flex flex-wrap gap-1.5">
                          {job.skills.map((skill, idx) => (
                            <span
                              key={skill}
                              className={`px-2.5 py-0.5 rounded-md text-[12px] font-medium ${getSkillPillClass(idx)}`}
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2.5 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleSave(job.id);
                          }}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[12px] font-medium transition-colors cursor-pointer ${
                            isSaved
                              ? 'bg-blue-50 border-blue-300 text-blue-700'
                              : 'bg-white border-slate-200 text-slate-700 hover:border-blue-300 hover:text-[#1D6FD8]'
                          }`}
                        >
                          <Bookmark className={`h-3.5 w-3.5 ${isSaved ? 'fill-[#1D6FD8] text-[#1D6FD8]' : ''}`} aria-hidden="true" />
                          <span>{isSaved ? 'Saved' : 'Save'}</span>
                        </button>
                        <span className="text-[12px] text-slate-400">{job.postedLabel}</span>
                      </div>
                    </div>

                    <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onApplyJob(job);
                        }}
                        className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-[13px] font-semibold transition-all whitespace-nowrap cursor-pointer ${
                          isApplied
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-[#1D6FD8] text-white hover:bg-[#1558B0]'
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
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#16A34A] text-white text-[13px] font-semibold hover:bg-[#15803D] transition-colors whitespace-nowrap"
                      >
                        <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>WhatsApp Apply</span>
                      </a>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectJob(job);
                        }}
                        className="ml-auto text-[13px] font-semibold text-[#1D6FD8] hover:underline cursor-pointer"
                      >
                        View Details &amp; Similar Jobs
                      </button>
                    </div>
                  </article>
                );
              })
            )}

            {filteredJobs.length > PAGE_SIZE && (
              <nav
                aria-label="Job results pagination"
                className="pt-4 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="text-[13px] text-slate-600 tabular-nums">
                  Page <span className="font-semibold text-[#0F2A56]">{safePage}</span> of{' '}
                  <span className="font-semibold text-[#0F2A56]">{totalPages}</span> ({filteredJobs.length} jobs)
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => {
                      setCurrentPage((p) => Math.max(1, p - 1));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-[13px] font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    Previous
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => {
                        setCurrentPage(pageNum);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      aria-current={pageNum === safePage ? 'page' : undefined}
                      className={`h-9 min-w-[36px] px-2.5 rounded-lg text-[13px] font-semibold tabular-nums cursor-pointer ${
                        pageNum === safePage
                          ? 'bg-[#1D6FD8] text-white'
                          : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {pageNum}
                    </button>
                  ))}
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => {
                      setCurrentPage((p) => Math.min(totalPages, p + 1));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-[13px] font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              </nav>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
