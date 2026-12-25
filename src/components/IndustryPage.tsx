import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Building2,
  ChevronRight,
  FlaskConical,
  Gauge,
  Mail,
  MessageCircle,
  Microscope,
  Phone,
  ShieldCheck,
  Stethoscope,
  TrendingUp,
  Wrench,
} from 'lucide-react';
import pharmaQaMfgImg from '../assets/images/pharma_qa_manufacturing_1798112893709.jpg';
import pharmaRdScientistImg from '../assets/images/pharma_rd_scientist_1798112894946.jpg';
import pharmaLabBrightImg from '../assets/images/pharma_lab_bright_1798089241322.jpg';
import pharmaInterviewSuccessImg from '../assets/images/pharma_interview_success_1798112895090.jpg';
import pharmaIndiaHubsImg from '../assets/images/pharma_india_hubs_1798112894262.jpg';
import pharmaCareerGrowthImg from '../assets/images/pharma_career_growth_1798112897140.jpg';
import {
  BRAND,
  PHARMA_JOBS,
  buildWhatsAppApplyUrl,
  formatSalaryDisplay,
  getCompanyDisplayLabel,
  type PharmaJob,
} from '../data/jobs';
import { INDUSTRY_DOMAINS, type IndustryDomainInfo } from '../data/industries';
import { DOMAIN_COLOR_THEMES, getSkillPillClass } from '../data/domainColors';

function getDomainHeroImage(slug: string): string {
  switch (slug) {
    case 'quality-assurance':
    case 'production-manufacturing':
      return pharmaQaMfgImg;
    case 'quality-control':
    case 'plant-engineering-maintenance':
      return pharmaLabBrightImg;
    case 'research-development-rnd':
    case 'pharmacovigilance':
      return pharmaRdScientistImg;
    case 'regulatory-affairs':
    case 'clinical-research-operations':
      return pharmaIndiaHubsImg;
    case 'medical-affairs':
      return pharmaCareerGrowthImg;
    default:
      return pharmaInterviewSuccessImg;
  }
}

interface IndustryPageProps {
  info: IndustryDomainInfo;
  jobs?: PharmaJob[];
  appliedIds: Set<string>;
  onSelectDomainSlug: (slug: string) => void;
  onSelectJob: (job: PharmaJob) => void;
  onApplyJob: (job: PharmaJob) => void;
  onBackHome: () => void;
  onViewAllJobs: (domain: string) => void;
}

function getDomainIcon(slug: string) {
  switch (slug) {
    case 'quality-assurance':
      return ShieldCheck;
    case 'quality-control':
      return Microscope;
    case 'production-manufacturing':
      return Gauge;
    case 'regulatory-affairs':
      return Briefcase;
    case 'pharmacovigilance':
      return ShieldCheck;
    case 'clinical-research-operations':
      return Stethoscope;
    case 'medical-affairs':
      return Stethoscope;
    case 'pharmaceutical-sales-marketing':
      return TrendingUp;
    case 'research-development-rnd':
      return FlaskConical;
    default:
      return Wrench;
  }
}

