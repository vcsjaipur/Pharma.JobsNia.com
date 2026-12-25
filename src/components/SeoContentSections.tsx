import { useState } from 'react';
import {
  ArrowRight,
  Building2,
  ChevronDown,
  GraduationCap,
  HelpCircle,
  MapPin,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import {
  PHARMA_DOMAINS,
  type DomainName,
  type PharmaJob,
} from '../data/jobs';
import {
  PHARMA_SEO_FAQS,
  UPCOMING_PHARMA_CORRIDORS,
  getActiveCityHubs,
} from '../data/seo';

interface SeoContentSectionsProps {
  jobs: PharmaJob[];
  onSelectLocation: (location: string) => void;
  onSelectDomain: (domain: DomainName) => void;
  onOpenFresherZone: () => void;
  onOpenExperiencedJobs: () => void;
  onNavigateIndustry: (slug: string) => void;
}

const EMPLOYER_CATEGORIES = [
  {
    title: 'Leading MNC Pharma Companies',
    desc: 'Global research, pharmacovigilance, clinical operations, regulatory affairs & medical affairs openings across India.',
    badge: 'Global Standards',
  },
  {
    title: 'Indian Formulation Manufacturers',
    desc: 'WHO-GMP & USFDA-audited OSD, injectable, topical & specialty plants hiring QA, QC, Production & Packaging teams.',
    badge: 'OSD & Injectables',
  },
  {
    title: 'API & Bulk Drug Plants',
    desc: 'Process chemistry, scale-up R&D, analytical QC, EHS & engineering roles across Hyderabad, Vadodara & Vizag.',
    badge: 'Bulk Drugs',
  },
  {
    title: 'Nutraceutical & Wellness Brands',
    desc: 'Dietary supplements, probiotics, FSSAI compliance, product development & sales careers nationwide.',
    badge: 'High Growth',
  },
];

export function SeoContentSections({
  jobs,
  onSelectLocation,
  onSelectDomain,
  onOpenFresherZone,
  onOpenExperiencedJobs,
  onNavigateIndustry,
}: SeoContentSectionsProps) {
  const [openFaqIndex, setOpenFaqIndex] = useState<number>(0);

  const activeCities = getActiveCityHubs(jobs);
  const fresherCount = jobs.filter((j) => j.isFresher).length;
  const experiencedCount = jobs.filter((j) => !j.isFresher).length;

  return (
    <>
      {/* Pharma Jobs by Location (Only Cities with Genuine Live Jobs) */}
      <section id="pharma-locations-directory" className="max-w-7xl mx-auto px-4 sm:px-6 pb-10">
        <div className="rounded-3xl bg-white border border-slate-200/80 shadow-card p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="text-[12px] font-bold uppercase tracking-wider text-[#1D6FD8] mb-1">
                INDIA PHARMA HUBS
              </p>
              <h2 className="font-display text-2xl sm:text-[28px] font-bold tracking-tight text-[#0F2A56]">
                Pharma Jobs by Location in India
              </h2>
              <p className="mt-1 text-[14.5px] text-slate-600 max-w-2xl">
                Browse genuine corporate pharmaceutical openings by city. Every location below lists live active vacancies verified by Vardhman Consultancy Services.
              </p>
            </div>
            <span className="text-[12.5px] font-semibold text-emerald-700 tabular-nums whitespace-nowrap">
              {activeCities.length} Active Hubs · {jobs.length} Live Jobs
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {activeCities.map((city) => (
              <button
                key={city.slug}
                type="button"
                onClick={() => onSelectLocation(city.name)}
                className="group rounded-2xl border border-slate-200/90 bg-[#F8FAFC] hover:bg-blue-50/60 hover:border-blue-300 p-4 text-left transition-all cursor-pointer flex flex-col justify-between gap-2"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-display text-[15.5px] font-bold text-[#0F2A56] group-hover:text-[#1D6FD8]">
                      <MapPin className="h-4 w-4 text-[#1D6FD8] shrink-0" aria-hidden="true" />
                      Pharma Jobs in {city.name}
                    </span>
                    <span className="text-[12px] font-bold text-emerald-700 tabular-nums shrink-0">
                      {city.count} {city.count === 1 ? 'Job' : 'Jobs'}
                    </span>
                  </div>
                  <p className="mt-1 text-[12px] text-slate-600 leading-relaxed line-clamp-2">
                    {city.description}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {city.highlights.map((tag) => (
                    <span
                      key={tag}
                      className="text-[11px] font-medium text-slate-600 bg-white border border-slate-200/80 rounded-md px-2 py-0.5"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </button>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-2 text-[12.5px] text-slate-600">
            <span className="font-semibold text-[#0F2A56]">Nearby emerging corridors:</span>
            {UPCOMING_PHARMA_CORRIDORS.map((corridor) => (
              <button
                key={corridor.name}
                type="button"
                onClick={() => onSelectLocation(corridor.nearbyHub)}
                className="text-[#1D6FD8] hover:underline cursor-pointer"
                title={`View live pharma jobs near ${corridor.name} in ${corridor.nearbyHub}`}
              >
                {corridor.name} (via {corridor.nearbyHub})
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Experience Segments & Popular Pharmaceutical Employer Types */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-10 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <button
            type="button"
            onClick={onOpenFresherZone}
            className="group rounded-2xl border border-blue-200/90 bg-blue-50/70 hover:bg-blue-50 p-6 text-left transition-all cursor-pointer flex items-start justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-[11.5px] font-bold uppercase tracking-wider text-[#1D6FD8]">
                <GraduationCap className="h-4 w-4" aria-hidden="true" />
                Entry-Level Careers
              </div>
              <h2 className="font-display text-xl font-bold text-[#0F2A56]">
                Pharma Jobs for Freshers ({fresherCount} Live)
              </h2>
              <p className="text-[13.5px] text-slate-600 leading-relaxed">
                Verified trainee &amp; executive openings for B.Pharm, M.Pharm, D.Pharm, B.Sc &amp; M.Sc graduates in QA, QC, Production, R&amp;D, PV &amp; MR.
              </p>
              <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#1D6FD8] pt-1 group-hover:translate-x-0.5 transition-transform">
                Explore Fresher Jobs <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={onOpenExperiencedJobs}
            className="group rounded-2xl border border-emerald-200/90 bg-emerald-50/70 hover:bg-emerald-50 p-6 text-left transition-all cursor-pointer flex items-start justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-[11.5px] font-bold uppercase tracking-wider text-emerald-700">
                <TrendingUp className="h-4 w-4" aria-hidden="true" />
                Mid-Level to Leadership
              </div>
              <h2 className="font-display text-xl font-bold text-[#0F2A56]">
                Pharma Jobs for Experienced ({experiencedCount} Live)
              </h2>
              <p className="text-[13.5px] text-slate-600 leading-relaxed">
                Roles for Executive, Manager, AGM, DGM, GM, Plant Head, VP &amp; Director professionals across all {PHARMA_DOMAINS.length} pharma &amp; nutraceutical departments.
              </p>
              <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-emerald-700 pt-1 group-hover:translate-x-0.5 transition-transform">
                Explore Experienced Jobs <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </div>
          </button>
        </div>

        {/* Employer Categories (Genuine categories — no fabricated company names/reviews) */}
        <div className="rounded-3xl bg-white border border-slate-200/80 shadow-card p-6 sm:p-8 space-y-5">
          <div>
            <p className="text-[12px] font-bold uppercase tracking-wider text-emerald-700 mb-1">
              HIRING ECOSYSTEM
            </p>
            <h2 className="font-display text-2xl font-bold text-[#0F2A56]">
              Types of Pharmaceutical Companies Hiring
            </h2>
            <p className="mt-1 text-[14px] text-slate-600">
              Employer names are kept confidential during initial screening until shortlisting, protecting candidate and company privacy.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {EMPLOYER_CATEGORIES.map((cat) => (
              <div
                key={cat.title}
                className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-4 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <Building2 className="h-4 w-4 text-[#1D6FD8]" aria-hidden="true" />
                  <span className="text-[11px] font-semibold text-emerald-700">{cat.badge}</span>
                </div>
                <h3 className="font-display text-[15px] font-bold text-[#0F2A56] leading-snug">
                  {cat.title}
                </h3>
                <p className="text-[12.5px] text-slate-600 leading-relaxed">{cat.desc}</p>
              </div>
            ))}
          </div>

          {/* Quick internal links for top searched pharma categories */}
          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-x-4 gap-y-2 text-[12.5px]">
            <span className="font-semibold text-[#0F2A56] inline-flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              Quick Links:
            </span>
            <button type="button" onClick={() => onNavigateIndustry('quality-assurance')} className="text-[#1D6FD8] hover:underline cursor-pointer">
              QA Jobs in Pharma
            </button>
            <button type="button" onClick={() => onNavigateIndustry('quality-control')} className="text-[#1D6FD8] hover:underline cursor-pointer">
              QC Jobs in Pharma
            </button>
            <button type="button" onClick={() => onNavigateIndustry('production-manufacturing')} className="text-[#1D6FD8] hover:underline cursor-pointer">
              Production Chemist Jobs
            </button>
            <button type="button" onClick={() => onNavigateIndustry('regulatory-affairs')} className="text-[#1D6FD8] hover:underline cursor-pointer">
              Regulatory Affairs Jobs
            </button>
            <button type="button" onClick={() => onNavigateIndustry('pharmacovigilance')} className="text-[#1D6FD8] hover:underline cursor-pointer">
              Pharmacovigilance Jobs
            </button>
            <button type="button" onClick={() => onSelectDomain('Research & Development (R&D)')} className="text-[#1D6FD8] hover:underline cursor-pointer">
              R&amp;D Pharma Jobs
            </button>
          </div>
        </div>
      </section>

      {/* Pharma Jobs FAQ (matches FAQPage Schema.org JSON-LD) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-10">
        <div className="rounded-3xl bg-white border border-slate-200/80 shadow-card p-6 sm:p-8 space-y-5">
          <div>
            <p className="text-[12px] font-bold uppercase tracking-wider text-[#1D6FD8] mb-1 inline-flex items-center gap-1.5">
              <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
              FREQUENTLY ASKED QUESTIONS
            </p>
            <h2 className="font-display text-2xl font-bold text-[#0F2A56]">
              About Pharma Jobs in India on VCS Pharma Jobs
            </h2>
          </div>

          <div className="divide-y divide-slate-200/80">
            {PHARMA_SEO_FAQS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={faq.question} className="py-3.5 first:pt-0 last:pb-0">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                    className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <h3 className="font-display text-[15.5px] font-semibold text-[#0F2A56] leading-snug">
                      {faq.question}
                    </h3>
                    <ChevronDown
                      className={`h-4 w-4 text-slate-500 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180 text-[#1D6FD8]' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-2 text-[14px] text-slate-600 leading-relaxed max-w-4xl">
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
