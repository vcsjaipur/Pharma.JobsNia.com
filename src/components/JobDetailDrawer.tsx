import { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Briefcase,
  Building2,
  Check,
  CheckCircle2,
  ChevronRight,
  GraduationCap,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Share2,
  X,
} from 'lucide-react';
import { SITE_URL, getJobCanonicalPath } from '../data/seo';
import {
  BRAND,
  PHARMA_JOBS,
  buildWhatsAppApplyUrl,
  formatSalaryDisplay,
  getCompanyDisplayLabel,
  type PharmaJob,
} from '../data/jobs';
import { DOMAIN_COLOR_THEMES, getSkillPillClass } from '../data/domainColors';
import { VerifiedBadge } from './VerifiedBadge';

interface JobDetailDrawerProps {
  job: PharmaJob | null;
  isSaved: boolean;
  isApplied: boolean;
  isVerifiedCandidate: boolean;
  onClose: () => void;
  onToggleSave: (jobId: string) => void;
  onApplyJob: (job: PharmaJob) => void;
  onSelectSimilarJob?: (job: PharmaJob) => void;
}

export function JobDetailDrawer({
  job,
  isSaved,
  isApplied,
  isVerifiedCandidate,
  onClose,
  onToggleSave,
  onApplyJob,
  onSelectSimilarJob,
}: JobDetailDrawerProps) {
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (!job) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [job, onClose]);

  const similarJobs = useMemo(() => {
    if (!job) return [];
    return PHARMA_JOBS.filter((j) => j.id !== job.id && (j.domain === job.domain || j.regionGroup === job.regionGroup))
      .sort((a, b) => Number(b.domain === job.domain) - Number(a.domain === job.domain))
      .slice(0, 3);
  }, [job]);

  if (!job) return null;
  const theme = DOMAIN_COLOR_THEMES[job.domain];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/35 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="job-detail-title"
    >
      <div
        className="w-full max-w-2xl bg-white h-full overflow-y-auto shadow-2xl border-l border-slate-200 flex flex-col animate-drawer-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <VerifiedBadge label="Verified by VCS" />
            <span className="text-xs text-slate-400 tabular-nums">{job.code}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                const url = `${SITE_URL}${getJobCanonicalPath(job)}`;
                navigator.clipboard?.writeText(url).catch(() => {});
                setCopiedLink(true);
                window.setTimeout(() => setCopiedLink(false), 2000);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] font-medium border border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:text-[#1D6FD8] transition-colors cursor-pointer"
              aria-label="Copy shareable job link"
            >
              {copiedLink ? <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" /> : <Share2 className="h-4 w-4" aria-hidden="true" />}
              <span className="hidden sm:inline">{copiedLink ? 'Copied' : 'Share'}</span>
            </button>
            <button
              type="button"
              onClick={() => onToggleSave(job.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] font-medium border transition-colors cursor-pointer ${
                isSaved
                  ? 'bg-blue-50 border-blue-300 text-blue-700'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-blue-300 hover:text-[#1D6FD8]'
              }`}
            >
              <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-[#1D6FD8] text-[#1D6FD8]' : ''}`} aria-hidden="true" />
              <span>{isSaved ? 'Saved' : 'Save'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
              aria-label="Close job details"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="px-6 py-7 space-y-7 flex-1">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[12px] text-slate-500">
            <span>Home</span>
            <span aria-hidden="true">/</span>
            <span>{job.domain}</span>
            <span aria-hidden="true">/</span>
            <span className="text-[#0F2A56] font-medium truncate max-w-[220px]">{job.code}</span>
          </nav>

          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold ${theme.badgeBg} ${theme.badgeText}`}>
                {job.domain}
              </span>
              <span className="text-[12px] text-slate-500">{job.designationLevel}</span>
            </div>
            <h2
              id="job-detail-title"
              className="font-display text-2xl font-bold tracking-tight text-[#0F2A56]"
            >
              {job.title}
            </h2>
            <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[14px] text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <Building2 className="h-4 w-4 text-slate-400" aria-hidden="true" />
                {getCompanyDisplayLabel(job)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-slate-400" aria-hidden="true" />
                {job.location}
              </span>
            </div>
          </div>

          {/* Key facts grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-5 border-y border-slate-200">
            <div>
              <div className="text-[12px] text-slate-500">Experience</div>
              <div className="mt-1 text-[14px] font-semibold text-slate-900 tabular-nums">
                {job.experience}
              </div>
            </div>
            <div>
              <div className="text-[12px] text-slate-500">Salary</div>
              <div className="mt-1 text-[14px] font-bold text-emerald-700 tabular-nums">
                {formatSalaryDisplay(job.salary)}
              </div>
            </div>
            <div>
              <div className="text-[12px] text-slate-500">Job Type</div>
              <div className="mt-1 text-[14px] font-medium text-slate-800">
                {job.jobType.replace('Full-Time · ', '')}
              </div>
            </div>
            <div>
              <div className="text-[12px] text-slate-500">Status</div>
              <div className="mt-1 text-[14px] font-medium text-slate-800">
                {job.postedLabel}
              </div>
            </div>
          </div>

          {/* Full JD */}
          <section className="space-y-2.5">
            <h3 className="font-display text-[15px] font-bold text-[#0F2A56] flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-[#1D6FD8]" aria-hidden="true" />
              Job Description
            </h3>
            <p className="text-[15px] leading-relaxed text-slate-600">{job.summary}</p>
          </section>

          {/* Roles & Responsibilities */}
          <section className="space-y-2.5">
            <h3 className="font-display text-[15px] font-bold text-[#0F2A56]">
              Key Roles &amp; Responsibilities
            </h3>
            <ul className="space-y-2 text-[14px] leading-relaxed text-slate-600 list-disc pl-5">
              {job.responsibilities.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          {/* Qualification */}
          <section className="space-y-2.5">
            <h3 className="font-display text-[15px] font-bold text-[#0F2A56] flex items-center gap-2">
              <GraduationCap className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              Qualification &amp; Requirements
            </h3>
            <p className="text-[14px] font-semibold text-slate-800">{job.education}</p>
            <ul className="space-y-2 text-[14px] leading-relaxed text-slate-600 list-disc pl-5">
              {job.requirements.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          {/* Skills */}
          <section className="space-y-2.5">
            <h3 className="font-display text-[15px] font-bold text-[#0F2A56]">
              Required Skills
            </h3>
            <div className="flex flex-wrap gap-2">
              {job.skills.map((skill, idx) => (
                <span
                  key={skill}
                  className={`px-2.5 py-1 rounded-md text-[12px] font-medium ${getSkillPillClass(idx)}`}
                >
                  {skill}
                </span>
              ))}
            </div>
          </section>

          {/* Free guarantee strip */}
          <div className="rounded-xl bg-emerald-50 border border-emerald-200/80 p-4 text-[13px] text-emerald-800 space-y-1">
            <div className="font-bold">100% Free &amp; No Login Needed to Apply</div>
            <p className="text-slate-700">
              Apply directly with your Resume PDF or via WhatsApp. Questions? Email{' '}
              <span className="font-semibold text-slate-900">{BRAND.email}</span> or call{' '}
              <span className="font-semibold text-slate-900 tabular-nums">{BRAND.phone}</span>.
            </p>
          </div>

          {/* Similar Jobs */}
          {similarJobs.length > 0 && (
            <section className="space-y-3 pt-2 border-t border-slate-200">
              <h3 className="font-display text-[15px] font-bold text-[#0F2A56]">
                Similar Pharma Jobs
              </h3>
              <div className="space-y-2.5">
                {similarJobs.map((sim) => {
                  const simTheme = DOMAIN_COLOR_THEMES[sim.domain];
                  return (
                    <button
                      key={sim.id}
                      type="button"
                      onClick={() => onSelectSimilarJob?.(sim)}
                      className={`w-full rounded-xl border ${simTheme.cardBorder} ${simTheme.leftBorder} ${simTheme.jobCardBg} hover:brightness-[0.98] p-3.5 text-left transition-all cursor-pointer flex items-center justify-between gap-3`}
                    >
                      <div className="min-w-0">
                        <div className="text-[14px] font-bold text-[#0F2A56] truncate">{sim.title}</div>
                        <div className="text-[12px] text-slate-600 mt-0.5 truncate tabular-nums">
                          {sim.location} · {sim.experience} · <span className="font-semibold text-emerald-700">{formatSalaryDisplay(sim.salary)}</span>
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            </section>
          )}
        </div>

        {/* Sticky Apply footer */}
        <div className="sticky bottom-0 bg-white border-t border-slate-200 px-6 py-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <button
            type="button"
            onClick={() => onApplyJob(job)}
            className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-[14px] font-semibold transition-all whitespace-nowrap cursor-pointer ${
              isApplied
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-[#1D6FD8] text-white hover:bg-[#1558B0]'
            }`}
          >
            {isApplied ? (
              <>
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Applied</span>
              </>
            ) : (
              <>
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>{isVerifiedCandidate ? 'One-Click Apply' : 'Apply Now'}</span>
              </>
            )}
          </button>
          <a
            href={buildWhatsAppApplyUrl(job)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#16A34A] text-white text-[14px] font-semibold hover:bg-[#15803D] transition-colors whitespace-nowrap"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>WhatsApp Apply</span>
          </a>
          <a
            href={`tel:${BRAND.phoneIntl}`}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-[13px] font-semibold hover:bg-slate-50 transition-colors whitespace-nowrap tabular-nums"
          >
            <Phone className="h-4 w-4 text-[#1D6FD8]" aria-hidden="true" />
            <span>Call</span>
          </a>
        </div>
      </div>
    </div>
  );
}