export function IndustryPage({
  info,
  jobs,
  appliedIds,
  onSelectDomainSlug,
  onSelectJob,
  onApplyJob,
  onBackHome,
  onViewAllJobs,
}: IndustryPageProps) {
  const Icon = getDomainIcon(info.slug);
  const theme = DOMAIN_COLOR_THEMES[info.domain];
  const sourceJobs = jobs && jobs.length > 0 ? jobs : PHARMA_JOBS;
  const domainJobs = sourceJobs.filter((j) => j.domain === info.domain).slice(0, 6);
  const totalDomainJobs = sourceJobs.filter((j) => j.domain === info.domain).length;

  return (
    <main className="bg-[#F7F9FC] min-h-[calc(100vh-140px)]">
      {/* Clean Hero Header */}
      <section className="bg-white border-b border-[#E6ECF2]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
          <nav aria-label="Breadcrumb" className="mb-3 flex flex-wrap items-center gap-1.5 text-[12.5px] text-slate-500">
            <button type="button" onClick={onBackHome} className="hover:text-[#1D6FD8] font-medium cursor-pointer">
              Home
            </button>
            <span aria-hidden="true">/</span>
            <span>Departments</span>
            <span aria-hidden="true">/</span>
            <span className="text-[#0F2A56] font-semibold">{info.domain}</span>
          </nav>

          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-500 hover:text-[#1D6FD8] mb-5 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Home</span>
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_0.75fr] gap-8 items-center">
            <div className="max-w-3xl space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <span className={`h-10 w-10 rounded-xl inline-flex items-center justify-center shrink-0 ${theme.iconBg} ${theme.iconText}`}>
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#1D6FD8]">
                  <BadgeCheck className="h-4 w-4" aria-hidden="true" />
                  Verified Pharma Domain
                </span>
                <span className="text-slate-300" aria-hidden="true">·</span>
                <span className="text-[13px] font-medium text-[#15803D] tabular-nums">
                  {totalDomainJobs} Verified Jobs
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#0F2A56]">
                {info.domain}
              </h1>

              <p className="text-[15px] leading-relaxed text-slate-600">
                {info.shortDescription}
              </p>

              <div className="pt-1 text-[14px] text-slate-700">
                Typical Salary Range:{' '}
                <span className="font-semibold text-[#15803D] tabular-nums">{formatSalaryDisplay(info.salaryRange)}</span>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => onViewAllJobs(info.domain)}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#1D6FD8] to-purple-600 text-white text-[13px] font-semibold hover:from-[#1558B0] hover:to-purple-700 cursor-pointer whitespace-nowrap shadow-xs"
                >
                  Browse {info.domain} Jobs
                </button>
                <a
                  href={`tel:${BRAND.phoneIntl}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#F0FDF4] text-[#15803D] border border-green-200 text-[13px] font-semibold tabular-nums whitespace-nowrap"
                >
                  <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                  Call Now {BRAND.phone}
                </a>
              </div>
            </div>

            <div className="rounded-2xl overflow-hidden border-4 border-white shadow-card-hover bg-gradient-to-br from-blue-50 to-purple-50 aspect-[16/10] w-full">
              <img
                src={getDomainHeroImage(info.slug)}
                alt={`${info.domain} pharma jobs in India — pharmaceutical professionals at work`}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>

          {/* Horizontal Domain Switcher */}
          <div className="mt-8 pt-4 border-t border-[#E6ECF2] flex gap-2 overflow-x-auto pb-1">
            {INDUSTRY_DOMAINS.map((d) => (
              <button
                key={d.slug}
                type="button"
                onClick={() => onSelectDomainSlug(d.slug)}
                className={`px-3 py-1.5 rounded-lg text-[12px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  d.slug === info.slug
                    ? 'bg-[#EFF6FF] text-[#1D6FD8] font-semibold'
                    : 'text-slate-600 hover:bg-[#F7F9FC]'
                }`}
              >
                {d.domain}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-12">
        {/* All Roles + Corporate Designations & Skills */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-8">
          <section className="bg-white rounded-2xl border border-[#E6ECF2] p-6 sm:p-7 space-y-5">
            <div>
              <h2 className="font-display text-xl font-semibold text-slate-900">
                Corporate Roles &amp; Designations
              </h2>
              <p className="text-[13px] text-slate-500 mt-1">
                Verified corporate designations hired across Leading MNC &amp; Indian Pharma Companies.
              </p>
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-[14px] text-slate-700">
              {info.designations.map((role) => (
                <li key={role} className="flex items-start gap-2 py-1 border-b border-[#E6ECF2]/60">
                  <ChevronRight className="h-4 w-4 text-[#1D6FD8] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{role}</span>
                </li>
              ))}
            </ul>

            <div className="pt-3">
              <h3 className="text-[13px] font-semibold text-slate-900 mb-2.5">
                Cross-Functional Corporate Roles in Pharma
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {info.corporateRoles.map((role) => (
                  <span key={role} className="px-2.5 py-1 rounded-md bg-[#F7F9FC] border border-[#E6ECF2] text-[12px] text-slate-600">
                    {role}
                  </span>
                ))}
              </div>
            </div>
          </section>

          <section className="space-y-6">
            <div className="bg-white rounded-2xl border border-[#E6ECF2] p-6 space-y-3">
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Required Skills
              </h2>
              <div className="flex flex-wrap gap-2">
                {info.skills.map((skill, idx) => (
                  <span
                    key={skill}
                    className={`px-2.5 py-1 rounded-md text-[12px] font-medium ${getSkillPillClass(idx)}`}
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-[#E6ECF2] p-6 space-y-3">
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Career Growth Path
              </h2>
              <div className="flex flex-wrap items-center gap-2 text-[13px] font-medium text-slate-800">
                {info.growthPath.map((step, idx) => (
                  <span key={step} className="inline-flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-[#EFF6FF] text-[#1D6FD8]">
                      {step}
                    </span>
                    {idx < info.growthPath.length - 1 && (
                      <ArrowRight className="h-3.5 w-3.5 text-slate-300" aria-hidden="true" />
                    )}
                  </span>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* Hierarchy Ladder */}
        <section className="bg-white rounded-2xl border border-[#E6ECF2] p-6 sm:p-8 space-y-5">
          <h2 className="font-display text-xl font-semibold text-slate-900">
            Corporate Hierarchy Ladder
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {info.hierarchy.map((tier, idx) => (
              <div key={tier.level} className="rounded-xl bg-[#F7F9FC] p-4 space-y-1.5">
                <div className="text-[12px] font-semibold text-[#1D6FD8] tabular-nums">
                  0{idx + 1}. {tier.level}
                </div>
                <p className="text-[13px] text-slate-700 leading-relaxed">{tier.titles}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Live Verified Jobs (6 max) */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-semibold text-slate-900">
                Verified {info.domain} Jobs
              </h2>
              <p className="text-[14px] text-slate-500 mt-1">
                Apply directly inside the portal so your CV saves securely in the VCS Resume Bank.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onViewAllJobs(info.domain)}
              className="text-[14px] font-medium text-[#1D6FD8] hover:underline cursor-pointer"
            >
              View All {totalDomainJobs} Verified Jobs
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {domainJobs.map((job) => (
              <article
                key={job.id}
                onClick={() => onSelectJob(job)}
                className={`${theme.jobCardBg} rounded-2xl border ${theme.cardBorder} ${theme.leftBorder} p-6 flex flex-col justify-between shadow-card hover:shadow-card-hover transition-all cursor-pointer`}
              >
                <div>
                  <div className="inline-flex items-center gap-1 text-[12px] font-medium text-[#1D6FD8]">
                    <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    Verified By VCS
                  </div>
                  <h3 className="mt-2 font-display text-[17px] font-bold text-[#0F2A56]">
                    {job.title}
                  </h3>
                  <p className="mt-1 text-[13px] font-medium text-slate-700 flex items-center gap-1.5">
                    <Building2 className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                    {getCompanyDisplayLabel(job)}
                  </p>
                  <div className="mt-3 text-[13px] text-slate-700 tabular-nums space-y-1">
                    <div>{job.location} · {job.experience}</div>
                    <div className="font-bold text-emerald-800">{formatSalaryDisplay(job.salary)}</div>
                  </div>
                </div>
                <div className="mt-5 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onApplyJob(job);
                    }}
                    className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-[13px] font-semibold cursor-pointer ${
                      appliedIds.has(job.id)
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-[#1D6FD8] text-white hover:bg-[#1558B0]'
                    }`}
                  >
                    <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{appliedIds.has(job.id) ? 'Applied' : 'Apply Now'}</span>
                  </button>
                  <a
                    href={buildWhatsAppApplyUrl(job)}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#16A34A] text-white text-[13px] font-semibold hover:bg-[#15803D]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
