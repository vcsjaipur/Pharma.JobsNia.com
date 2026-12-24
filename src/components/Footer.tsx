import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { BRAND, buildWhatsAppGeneralUrl, type DomainName } from '../data/jobs';
import { INDUSTRY_DOMAINS } from '../data/industries';
import type { ActivePage, InfoTopic } from './Header';

interface FooterProps {
  onNavigateHome: () => void;
  onNavigateJobs: () => void;
  onSelectDomain: (domain: DomainName) => void;
  onSelectLocation: (location: string) => void;
  onNavigateIndustry: (slug: string) => void;
  onNavigatePage: (page: ActivePage) => void;
  onNavigateResources: (tab?: 'overview' | 'career-finder' | 'blog') => void;
  onNavigateEmployerPortal: () => void;
  onScrollToSection: (sectionId: string) => void;
  onOpenInfo: (topic: InfoTopic) => void;
}

const FOOTER_LOCATIONS = ['Jaipur', 'Baddi', 'Hyderabad', 'Mumbai', 'Ahmedabad', 'Pan India'];

export function Footer({
  onNavigateHome,
  onNavigateJobs,
  onSelectDomain,
  onSelectLocation,
  onNavigateIndustry,
  onNavigatePage,
  onNavigateResources,
  onNavigateEmployerPortal,
  onScrollToSection,
  onOpenInfo,
}: FooterProps) {
  void onSelectDomain;
  void onScrollToSection;

  return (
    <footer className="bg-gradient-to-br from-[#091834] via-[#0F2A56] to-[#1E1B4B] text-slate-200 mt-12">
      <div className="panorama-spectrum-line h-[3px] w-full" aria-hidden="true" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-9">
        {/* Top brand + Call Now & WhatsApp buttons strip */}
        <div className="pb-9 mb-9 border-b border-white/15 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <button
              type="button"
              onClick={onNavigateHome}
              className="inline-flex items-center gap-3 text-left cursor-pointer"
            >
              <span className="h-10 w-10 rounded-xl bg-gradient-to-br from-[#1D6FD8] via-cyan-500 to-purple-500 text-white font-display font-extrabold text-[13px] inline-flex items-center justify-center shrink-0 shadow-md shadow-blue-950/40">
                {BRAND.shortLogo}
              </span>
              <span className="flex flex-col leading-tight">
                <span className="font-display font-bold text-[19px] text-white">
                  {BRAND.name}
                </span>
                <span className="text-[12px] text-blue-200">
                  {BRAND.brandSubtitle}
                </span>
              </span>
            </button>
            <p className="text-[13px] font-medium text-emerald-300 pt-1">
              {BRAND.trustLine}
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-blue-300" aria-hidden="true" />
                {BRAND.address}
              </span>
              <a
                href={`mailto:${BRAND.email}`}
                className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
              >
                <Mail className="h-3.5 w-3.5 text-blue-300" aria-hidden="true" />
                {BRAND.email}
              </a>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={`tel:${BRAND.phoneIntl}`}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#1D6FD8] to-indigo-600 hover:brightness-110 text-white text-[13px] font-semibold transition-all whitespace-nowrap tabular-nums shadow-md shadow-blue-950/30"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              <span>Call Now {BRAND.phone}</span>
            </a>
            <a
              href={buildWhatsAppGeneralUrl()}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#16A34A] to-teal-600 hover:brightness-110 text-white text-[13px] font-semibold transition-all whitespace-nowrap shadow-md shadow-emerald-950/30"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>WhatsApp Us</span>
            </a>
          </div>
        </div>

        {/* 4 Required Columns: Jobs & Seekers | Departments | Services & Employers | Company & Tools */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Column 1: Jobs & Seekers */}
          <div>
            <h3 className="font-display font-semibold text-[14px] text-white mb-4">
              Jobs &amp; Seekers
            </h3>
            <ul className="space-y-2.5 text-[13px] text-slate-300">
              <li>
                <button type="button" onClick={onNavigateJobs} className="hover:text-white transition-colors cursor-pointer">
                  All Pharma Jobs
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigatePage('fresher-jobs')} className="hover:text-white transition-colors cursor-pointer">
                  Fresher Jobs
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigatePage('walk-in-jobs')} className="hover:text-white transition-colors cursor-pointer">
                  Walk-in Drives
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigatePage('wfh-jobs')} className="hover:text-white transition-colors cursor-pointer">
                  Work From Home / Hybrid
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigatePage('resume-builder')} className="hover:text-white transition-colors cursor-pointer">
                  Resume Builder (Free)
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigatePage('free-job-alerts')} className="hover:text-white transition-colors cursor-pointer">
                  Free Job Alert
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigatePage('job-follow')} className="hover:text-white transition-colors cursor-pointer">
                  Job Follow
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigatePage('job-suggest')} className="hover:text-white transition-colors cursor-pointer">
                  Job Suggest
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onOpenInfo('create-profile')} className="hover:text-white transition-colors cursor-pointer">
                  Create Free Profile
                </button>
              </li>
            </ul>

            <h4 className="font-display font-semibold text-[13px] text-blue-200 mt-6 mb-2.5">
              Jobs by Location
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {FOOTER_LOCATIONS.map((loc) => (
                <button
                  key={loc}
                  type="button"
                  onClick={() => onSelectLocation(loc)}
                  className="px-2.5 py-1 rounded-md bg-white/10 hover:bg-white/20 text-[12px] text-slate-100 transition-colors cursor-pointer"
                >
                  {loc}
                </button>
              ))}
            </div>
          </div>

          {/* Column 2: Departments */}
          <div>
            <h3 className="font-display font-semibold text-[14px] text-white mb-4">
              Departments
            </h3>
            <ul className="space-y-2 text-[13px] text-slate-300">
              {INDUSTRY_DOMAINS.map((item) => (
                <li key={item.slug}>
                  <button
                    type="button"
                    onClick={() => onNavigateIndustry(item.slug)}
                    className="hover:text-white transition-colors text-left cursor-pointer"
                  >
                    {item.domain}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Services & Employers */}
          <div>
            <h3 className="font-display font-semibold text-[14px] text-white mb-4">
              Services &amp; Employers
            </h3>
            <ul className="space-y-2.5 text-[13px] text-slate-300">
              <li>
                <button type="button" onClick={onNavigateEmployerPortal} className="hover:text-white transition-colors cursor-pointer">
                  Post a Job
                </button>
              </li>
              <li>
                <button type="button" onClick={onNavigateEmployerPortal} className="hover:text-white transition-colors cursor-pointer">
                  Bulk Hiring Solutions
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onOpenInfo('talent-search')} className="hover:text-white transition-colors cursor-pointer">
                  Request Manpower
                </button>
              </li>
              <li>
                <button type="button" onClick={onNavigateEmployerPortal} className="hover:text-white transition-colors cursor-pointer">
                  Employer Dashboard
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onOpenInfo('talent-search')} className="hover:text-white transition-colors cursor-pointer">
                  Pharma Resume Bank
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Company & Tools */}
          <div>
            <h3 className="font-display font-semibold text-[14px] text-white mb-4">
              Company &amp; Tools
            </h3>
            <ul className="space-y-2.5 text-[13px] text-slate-300">
              <li>
                <button type="button" onClick={() => onNavigatePage('why-jobsnath')} className="hover:text-white transition-colors cursor-pointer">
                  Why VCS
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigatePage('about')} className="hover:text-white transition-colors cursor-pointer">
                  About Us
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigatePage('contact')} className="hover:text-white transition-colors cursor-pointer">
                  Contact Us
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigateResources('career-finder')} className="hover:text-white transition-colors cursor-pointer">
                  Career Finder Tool
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigateResources('blog')} className="hover:text-white transition-colors cursor-pointer">
                  Career Guide &amp; Articles
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigateResources('overview')} className="hover:text-white transition-colors cursor-pointer">
                  ATS Resume &amp; Interview Tips
                </button>
              </li>
              <li className="pt-2 border-t border-white/10">
                <button type="button" onClick={() => onNavigatePage('privacy-policy')} className="hover:text-white transition-colors cursor-pointer">
                  Privacy Policy
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigatePage('disclaimer')} className="hover:text-white transition-colors cursor-pointer">
                  Disclaimer
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigatePage('terms-conditions')} className="hover:text-white transition-colors cursor-pointer">
                  Terms &amp; Conditions
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal Bar — NO Admin / Job Manager link or internal tools exposed publicly */}
        <div className="mt-10 pt-6 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[12px] text-slate-400">
          <div>
            © {new Date().getFullYear()} {BRAND.name} ({BRAND.brandSubtitle}). All rights reserved.
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <button type="button" onClick={() => onNavigatePage('privacy-policy')} className="hover:text-white cursor-pointer">
              Privacy Policy
            </button>
            <button type="button" onClick={() => onNavigatePage('terms-conditions')} className="hover:text-white cursor-pointer">
              Terms &amp; Conditions
            </button>
            <button type="button" onClick={() => onNavigatePage('disclaimer')} className="hover:text-white cursor-pointer">
              Disclaimer
            </button>
            <button type="button" onClick={() => onNavigatePage('sitemap')} className="hover:text-white cursor-pointer">
              Sitemap
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
