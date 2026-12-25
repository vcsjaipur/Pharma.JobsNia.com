import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  Calendar,
  CheckCircle2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import happyPharmaFresherImg from '../assets/images/happy_pharma_fresher_1798089241558.jpg';
import pharmaIndiaHubsImg from '../assets/images/pharma_india_hubs_1798112894262.jpg';
import pharmaInterviewSuccessImg from '../assets/images/pharma_interview_success_1798112895090.jpg';
import pharmaCareerGrowthImg from '../assets/images/pharma_career_growth_1798112897140.jpg';
import {
  BRAND,
  PHARMA_JOBS,
  buildWhatsAppApplyUrl,
  buildWhatsAppGeneralUrl,
  formatSalaryDisplay,
  getCompanyDisplayLabel,
  type PharmaJob,
} from '../data/jobs';
import { DOMAIN_COLOR_THEMES } from '../data/domainColors';

interface JobSubsetPageProps {
  mode: 'fresher' | 'walkin' | 'wfh';
  jobs?: PharmaJob[];
  appliedIds: Set<string>;
  onSelectJob: (job: PharmaJob) => void;
  onApplyJob: (job: PharmaJob) => void;
  onBackHome: () => void;
}

export function JobSubsetPage({
  mode,
  jobs,
  appliedIds,
  onSelectJob,
  onApplyJob,
  onBackHome,
}: JobSubsetPageProps) {
  const sourceJobs = jobs && jobs.length > 0 ? jobs : PHARMA_JOBS;
  const meta =
    mode === 'fresher'
      ? {
          title: 'Fresher Corner — Verified Fresher Pharma Jobs',
          subtitle: 'Dedicated entry-level corporate openings for B.Pharm, M.Pharm, M.Sc, D.Pharm, B.Tech, and MBA freshers.',
          jobs: sourceJobs.filter((j) => j.isFresher),
        }
      : mode === 'walkin'
      ? {
          title: 'Verified Walk-in Pharma Drives',
          subtitle: 'Verified interview drives with date, time, and location. Register online so your CV enters the VCS Resume Bank.',
          jobs: sourceJobs.filter((j) => j.regionGroup === 'Jaipur' || j.id === 'qa-02' || j.id === 'pm-02').slice(0, 8),
        }
      : {
          title: 'Work From Home & Hybrid Pharma Jobs',
          subtitle: 'Verified corporate hybrid and remote-eligible openings across Regulatory Affairs, Pharmacovigilance, and Medical Affairs.',
          jobs: sourceJobs.filter((j) => j.jobType.includes('Hybrid')),
        };

  return (
    <main className="bg-[#F7F9FC] min-h-[calc(100vh-140px)] py-10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-6">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-500 hover:text-[#1D6FD8] cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Home</span>
        </button>

        {mode === 'fresher' ? (
          <div className="bg-gradient-to-br from-blue-50 via-purple-50/60 to-emerald-50 border border-blue-100 rounded-2xl p-6 sm:p-8 grid grid-cols-1 md:grid-cols-[1.35fr_0.65fr] gap-6 items-center">
            <div>
              <p className="text-[12px] font-bold uppercase tracking-wider text-emerald-600 mb-1.5">
                FRESHER CORNER
              </p>
              <h1 className="font-display text-3xl font-semibold text-[#0F2A56]">{meta.title}</h1>
              <p className="mt-2 text-[15px] text-slate-600">{meta.subtitle}</p>
            </div>
            <div className="rounded-2xl overflow-hidden border-4 border-white shadow-md bg-white aspect-[4/3] max-w-xs md:ml-auto w-full">
              <img
                src={happyPharmaFresherImg}
                alt="Fresher pharma jobs in India — smiling B.Pharm graduate in white laboratory coat"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>
        ) : (
          <div className="bg-gradient-to-br from-blue-50 via-purple-50/50 to-orange-50 border border-blue-100 rounded-2xl p-6 sm:p-8 grid grid-cols-1 md:grid-cols-[1.35fr_0.65fr] gap-6 items-center">
            <div>
              <p className="text-[12px] font-bold uppercase tracking-wider text-[#1D6FD8] mb-1.5">
                {mode === 'walkin' ? 'VERIFIED WALK-IN DRIVES' : 'HYBRID & REMOTE PHARMA'}
              </p>
              <h1 className="font-display text-3xl font-semibold text-[#0F2A56]">{meta.title}</h1>
              <p className="mt-2 text-[15px] text-slate-600">{meta.subtitle}</p>
            </div>
            <div className="rounded-2xl overflow-hidden border-4 border-white shadow-md bg-white aspect-[4/3] max-w-xs md:ml-auto w-full">
              <img
                src={mode === 'walkin' ? pharmaInterviewSuccessImg : pharmaIndiaHubsImg}
                alt={
                  mode === 'walkin'
                    ? 'Pharma walk-in interview drive in India for QA QC and production jobs'
                    : 'Work from home and hybrid pharma jobs corporate office in India'
                }
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>
        )}

        <div className="space-y-4">
          {meta.jobs.map((job, idx) => {
            const theme = DOMAIN_COLOR_THEMES[job.domain];
            return (
              <article
                key={job.id}
                onClick={() => onSelectJob(job)}
                className={`${theme.jobCardBg} rounded-2xl border ${theme.cardBorder} ${theme.leftBorder} p-6 shadow-card hover:shadow-card-hover transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4`}
              >
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#1D6FD8]">
                    <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    Verified By VCS · <span className={theme.badgeText}>{job.domain}</span>
                  </div>
                  <h2 className="font-display text-[18px] font-bold text-[#0F2A56]">{job.title}</h2>
                  <p className="text-[13px] text-slate-700 flex flex-wrap items-center gap-x-3 tabular-nums">
                    <span className="inline-flex items-center gap-1 font-medium"><Building2 className="h-3.5 w-3.5 text-slate-500" /> {getCompanyDisplayLabel(job)}</span>
                    <span>{job.location}</span>
                    <span>{job.experience}</span>
                    <span className="font-bold text-emerald-800">{formatSalaryDisplay(job.salary)}</span>
                  </p>
                  {mode === 'walkin' && (
                    <p className="text-[12px] font-medium text-[#15803D] inline-flex items-center gap-1.5 pt-1 tabular-nums">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      Walk-in Date: {28 + (idx % 3)} Dec 2026 · 10:00 AM – 04:00 PM IST · Venue: {job.location} (Confirm via Portal)
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onApplyJob(job);
                    }}
                    className={`px-4 py-2.5 rounded-xl text-[13px] font-semibold whitespace-nowrap cursor-pointer ${
                      appliedIds.has(job.id)
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-[#1D6FD8] text-white hover:bg-[#1558B0]'
                    }`}
                  >
                    {appliedIds.has(job.id) ? 'Applied' : 'Apply Now'}
                  </button>
                  <a
                    href={buildWhatsAppApplyUrl(job)}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#16A34A] text-white text-[13px] font-semibold hover:bg-[#15803D] whitespace-nowrap"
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
    </main>
  );
}

export function WhyJobsNathPage({ onBackHome, onBrowseJobs }: { onBackHome: () => void; onBrowseJobs: () => void }) {
  return (
    <main className="bg-[#F7F9FC] min-h-[calc(100vh-140px)] py-14">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-10">
        <button type="button" onClick={onBackHome} className="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-500 hover:text-[#1D6FD8] cursor-pointer">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
        </button>
        <div className="rounded-3xl overflow-hidden bg-gradient-to-r from-blue-50 via-purple-50 to-emerald-50 border border-blue-100 p-6 sm:p-8 grid grid-cols-1 md:grid-cols-[1.15fr_0.85fr] gap-8 items-center shadow-card">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0F2A56]">
              Why VCS
            </h1>
            <p className="mt-2 text-[16px] text-slate-600">
              {BRAND.name} — {BRAND.brandSubtitle}.
            </p>
            <p className="mt-2 text-[13px] font-semibold text-emerald-700">
              {BRAND.trustLine}
            </p>
          </div>
          <div className="rounded-2xl overflow-hidden border-4 border-white shadow-md aspect-[16/10] bg-blue-50">
            <img
              src={pharmaCareerGrowthImg}
              alt="VCS Pharma Jobs recruitment team supporting corporate pharma careers across India"
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              title: '100% Corporate Pharma Only',
              desc: 'Focused exclusively on corporate pharmaceutical roles across R&D, QC, QA, Production, RA, PV, Clinical, Sales & Supply Chain.',
              cardCls: 'bg-blue-100/70 border-blue-200 border-t-4 border-t-blue-600',
              iconCls: 'text-blue-700',
            },
            {
              title: 'Free for Job Seekers',
              desc: 'Zero registration fees, zero consultancy charges, and zero hidden costs for candidates.',
              cardCls: 'bg-emerald-100/70 border-emerald-200 border-t-4 border-t-emerald-600',
              iconCls: 'text-emerald-700',
            },
            {
              title: 'No Login Needed to Apply',
              desc: 'Apply quickly using your Resume PDF or directly via WhatsApp Apply.',
              cardCls: 'bg-orange-100/70 border-orange-200 border-t-4 border-t-orange-500',
              iconCls: 'text-orange-700',
            },
            {
              title: 'Fresher to Leadership',
              desc: 'Coverage spanning Trainee, Officer, Executive, Manager, DGM, Plant Head & Director roles.',
              cardCls: 'bg-purple-100/70 border-purple-200 border-t-4 border-t-purple-600',
              iconCls: 'text-purple-700',
            },
          ].map((pt) => (
            <div key={pt.title} className={`${pt.cardCls} rounded-2xl border p-7 space-y-2.5 shadow-card`}>
              <CheckCircle2 className={`h-5 w-5 ${pt.iconCls}`} aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-[#0F2A56]">{pt.title}</h2>
              <p className="text-[14px] text-slate-700 leading-relaxed">{pt.desc}</p>
            </div>
          ))}
        </div>
        <button type="button" onClick={onBrowseJobs} className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#1D6FD8] to-purple-600 text-white text-[14px] font-semibold cursor-pointer">
          Explore Verified Pharma Jobs
        </button>
      </div>
    </main>
  );
}

export function AboutPortalPage({ onBackHome, onContact }: { onBackHome: () => void; onContact: () => void }) {
  return (
    <main className="bg-[#F7F9FC] min-h-[calc(100vh-140px)] py-14">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-6">
        <button type="button" onClick={onBackHome} className="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-500 hover:text-[#1D6FD8] cursor-pointer">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
        </button>
        <div className="bg-white rounded-3xl border border-[#E6ECF2] overflow-hidden shadow-card">
          <div className="aspect-[16/7] w-full overflow-hidden bg-gradient-to-r from-blue-100 to-emerald-100">
            <img
              src={pharmaIndiaHubsImg}
              alt="Pharmaceutical corporate campus hiring QA QC R&D and production professionals in India"
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-8 sm:p-10 space-y-5">
            <div className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1D6FD8]">
              <BadgeCheck className="h-4 w-4" /> Verified Pharmaceutical Recruitment
            </div>
            <h1 className="font-display text-3xl font-bold text-[#0F2A56]">
              About {BRAND.name}
            </h1>
            <p className="text-[13px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5">
              {BRAND.trustLine}
            </p>
            <p className="text-[15px] text-slate-600 leading-relaxed">
              Founded in 2012 and headed by <strong>{BRAND.founder}</strong> in {BRAND.address}, <strong>{BRAND.legalName}</strong> runs <strong>{BRAND.name}</strong> with a single mission: connecting dedicated pharmaceutical talent with genuine corporate pharma employers across India.
            </p>
            <p className="text-[15px] text-slate-600 leading-relaxed">
              We serve Leading Pharma Companies across Jaipur, Baddi, Hyderabad, Mumbai, Ahmedabad, Bengaluru, Pune, and Pan India — completely free for job seekers.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <button type="button" onClick={onContact} className="px-5 py-2.5 rounded-xl bg-[#1D6FD8] text-white text-[14px] font-semibold cursor-pointer hover:bg-[#1558B0]">
                Contact Us
              </button>
              <a
                href={buildWhatsAppGeneralUrl()}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#16A34A] text-white text-[14px] font-semibold hover:bg-[#15803D]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>WhatsApp Us</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export function ContactPortalPage({ onBackHome }: { onBackHome: () => void }) {
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSent(true);
  };

  return (
    <main className="bg-[#F7F9FC] min-h-[calc(100vh-140px)] py-14">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-6">
        <button type="button" onClick={onBackHome} className="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-500 hover:text-[#1D6FD8] cursor-pointer">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
        </button>

        <div className="grid grid-cols-1 md:grid-cols-[1fr_1.3fr] gap-8">
          <div className="space-y-4">
            <h1 className="font-display text-3xl font-semibold text-slate-900">Contact Us</h1>
            <p className="text-[14px] text-slate-600 leading-relaxed">
              Reach {BRAND.name} for Verified Pharma Jobs, Employer Hiring, or Resume Bank inquiries.
            </p>
            <div className="space-y-3 pt-2 text-[14px] text-slate-700">
              <div className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-[#1D6FD8] mt-1 shrink-0" />
                <span>{BRAND.address}</span>
              </div>
              <a href={`mailto:${BRAND.email}`} className="flex items-center gap-2.5 hover:text-[#1D6FD8]">
                <Mail className="h-4 w-4 text-[#1D6FD8] shrink-0" />
                <span>{BRAND.email}</span>
              </a>
              <a href={`tel:${BRAND.phoneIntl}`} className="flex items-center gap-2.5 font-semibold text-[#1D6FD8] tabular-nums">
                <Phone className="h-4 w-4 shrink-0" />
                <span>Call Now {BRAND.phone}</span>
              </a>
              <a
                href={buildWhatsAppGeneralUrl()}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2.5 font-semibold text-[#15803D]"
              >
                <MessageCircle className="h-4 w-4 shrink-0" />
                <span>WhatsApp: {BRAND.phone}</span>
              </a>
            </div>
            <div className="pt-3 text-[12px] text-slate-500">
              {BRAND.trustLine}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#E6ECF2] p-6 sm:p-8 shadow-card">
            {sent ? (
              <div className="py-8 text-center space-y-3">
                <CheckCircle2 className="h-10 w-10 text-[#16A34A] mx-auto" />
                <h2 className="font-display text-xl font-semibold text-slate-900">Inquiry Prepared</h2>
                <p className="text-[14px] text-slate-600">
                  Thank you, {name}. Send directly to <strong>{BRAND.email}</strong> or Call Now <strong>{BRAND.phone}</strong>.
                </p>
                <a
                  href={`mailto:${BRAND.email}?subject=${encodeURIComponent(`Contact Inquiry — ${name}`)}&body=${encodeURIComponent(`Name: ${name}\nMobile: ${mobile}\nEmail: ${email}\nMessage: ${message}`)}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1D6FD8] text-white text-[13px] font-semibold"
                >
                  <Mail className="h-4 w-4" /> Open Email to {BRAND.email}
                </a>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-[13px] font-medium text-slate-700 mb-1">Full Name *</label>
                  <input required value={name} onChange={(e) => setName(e.target.value)} className="w-full h-10 px-3.5 rounded-lg border border-[#E6ECF2] text-[14px]" />
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-slate-700 mb-1">Mobile Number</label>
                  <input value={mobile} onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))} className="w-full h-10 px-3.5 rounded-lg border border-[#E6ECF2] text-[14px] tabular-nums" />
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-slate-700 mb-1">Email ID *</label>
                  <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full h-10 px-3.5 rounded-lg border border-[#E6ECF2] text-[14px]" />
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-slate-700 mb-1">Message *</label>
                  <textarea required rows={4} value={message} onChange={(e) => setMessage(e.target.value)} className="w-full p-3 rounded-lg border border-[#E6ECF2] text-[14px]" />
                </div>
                <button type="submit" className="w-full h-11 rounded-xl bg-[#1D6FD8] text-white text-[14px] font-semibold hover:bg-[#1558B0] cursor-pointer">
                  Send to {BRAND.email}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
