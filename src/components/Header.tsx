import { useEffect, useRef, useState } from 'react';
import { BadgeCheck, ChevronDown, LogOut, Menu, X } from 'lucide-react';
import type { User as FirebaseUser } from 'firebase/auth';
import { BRAND } from '../data/jobs';
import { INDUSTRY_DOMAINS } from '../data/industries';
import { DOMAIN_COLOR_THEMES } from '../data/domainColors';
import type { CandidateAccount } from '../types/candidate';
import type { EmployerAccount } from '../types/portal';

export type ActivePage =
  | 'home'
  | 'jobs'
  | 'auth'
  | 'application'
  | 'seeker-dashboard'
  | 'employer-auth'
  | 'employer-dashboard'
  | 'industry'
  | 'resources'
  | 'fresher-jobs'
  | 'walk-in-jobs'
  | 'wfh-jobs'
  | 'why-jobsnath'
  | 'about'
  | 'contact'
  | 'admin'
  | 'privacy-policy'
  | 'terms-conditions'
  | 'disclaimer'
  | 'sitemap'
  | 'robots'
  | 'resume-builder'
  | 'free-job-alerts'
  | 'job-follow'
  | 'job-suggest';

export type InfoTopic =
  | 'post-job'
  | 'create-profile'
  | 'talent-search'
  | 'industries'
  | 'resources'
  | 'about'
  | 'contact'
  | 'why-jobsnath';

interface HeaderProps {
  activePage: ActivePage;
  savedCount: number;
  currentAccount: CandidateAccount | null;
  currentEmployer: EmployerAccount | null;
  firebaseUser: FirebaseUser | null;
  onGoogleSignIn: () => void;
  onGoogleSignOut: () => void;
  onNavigateHome: () => void;
  onNavigateJobs: (showSavedOnly?: boolean) => void;
  onNavigateIndustry: (slug: string) => void;
  onNavigateAuth: (mode: 'register' | 'login' | 'verify') => void;
  onNavigateApplication: () => void;
  onNavigateSeekerDashboard: () => void;
  onNavigateEmployerPortal: () => void;
  onNavigatePage: (page: ActivePage) => void;
  onLogout: () => void;
  onScrollToSection: (sectionId: string) => void;
  onOpenInfo: (topic: InfoTopic) => void;
}

export function Header({
  activePage,
  savedCount,
  currentAccount,
  currentEmployer,
  firebaseUser,
  onGoogleSignIn,
  onGoogleSignOut,
  onNavigateHome,
  onNavigateJobs,
  onNavigateIndustry,
  onNavigateAuth,
  onNavigateApplication,
  onNavigateSeekerDashboard,
  onNavigateEmployerPortal,
  onNavigatePage,
  onLogout,
  onScrollToSection,
  onOpenInfo,
}: HeaderProps) {
  const [deptOpen, setDeptOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  void onScrollToSection;
  void onOpenInfo;
  void firebaseUser;
  void onGoogleSignIn;
  void onGoogleSignOut;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDeptOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDeptOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleProfileAction = () => {
    setMobileOpen(false);
    if (!currentAccount) {
      onNavigateAuth('register');
    } else if (!currentAccount.mobileVerified || !currentAccount.emailVerified) {
      onNavigateAuth('verify');
    } else {
      onNavigateSeekerDashboard();
    }
  };

  return (
    <div className="sticky top-0 z-40 bg-white/85 backdrop-blur-xl border-b border-slate-200/70 shadow-[0_6px_24px_-14px_rgba(15,42,86,0.14)]">
      <div className="panorama-spectrum-line h-[3px] w-full" aria-hidden="true" />
      {/* Clean, uncluttered main header: Logo | Jobs | Departments | Career Guide | Employers | Login | Create Profile */}
      <header className="max-w-7xl mx-auto px-4 sm:px-6 h-[68px] flex items-center justify-between gap-4 lg:gap-8">
        {/* Single Unified Brand Logo */}
        <button
          type="button"
          onClick={onNavigateHome}
          className="inline-flex items-center gap-3 text-left whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D6FD8] rounded-xl pr-1"
          aria-label="VCS Pharma Jobs Home"
        >
          <span className="h-10 w-10 rounded-xl bg-gradient-to-br from-[#1D6FD8] via-indigo-600 to-purple-600 text-white font-display font-extrabold text-[13px] tracking-wide inline-flex items-center justify-center shrink-0 shadow-md shadow-indigo-200/70">
            {BRAND.shortLogo}
          </span>
          <span className="flex flex-col leading-tight">
            <span className="font-display font-bold text-[17px] sm:text-[18px] tracking-tight text-[#0F2A56]">
              {BRAND.name}
            </span>
            <span className="text-[10.5px] sm:text-[11px] font-medium text-slate-500">
              {BRAND.brandSubtitle}
            </span>
          </span>
        </button>

        {/* Primary Desktop Navigation — Strictly clean & spacious */}
        <nav
          className="hidden lg:flex items-center gap-2 text-[14px] font-medium text-slate-700"
          aria-label="Primary navigation"
        >
          <button
            type="button"
            onClick={() => onNavigateJobs(false)}
            className={`px-3.5 py-2 rounded-xl whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-[#1D6FD8] hover:bg-blue-50/70 ${
              activePage === 'jobs' ? 'text-[#1D6FD8] bg-blue-50/90 font-semibold' : ''
            }`}
          >
            Jobs
          </button>

          {/* Departments Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setDeptOpen((prev) => !prev)}
              aria-expanded={deptOpen}
              className={`inline-flex items-center gap-1 px-3.5 py-2 rounded-xl whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-[#1D6FD8] hover:bg-blue-50/70 ${
                activePage === 'industry' ? 'text-[#1D6FD8] bg-blue-50/90 font-semibold' : ''
              }`}
            >
              <span>Departments</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${deptOpen ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>
            {deptOpen && (
              <div className="absolute left-0 mt-3 w-72 bg-white/95 backdrop-blur-xl border border-slate-200/90 rounded-2xl shadow-2xl shadow-indigo-900/10 py-2 z-50">
                <div className="px-4 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Pharma Departments
                </div>
                {INDUSTRY_DOMAINS.map((dept) => {
                  const theme = DOMAIN_COLOR_THEMES[dept.domain];
                  const Icon = theme.icon;
                  return (
                    <button
                      key={dept.slug}
                      type="button"
                      onClick={() => {
                        setDeptOpen(false);
                        onNavigateIndustry(dept.slug);
                      }}
                      className="w-full text-left px-4 py-2 text-[13px] text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer flex items-center gap-2.5"
                    >
                      <span className={`h-6 w-6 rounded-md inline-flex items-center justify-center shrink-0 ${theme.iconBg}`}>
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <span className="truncate font-medium">{dept.domain}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onNavigatePage('resources')}
            className={`px-3.5 py-2 rounded-xl whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-[#1D6FD8] hover:bg-blue-50/70 ${
              activePage === 'resources' ? 'text-[#1D6FD8] bg-blue-50/90 font-semibold' : ''
            }`}
          >
            Career Guide
          </button>

          <button
            type="button"
            onClick={onNavigateEmployerPortal}
            className={`px-3.5 py-2 rounded-xl whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-[#1D6FD8] hover:bg-blue-50/70 ${
              activePage === 'employer-auth' || activePage === 'employer-dashboard'
                ? 'text-[#1D6FD8] bg-blue-50/90 font-semibold'
                : ''
            }`}
          >
            Employers
          </button>
        </nav>

        {/* Right Auth Actions — Only Login & Create Profile when logged out */}
        <div className="hidden lg:flex items-center gap-3 shrink-0">
          {currentEmployer ? (
            <>
              <button
                type="button"
                onClick={onNavigateEmployerPortal}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-[13px] font-semibold hover:bg-emerald-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <BadgeCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Employer Dashboard</span>
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1 text-[13px] font-medium text-slate-500 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Logout</span>
              </button>
            </>
          ) : currentAccount ? (
            <>
              <button
                type="button"
                onClick={() => {
                  if (!currentAccount.mobileVerified || !currentAccount.emailVerified) {
                    onNavigateAuth('verify');
                  } else {
                    onNavigateSeekerDashboard();
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 text-[#1D6FD8] border border-blue-200 text-[13px] font-semibold hover:bg-blue-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <BadgeCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>My Dashboard</span>
              </button>
              <button
                type="button"
                onClick={onNavigateApplication}
                className="text-[13px] font-medium text-slate-500 hover:text-[#1D6FD8] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Edit Form
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1 text-[13px] font-medium text-slate-500 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onNavigateAuth('login')}
                className="px-4 py-2 rounded-xl border border-slate-200/90 bg-white/80 text-[13px] font-semibold text-slate-700 hover:border-[#1D6FD8] hover:text-[#1D6FD8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => onNavigateAuth('register')}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#1D6FD8] via-indigo-600 to-purple-600 text-white text-[13px] font-semibold hover:brightness-105 transition-all whitespace-nowrap shrink-0 cursor-pointer shadow-md shadow-indigo-200/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D6FD8] focus-visible:ring-offset-2"
              >
                Create Profile
              </button>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-t border-slate-200 px-4 py-4 space-y-1 max-h-[82vh] overflow-y-auto">
          <button
            type="button"
            onClick={() => { setMobileOpen(false); onNavigateHome(); }}
            className="block w-full text-left px-3 py-2.5 rounded-lg text-[14px] font-medium text-slate-700 hover:bg-slate-50"
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => { setMobileOpen(false); onNavigateJobs(false); }}
            className="block w-full text-left px-3 py-2.5 rounded-lg text-[14px] font-semibold text-[#1D6FD8] bg-blue-50"
          >
            Jobs {savedCount > 0 ? `(Saved: ${savedCount})` : ''}
          </button>
          <button
            type="button"
            onClick={() => { setMobileOpen(false); onNavigatePage('resources'); }}
            className="block w-full text-left px-3 py-2.5 rounded-lg text-[14px] font-medium text-slate-700 hover:bg-slate-50"
          >
            Career Guide
          </button>
          <button
            type="button"
            onClick={() => { setMobileOpen(false); onNavigateEmployerPortal(); }}
            className="block w-full text-left px-3 py-2.5 rounded-lg text-[14px] font-medium text-slate-700 hover:bg-slate-50"
          >
            Employers
          </button>

          <div className="pt-2 pb-1 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Departments
          </div>
          <div className="grid grid-cols-1 gap-0.5 pl-1">
            {INDUSTRY_DOMAINS.map((dept) => (
              <button
                key={`mob-${dept.slug}`}
                type="button"
                onClick={() => { setMobileOpen(false); onNavigateIndustry(dept.slug); }}
                className="block w-full text-left px-3 py-2 rounded-lg text-[13px] text-slate-600 hover:bg-slate-50"
              >
                {dept.domain}
              </button>
            ))}
          </div>

          <div className="pt-3 mt-2 border-t border-slate-200 space-y-2">
            {currentEmployer ? (
              <>
                <button
                  type="button"
                  onClick={() => { setMobileOpen(false); onNavigateEmployerPortal(); }}
                  className="block w-full text-left px-3 py-2.5 rounded-lg text-[14px] font-semibold text-emerald-700 bg-emerald-50"
                >
                  Employer Dashboard
                </button>
                <button
                  type="button"
                  onClick={() => { setMobileOpen(false); onLogout(); }}
                  className="block w-full text-left px-3 py-2 rounded-lg text-[14px] text-slate-600 hover:bg-slate-50"
                >
                  Logout
                </button>
              </>
            ) : currentAccount ? (
              <>
                <button
                  type="button"
                  onClick={handleProfileAction}
                  className="block w-full text-left px-3 py-2.5 rounded-lg text-[14px] font-semibold text-[#1D6FD8] bg-blue-50"
                >
                  My Dashboard
                </button>
                <button
                  type="button"
                  onClick={() => { setMobileOpen(false); onLogout(); }}
                  className="block w-full text-left px-3 py-2 rounded-lg text-[14px] text-slate-600 hover:bg-slate-50"
                >
                  Logout
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => { setMobileOpen(false); onNavigateAuth('login'); }}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-[14px] font-semibold text-slate-700"
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => { setMobileOpen(false); onNavigateAuth('register'); }}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#1D6FD8] via-indigo-600 to-purple-600 text-white text-[14px] font-semibold"
                >
                  Create Profile
                </button>
              </div>
            )}
          </div>

          {/* Quiet address note in mobile drawer footer — no internal tools */}
          <div className="pt-3 mt-2 border-t border-slate-100 px-3 text-[12px] text-slate-500">
            {BRAND.address}
          </div>
        </div>
      )}
    </div>
  );
}
