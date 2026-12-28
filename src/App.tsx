import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Mail, MessageCircle, Phone, X } from 'lucide-react';
import type { User as FirebaseUser } from 'firebase/auth';
import {
  deleteCandidateSubmissionInCloud,
  deleteEmployerRequirementInCloud,
  deleteJobFromCloud,
  isAuthorizedAdminUser,
  reviewCandidateSubmissionInCloud,
  reviewEmployerRequirementInCloud,
  saveJobToCloud,
  signInAdminWithGoogleCloud,
  signInWithGoogleCloud,
  signOutGoogleCloud,
  subscribeAdminCandidateSubmissions,
  subscribeAdminEmployerRequirements,
  subscribeCloudJobs,
  subscribeFirebaseAuth,
  submitCandidateToCloud,
  submitEmployerRequirementToCloud,
  syncApplicationToCloud,
  syncPaymentRequestToCloud,
  syncSavedJobToCloud,
  testConnection,
  updateJobStatusInCloud,
  updatePaymentStatusInCloud,
  type CloudCandidateSubmission,
  type CloudEmployerRequirement,
  type CloudJobRecord,
  type ReviewStatus,
} from './firebase';
import { Header, type ActivePage, type InfoTopic } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { FindJobsPage, type JobFilters } from './components/FindJobsPage';
import { AuthPage, type AuthMode } from './components/AuthPage';
import { ApplicationFormPage } from './components/ApplicationFormPage';
import { JobSeekerDashboard } from './components/JobSeekerDashboard';
import { EmployerAuthPage } from './components/EmployerAuthPage';
import { EmployerDashboard } from './components/EmployerDashboard';
import { JobDetailDrawer } from './components/JobDetailDrawer';
import { InfoModal } from './components/InfoModal';
import { QuickApplyModal, type GuestApplicationPayload } from './components/QuickApplyModal';
import { FloatingContact } from './components/FloatingContact';
import { MobileBottomNav } from './components/MobileBottomNav';
import {
  DisclaimerPage,
  PrivacyPolicyPage,
  RobotsViewPage,
  SitemapViewPage,
  TermsConditionsPage,
} from './components/LegalPages';
import { IndustryPage } from './components/IndustryPage';
import { ResourcesPage } from './components/ResourcesPage';
import {
  AboutPortalPage,
  ContactPortalPage,
  JobSubsetPage,
  WhyJobsNathPage,
} from './components/StaticPortalPages';
import {
  CandidateToolsPage,
  type CandidateToolTab,
  type JobFollowPrefs,
} from './components/CandidateToolsPage';
import {
  AdminPanel,
  type AdminBannerConfig,
  type AdminJobRecord,
  type ManagedJobStatus,
  type PortalContactSettings,
} from './components/AdminPanel';
import {
  BLOG_ARTICLES_SEED,
  INDUSTRY_DOMAINS,
  type BlogArticle,
} from './data/industries';
import {
  BRAND,
  PHARMA_JOBS,
  buildMailtoApplyUrl,
  buildWhatsAppApplyUrl,
  formatSalaryDisplay,
  type DomainName,
  type PharmaJob,
} from './data/jobs';
import {
  OG_IMAGE_URL,
  PHARMA_SEO_FAQS,
  SITE_BRAND_NAME,
  SITE_URL,
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildJobSocialDescription,
  buildSingleJobPostingSchema,
  getCityHubByName,
  getCityHubBySlug,
  getJobBySlug,
  getJobCanonicalPath,
  initGoogleAnalytics,
  notifyIndexNow,
  trackGaPageView,
  type BreadcrumbItem,
} from './data/seo';
import {
  createDemoPreFilledFormData,
  generateApplicationId,
  hashPasswordLocal,
  type CandidateAccount,
} from './types/candidate';
import {
  ALERTS_SEED,
  APPLICATIONS_SEED,
  EMPLOYER_JOBS_SEED,
  INTERVIEWS_SEED,
  MESSAGES_SEED,
  PAYMENTS_SEED,
  RESUME_BANK_SEED,
  TALENT_POOLS_SEED,
  type ApplicationStatus,
  type EmployerAccount,
  type EmployerApplication,
  type EmployerPayment,
  type EmployerPaymentStatus,
  type EmployerPlan,
  type PortalInterview,
  type PortalJobAlert,
  type PortalMessage,
  type ResumeBankCandidate,
} from './types/portal';

const SAVED_STORAGE_KEY = 'vcs_saved_pharma_jobs_v1';
const ACCOUNTS_STORAGE_KEY = 'vcs_candidate_accounts_v1';
const ACTIVE_ACCOUNT_KEY = 'vcs_active_candidate_id_v1';
const EMPLOYERS_STORAGE_KEY = 'vcs_employer_accounts_v1';
const ACTIVE_EMPLOYER_KEY = 'vcs_active_employer_id_v1';
const APPLICATIONS_KEY = 'vcs_portal_applications_v1';
const RESUME_BANK_KEY = 'vcs_resume_bank_v1';
const INTERVIEWS_KEY = 'vcs_portal_interviews_v1';
const MESSAGES_KEY = 'vcs_portal_messages_v1';
const ALERTS_KEY = 'vcs_job_alerts_v1';
const BLOG_KEY = 'vcs_blog_articles_v1';
const BANNER_KEY = 'vcs_banner_config_v1';
const CONTACT_SETTINGS_KEY = 'vcs_portal_contact_settings_v1';
const ADMIN_JOBS_KEY = 'vcs_admin_managed_jobs_v1';
const ADMIN_DELETED_JOBS_KEY = 'vcs_admin_deleted_jobs_v1';
const CANDIDATE_SUBMISSIONS_KEY = 'vcs_candidate_submissions_v1';
const EMPLOYER_REQUIREMENTS_KEY = 'vcs_employer_requirements_v1';
const BLOCKED_CANDIDATES_KEY = 'vcs_blocked_candidates_v1';
const BLOCKED_EMPLOYERS_KEY = 'vcs_blocked_employers_v1';
const FOLLOW_PREFS_KEY = 'vcs_job_follow_prefs_v1';
const PAYMENTS_KEY = 'vcs_employer_payments_v1';

const DEFAULT_FILTERS: JobFilters = {
  query: '',
  domain: 'All Domains',
  designation: 'All Designations',
  location: 'All Locations',
  experience: 'All Experience',
  salary: 'All Salaries',
  jobType: 'All Job Types',
  education: 'All Education',
  freshersOnly: false,
  walkInOnly: false,
  wfhOnly: false,
  savedOnly: false,
  sortBy: 'latest',
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted browsing contexts.
  }
}

function createDemoSeedCandidate(): CandidateAccount {
  const demoForm = createDemoPreFilledFormData();
  return {
    id: 'demo_verified_candidate',
    role: 'Job Seeker',
    fullName: demoForm.personal.fullName,
    mobile: demoForm.personal.mobile,
    email: demoForm.personal.email,
    passwordHash: hashPasswordLocal('Demo@123'),
    mobileVerified: true,
    emailVerified: true,
    isVerifiedCandidate: true,
    formStatus: 'verified',
    applicationId: 'VCS-2026-100999',
    submittedAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    formData: demoForm,
    appliedJobs: [],
  };
}

function createDemoSeedEmployer(): EmployerAccount {
  return {
    id: 'demo_verified_employer',
    role: 'Employer',
    contactName: 'Rajesh Mehta',
    mobile: '9829000111',
    email: 'hr.demo@example-pharma.com',
    passwordHash: hashPasswordLocal('Demo@123'),
    mobileVerified: true,
    emailVerified: true,
    isVerifiedEmployer: true,
    profileStatus: 'verified',
    companyProfile: {
      companyType: 'Leading MNC Pharma Company',
      website: 'http://www.vardhmanconsultancy.com',
      location: 'Hyderabad & Ahmedabad, India',
      companySize: '1,000 - 5,000 Employees',
      about: 'USFDA, EU-GMP, and WHO-GMP compliant pharmaceutical enterprise hiring verified talent across QA, QC, Production, Regulatory, Pharmacovigilance, and R&D.',
      industry: 'Pharmaceuticals Only',
    },
    createdAt: new Date().toISOString(),
    postedJobs: EMPLOYER_JOBS_SEED,
    savedCandidateIds: ['rb-01', 'rb-04'],
    talentPools: TALENT_POOLS_SEED,
  };
}

interface ApplyToastState {
  job: PharmaJob;
  message: string;
}

function resolveRouteFromPath(pathname: string): {
  page: ActivePage;
  industrySlug?: string;
  jobSlug?: string;
  cityName?: string;
} {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean.startsWith('/jobs/')) {
    const jobSlug = clean.replace('/jobs/', '');
    return { page: 'jobs', jobSlug };
  }
  if (clean.startsWith('/pharma-jobs-in-')) {
    const citySlug = clean.replace('/pharma-jobs-in-', '');
    const hub = getCityHubBySlug(citySlug);
    if (hub) {
      return { page: 'jobs', cityName: hub.name };
    }
  }
  if (clean.startsWith('/industries/')) {
    const slug = clean.replace('/industries/', '');
    if (INDUSTRY_DOMAINS.some((d) => d.slug === slug)) {
      return { page: 'industry', industrySlug: slug };
    }
    return { page: 'industry', industrySlug: INDUSTRY_DOMAINS[0].slug };
  }
  if (clean === '/resources') return { page: 'resources' };
  if (clean === '/find-jobs/fresher-jobs') return { page: 'fresher-jobs' };
  if (clean === '/find-jobs/walk-in-jobs') return { page: 'walk-in-jobs' };
  if (clean === '/find-jobs/work-from-home-jobs') return { page: 'wfh-jobs' };
  if (clean === '/why-vcs' || clean === '/why-pharmaceutical-jobsnath') return { page: 'why-jobsnath' };
  if (clean === '/about') return { page: 'about' };
  if (clean === '/contact') return { page: 'contact' };
  if (clean === '/admin') return { page: 'admin' };
  if (clean === '/find-jobs') return { page: 'jobs' };
  if (clean === '/privacy-policy') return { page: 'privacy-policy' };
  if (clean === '/terms-conditions') return { page: 'terms-conditions' };
  if (clean === '/disclaimer') return { page: 'disclaimer' };
  if (clean === '/resume-builder') return { page: 'resume-builder' };
  if (clean === '/free-job-alerts') return { page: 'free-job-alerts' };
  if (clean === '/job-follow') return { page: 'job-follow' };
  if (clean === '/job-suggest') return { page: 'job-suggest' };
  if (clean === '/sitemap.xml' || clean === '/sitemap') return { page: 'sitemap' };
  if (clean === '/robots.txt' || clean === '/robots') return { page: 'robots' };
  if (clean.includes('/dashboard/job-seeker')) return { page: 'seeker-dashboard' };
  if (clean.includes('/dashboard/employer')) return { page: 'employer-auth' };
  return { page: 'home' };
}

function resolveRouteFromLocation(): {
  page: ActivePage;
  industrySlug?: string;
  jobSlug?: string;
  cityName?: string;
} {
  const hash = window.location.hash.replace(/^#/, '').replace(/\/+$/, '');
  if (hash === '/admin' || hash === 'admin') return { page: 'admin' };
  return resolveRouteFromPath(window.location.pathname);
}

export default function App() {
  const initialRoute = resolveRouteFromLocation();
  const [activePage, setActivePage] = useState<ActivePage>(initialRoute.page);
  const [activeIndustrySlug, setActiveIndustrySlug] = useState<string>(
    initialRoute.industrySlug ?? INDUSTRY_DOMAINS[0].slug
  );
  const [resourceTab, setResourceTab] = useState<
    'overview' | 'career-finder' | 'blog' | 'interview-prep' | 'resume-services'
  >('overview');
  const [authMode, setAuthMode] = useState<AuthMode>('register');
  const [filters, setFilters] = useState<JobFilters>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const locParam = params.get('location');
      const domParam = params.get('domain');
      const qParam = params.get('q');
      return {
        ...DEFAULT_FILTERS,
        ...(initialRoute.cityName ? { location: initialRoute.cityName } : {}),
        ...(locParam ? { location: locParam } : {}),
        ...(domParam ? { domain: domParam } : {}),
        ...(qParam ? { query: qParam } : {}),
      };
    } catch {
      return {
        ...DEFAULT_FILTERS,
        ...(initialRoute.cityName ? { location: initialRoute.cityName } : {}),
      };
    }
  });
  const [savedIds, setSavedIds] = useState<Set<string>>(() => new Set(readJson<string[]>(SAVED_STORAGE_KEY, [])));
  const [accounts, setAccounts] = useState<CandidateAccount[]>(() => {
    const list = readJson<CandidateAccount[]>(ACCOUNTS_STORAGE_KEY, []);
    return list.length > 0 ? list : [createDemoSeedCandidate()];
  });
  const [activeAccountId, setActiveAccountId] = useState<string | null>(() => {
    try {
      return window.localStorage.getItem(ACTIVE_ACCOUNT_KEY);
    } catch {
      return null;
    }
  });
  const [employers, setEmployers] = useState<EmployerAccount[]>(() => {
    const list = readJson<EmployerAccount[]>(EMPLOYERS_STORAGE_KEY, []);
    return list.length > 0 ? list : [createDemoSeedEmployer()];
  });
  const [activeEmployerId, setActiveEmployerId] = useState<string | null>(() => {
    try {
      return window.localStorage.getItem(ACTIVE_EMPLOYER_KEY);
    } catch {
      return null;
    }
  });
  const [applications, setApplications] = useState<EmployerApplication[]>(() =>
    readJson<EmployerApplication[]>(APPLICATIONS_KEY, APPLICATIONS_SEED)
  );
  const [resumeBank, setResumeBank] = useState<ResumeBankCandidate[]>(() =>
    readJson<ResumeBankCandidate[]>(RESUME_BANK_KEY, RESUME_BANK_SEED)
  );
  const [interviews, setInterviews] = useState<PortalInterview[]>(() =>
    readJson<PortalInterview[]>(INTERVIEWS_KEY, INTERVIEWS_SEED)
  );
  const [messages, setMessages] = useState<PortalMessage[]>(() =>
    readJson<PortalMessage[]>(MESSAGES_KEY, MESSAGES_SEED)
  );
  const [alerts, setAlerts] = useState<PortalJobAlert[]>(() =>
    readJson<PortalJobAlert[]>(ALERTS_KEY, ALERTS_SEED)
  );
  const [followPrefs, setFollowPrefs] = useState<JobFollowPrefs>(() =>
    readJson<JobFollowPrefs>(FOLLOW_PREFS_KEY, {
      domains: ['Quality Assurance'],
      locations: ['Jaipur'],
      companyTypes: [],
    })
  );
  const [articles, setArticles] = useState<BlogArticle[]>(() =>
    readJson<BlogArticle[]>(BLOG_KEY, BLOG_ARTICLES_SEED)
  );
  const [bannerConfig, setBannerConfig] = useState<AdminBannerConfig>(() =>
    readJson<AdminBannerConfig>(BANNER_KEY, {
      enabled: false,
      text: 'Verified Corporate Pharma Openings — Apply Free via Vardhman Consultancy Services Resume Bank.',
    })
  );
  const [contactSettings, setContactSettings] = useState<PortalContactSettings>(() =>
    readJson<PortalContactSettings>(CONTACT_SETTINGS_KEY, {
      brandName: BRAND.name,
      websitePrimary: BRAND.websitePrimary,
      email: BRAND.email,
      phone: BRAND.phone,
      address: BRAND.address,
    })
  );
  const [adminJobs, setAdminJobs] = useState<AdminJobRecord[]>(() =>
    readJson<AdminJobRecord[]>(
      ADMIN_JOBS_KEY,
      PHARMA_JOBS.map((j) => ({ ...j, status: 'Active' as ManagedJobStatus, verified: true, vacancies: '1', adminNote: '' }))
    )
  );
  const [deletedJobIds, setDeletedJobIds] = useState<string[]>(() =>
    readJson<string[]>(ADMIN_DELETED_JOBS_KEY, [])
  );
  const [localCandidateSubmissions, setLocalCandidateSubmissions] = useState<CloudCandidateSubmission[]>(() =>
    readJson<CloudCandidateSubmission[]>(CANDIDATE_SUBMISSIONS_KEY, [])
  );
  const [localEmployerRequirements, setLocalEmployerRequirements] = useState<CloudEmployerRequirement[]>(() =>
    readJson<CloudEmployerRequirement[]>(EMPLOYER_REQUIREMENTS_KEY, [])
  );
  const [cloudCandidateSubmissions, setCloudCandidateSubmissions] = useState<CloudCandidateSubmission[]>([]);
  const [cloudEmployerRequirements, setCloudEmployerRequirements] = useState<CloudEmployerRequirement[]>([]);
  const [cloudJobs, setCloudJobs] = useState<CloudJobRecord[]>([]);
  const [adminCloudConnected, setAdminCloudConnected] = useState(false);
  const [adminAuthError, setAdminAuthError] = useState<string | null>(null);
  const [blockedCandidateIds, setBlockedCandidateIds] = useState<string[]>(() =>
    readJson<string[]>(BLOCKED_CANDIDATES_KEY, [])
  );
  const [blockedEmployerIds, setBlockedEmployerIds] = useState<string[]>(() =>
    readJson<string[]>(BLOCKED_EMPLOYERS_KEY, [])
  );
  const [payments, setPayments] = useState<EmployerPayment[]>(() =>
    readJson<EmployerPayment[]>(PAYMENTS_KEY, PAYMENTS_SEED)
  );
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [firebaseAuthReady, setFirebaseAuthReady] = useState(false);
  const [cloudNotice, setCloudNotice] = useState<string | null>(null);
  const isAuthorizedAdmin = isAuthorizedAdminUser(firebaseUser);

  const [selectedJob, setSelectedJob] = useState<PharmaJob | null>(null);
  const [quickApplyJob, setQuickApplyJob] = useState<PharmaJob | null>(null);
  const [pendingJob, setPendingJob] = useState<PharmaJob | null>(null);
  const [redirectNotice, setRedirectNotice] = useState<string | null>(null);
  const [infoTopic, setInfoTopic] = useState<InfoTopic | null>(null);
  const [applyToast, setApplyToast] = useState<ApplyToastState | null>(null);

  const currentAccount = useMemo(
    () => accounts.find((acc) => acc.id === activeAccountId) ?? null,
    [accounts, activeAccountId]
  );

  const currentEmployer = useMemo(
    () => employers.find((emp) => emp.id === activeEmployerId) ?? null,
    [employers, activeEmployerId]
  );

  const appliedIds = useMemo(
    () =>
      new Set(
        applications
          .filter((a) => a.candidateId === currentAccount?.id && a.status !== 'Withdrawn')
          .map((a) => a.jobId)
      ),
    [applications, currentAccount]
  );

  useEffect(() => { writeJson(SAVED_STORAGE_KEY, Array.from(savedIds)); }, [savedIds]);
  useEffect(() => { writeJson(ACCOUNTS_STORAGE_KEY, accounts); }, [accounts]);
  useEffect(() => { writeJson(EMPLOYERS_STORAGE_KEY, employers); }, [employers]);
  useEffect(() => { writeJson(APPLICATIONS_KEY, applications); }, [applications]);
  useEffect(() => { writeJson(RESUME_BANK_KEY, resumeBank); }, [resumeBank]);
  useEffect(() => { writeJson(INTERVIEWS_KEY, interviews); }, [interviews]);
  useEffect(() => { writeJson(MESSAGES_KEY, messages); }, [messages]);
  useEffect(() => { writeJson(ALERTS_KEY, alerts); }, [alerts]);
  useEffect(() => { writeJson(FOLLOW_PREFS_KEY, followPrefs); }, [followPrefs]);
  useEffect(() => { writeJson(BLOG_KEY, articles); }, [articles]);
  useEffect(() => { writeJson(BANNER_KEY, bannerConfig); }, [bannerConfig]);
  useEffect(() => { writeJson(CONTACT_SETTINGS_KEY, contactSettings); }, [contactSettings]);
  useEffect(() => { writeJson(ADMIN_JOBS_KEY, adminJobs); }, [adminJobs]);
  useEffect(() => { writeJson(ADMIN_DELETED_JOBS_KEY, deletedJobIds); }, [deletedJobIds]);
  useEffect(() => { writeJson(CANDIDATE_SUBMISSIONS_KEY, localCandidateSubmissions); }, [localCandidateSubmissions]);
  useEffect(() => { writeJson(EMPLOYER_REQUIREMENTS_KEY, localEmployerRequirements); }, [localEmployerRequirements]);
  useEffect(() => { writeJson(BLOCKED_CANDIDATES_KEY, blockedCandidateIds); }, [blockedCandidateIds]);
  useEffect(() => { writeJson(BLOCKED_EMPLOYERS_KEY, blockedEmployerIds); }, [blockedEmployerIds]);
  useEffect(() => { writeJson(PAYMENTS_KEY, payments); }, [payments]);

  useEffect(() => {
    void testConnection();
    const unsub = subscribeFirebaseAuth((user) => {
      setFirebaseUser(user);
      setFirebaseAuthReady(true);
    });
    return () => unsub();
  }, []);

  // Subscribe to cloud review queues & jobs when authorized admin opens /admin
  useEffect(() => {
    if (!isAuthorizedAdmin || activePage !== 'admin') {
      setAdminCloudConnected(false);
      return;
    }
    let active = true;
    const unsubCands = subscribeAdminCandidateSubmissions(
      (rows) => {
        if (!active) return;
        setCloudCandidateSubmissions(rows);
        setAdminCloudConnected(true);
      },
      () => {
        if (active) setAdminCloudConnected(false);
      }
    );
    const unsubEmps = subscribeAdminEmployerRequirements(
      (rows) => {
        if (!active) return;
        setCloudEmployerRequirements(rows);
        setAdminCloudConnected(true);
      },
      () => {
        if (active) setAdminCloudConnected(false);
      }
    );
    const unsubJobs = subscribeCloudJobs(
      (rows) => {
        if (!active) return;
        setCloudJobs(rows);
        setAdminCloudConnected(true);
      },
      () => {
        if (active) setAdminCloudConnected(false);
      }
    );
    return () => {
      active = false;
      unsubCands();
      unsubEmps();
      unsubJobs();
    };
  }, [isAuthorizedAdmin, activePage]);

  const flashCloudNotice = (msg: string) => {
    setCloudNotice(msg);
    window.setTimeout(() => setCloudNotice(null), 3500);
  };

  const handleGoogleSignIn = () => {
    signInWithGoogleCloud()
      .then((user) => {
        flashCloudNotice(`Google Cloud Sync active (${user.email || user.displayName || 'Connected'}).`);
      })
      .catch((err) => {
        const message = err instanceof Error ? err.message : 'Unable to connect to Google Cloud.';
        if (!message.includes('popup-closed-by-user')) {
          flashCloudNotice('Cloud Sync sign-in cancelled or blocked by browser popup settings.');
        }
      });
  };

  const handleGoogleSignOut = () => {
    signOutGoogleCloud()
      .then(() => flashCloudNotice('Disconnected from Google Cloud Sync.'))
      .catch(() => flashCloudNotice('Could not disconnect Google Cloud Sync.'));
  };

  useEffect(() => {
    try {
      if (activeAccountId) window.localStorage.setItem(ACTIVE_ACCOUNT_KEY, activeAccountId);
      else window.localStorage.removeItem(ACTIVE_ACCOUNT_KEY);
    } catch { /* ignore */ }
  }, [activeAccountId]);

  useEffect(() => {
    try {
      if (activeEmployerId) window.localStorage.setItem(ACTIVE_EMPLOYER_KEY, activeEmployerId);
      else window.localStorage.removeItem(ACTIVE_EMPLOYER_KEY);
    } catch { /* ignore */ }
  }, [activeEmployerId]);

  // Keep clean URLs synced safely without breaking relative assets
  const pushRoute = (page: ActivePage, industrySlugOverride?: string) => {
    setActivePage(page);
    const slugToUse = industrySlugOverride ?? activeIndustrySlug;
    if (industrySlugOverride) setActiveIndustrySlug(industrySlugOverride);
    try {
      const targetPath =
        page === 'seeker-dashboard'
          ? '/dashboard/job-seeker'
          : page === 'employer-dashboard'
          ? '/dashboard/employer'
          : page === 'industry'
          ? `/industries/${slugToUse}`
          : page === 'resources'
          ? '/resources'
          : page === 'fresher-jobs'
          ? '/find-jobs/fresher-jobs'
          : page === 'walk-in-jobs'
          ? '/find-jobs/walk-in-jobs'
          : page === 'wfh-jobs'
          ? '/find-jobs/work-from-home-jobs'
          : page === 'why-jobsnath'
          ? '/why-vcs'
          : page === 'about'
          ? '/about'
          : page === 'contact'
          ? '/contact'
          : page === 'admin'
          ? '/admin'
          : page === 'jobs'
          ? '/find-jobs'
          : page === 'privacy-policy'
          ? '/privacy-policy'
          : page === 'terms-conditions'
          ? '/terms-conditions'
          : page === 'disclaimer'
          ? '/disclaimer'
          : page === 'resume-builder'
          ? '/resume-builder'
          : page === 'free-job-alerts'
          ? '/free-job-alerts'
          : page === 'job-follow'
          ? '/job-follow'
          : page === 'job-suggest'
          ? '/job-suggest'
          : page === 'sitemap'
          ? '/sitemap.xml'
          : page === 'robots'
          ? '/robots.txt'
          : '/';
      if (window.location.pathname !== targetPath) {
        window.history.pushState({ page, slug: slugToUse }, '', targetPath);
      }
      const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      if (canonical) {
        canonical.href = `${BRAND.websitePrimary}${targetPath}`;
      }
    } catch { /* ignore */ }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // JobPosting Schema.org structured data & dynamic per-page SEO meta are injected below after livePublicJobs is computed.

  useEffect(() => {
    const onPop = () => {
      const resolved = resolveRouteFromLocation();
      if (resolved.industrySlug) setActiveIndustrySlug(resolved.industrySlug);
      if (resolved.page === 'seeker-dashboard' && !currentAccount) setActivePage('home');
      else if (resolved.page === 'employer-auth' && currentEmployer) setActivePage('employer-dashboard');
      else setActivePage(resolved.page);
    };
    window.addEventListener('popstate', onPop);
    window.addEventListener('hashchange', onPop);
    return () => {
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('hashchange', onPop);
    };
  }, [currentAccount, currentEmployer]);

  const handleToggleSave = (jobId: string) => {
    const job = PHARMA_JOBS.find((j) => j.id === jobId);
    let saving = false;
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (next.has(jobId)) {
        next.delete(jobId);
        saving = false;
      } else {
        next.add(jobId);
        saving = true;
      }
      return next;
    });
    if (firebaseUser && job) {
      syncSavedJobToCloud(firebaseUser, job.id, job.title, job.domain, saving).catch(() => {
        // Non-blocking cloud sync fallback keeps local state responsive
      });
    }
  };

  const syncCandidateToResumeBank = (account: CandidateAccount) => {
    const entry: ResumeBankCandidate = {
      id: account.id,
      fullName: account.fullName,
      email: account.email,
      mobile: account.mobile,
      qualification: account.formData.education.highestQualification || 'B.Pharm',
      specialization: account.formData.education.specialization || 'Pharmacy',
      experience: `${account.formData.professional.experienceYears} Years ${account.formData.professional.experienceMonths} Months`,
      experienceYears: Number(account.formData.professional.experienceYears) || 0,
      domain: (account.formData.preference.applyingForDomain || account.formData.professional.currentDomain || 'Quality Assurance') as DomainName,
      designation: account.formData.professional.currentTitle || account.formData.preference.applyingForTitle || 'Pharma Candidate',
      location: account.formData.personal.currentLocation || account.formData.personal.city || 'Jaipur, Rajasthan',
      preferredLocations: account.formData.personal.preferredLocations,
      skills: account.formData.professional.skills,
      salaryExpectation: account.formData.professional.expectedCtc || 'As per industry',
      availability: account.formData.professional.noticePeriod || 'Immediate Joiner',
      resumeFileName: account.formData.documents.resume?.name || `${account.fullName.replace(/\s+/g, '_')}_Resume.pdf`,
      resumeScore: account.formData.documents.resume ? 90 : 50,
      verifiedCandidate: account.isVerifiedCandidate,
      mobileVerified: account.mobileVerified,
      emailVerified: account.emailVerified,
      resumeVerified: Boolean(account.formData.documents.resume),
      profileSummary: account.formData.declaration.coverNote || 'Verified pharmaceutical candidate registered through VCS portal.',
      formData: account.formData,
    };
    setResumeBank((prev) => {
      const exists = prev.some((c) => c.id === entry.id);
      return exists ? prev.map((c) => (c.id === entry.id ? entry : c)) : [entry, ...prev];
    });
  };

  const handleUpdateAccount = (updated: CandidateAccount) => {
    setAccounts((prev) => prev.map((acc) => (acc.id === updated.id ? updated : acc)));
    if (updated.formStatus === 'submitted' || updated.formStatus === 'verified') {
      syncCandidateToResumeBank(updated);
    }
  };

  const handleCreateAccount = (newAccount: CandidateAccount) => {
    setActiveEmployerId(null);
    setAccounts((prev) => [...prev, newAccount]);
    setActiveAccountId(newAccount.id);
  };

  const handleUpdateEmployer = (updated: EmployerAccount) => {
    setEmployers((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
  };

  const handleCreateEmployer = (emp: EmployerAccount) => {
    setActiveAccountId(null);
    setEmployers((prev) => [...prev, emp]);
    setActiveEmployerId(emp.id);
  };

  const performOneClickApply = (account: CandidateAccount, job: PharmaJob) => {
    syncCandidateToResumeBank(account);
    const already = applications.some(
      (a) => a.candidateId === account.id && a.jobId === job.id && a.status !== 'Withdrawn'
    );
    if (!already) {
      const newApp: EmployerApplication = {
        id: `app_${Date.now()}`,
        jobId: job.id,
        jobCode: job.code,
        jobTitle: job.title,
        domain: job.domain,
        location: job.location,
        salary: job.salary,
        companyType: job.companyType,
        candidateId: account.id,
        candidateName: account.fullName,
        candidateEmail: account.email,
        candidateMobile: account.mobile,
        qualification: account.formData.education.highestQualification || 'B.Pharm',
        experience: `${account.formData.professional.experienceYears} Years ${account.formData.professional.experienceMonths} Months`,
        experienceYears: Number(account.formData.professional.experienceYears) || 0,
        resumeFileName: account.formData.documents.resume?.name || `${account.fullName.replace(/\s+/g, '_')}_Resume.pdf`,
        resumeScore: 92,
        skills: account.formData.professional.skills,
        status: 'Applied',
        appliedAt: new Date().toISOString().slice(0, 10),
        verifiedCandidate: account.isVerifiedCandidate,
        formData: account.formData,
      };
      setApplications((prev) => [newApp, ...prev]);
      const cloudCandEntry: CloudCandidateSubmission = {
        id: newApp.id,
        fullName: account.fullName,
        email: account.email,
        mobile: account.mobile,
        city: account.formData.personal.currentLocation || account.formData.personal.city || job.location,
        qualification: newApp.qualification,
        domain: job.domain,
        experience: newApp.experience,
        currentCtc: account.formData.professional.currentCtc || 'As per industry',
        noticePeriod: account.formData.professional.noticePeriod || 'Immediate',
        jobCode: job.code,
        jobTitle: job.title,
        resumeFileName: newApp.resumeFileName,
        coverNote: account.formData.declaration.coverNote || '',
        reviewStatus: 'Pending',
        adminComment: '',
        createdAtLabel: 'Just now',
      };
      setLocalCandidateSubmissions((prev) => [cloudCandEntry, ...prev]);
      submitCandidateToCloud(cloudCandEntry, firebaseUser).catch(() => {
        // Non-blocking cloud fallback
      });
      if (firebaseUser) {
        syncApplicationToCloud(firebaseUser, {
          id: newApp.id,
          jobId: job.id,
          jobCode: job.code,
          jobTitle: job.title,
          domain: job.domain,
          location: job.location,
          salary: job.salary,
          candidateName: account.fullName,
        }).catch(() => {
          // Non-blocking cloud sync fallback
        });
      }

      const updated: CandidateAccount = {
        ...account,
        applicationId: account.applicationId || generateApplicationId(),
        appliedJobs: [
          ...account.appliedJobs,
          {
            jobId: job.id,
            jobCode: job.code,
            jobTitle: job.title,
            domain: job.domain,
            location: job.location,
            appliedAt: new Date().toISOString(),
          },
        ],
      };
      handleUpdateAccount(updated);
    }
    setSelectedJob(null);
    setApplyToast({
      job,
      message: already
        ? 'You have already applied to this Verified Job.'
        : `Applied via Portal! CV saved in VCS Resume Bank for ${job.title}.`,
    });
  };

  const handleGuestQuickApply = (job: PharmaJob, payload: GuestApplicationPayload) => {
    const guestId = `guest_${Date.now()}`;
    const expNum = Number(payload.experienceYears.match(/\d+/)?.[0] ?? 0);
    const newApp: EmployerApplication = {
      id: `app_${Date.now()}`,
      jobId: job.id,
      jobCode: job.code,
      jobTitle: job.title,
      domain: job.domain,
      location: job.location,
      salary: job.salary,
      companyType: job.companyType,
      candidateId: guestId,
      candidateName: payload.fullName,
      candidateEmail: payload.email,
      candidateMobile: payload.mobile,
      qualification: payload.qualification,
      experience: payload.experienceYears,
      experienceYears: expNum,
      resumeFileName: payload.resumeFileName,
      resumeScore: 86,
      skills: job.skills.slice(0, 4),
      status: 'Applied',
      appliedAt: new Date().toISOString().slice(0, 10),
      verifiedCandidate: false,
    };
    setApplications((prev) => [newApp, ...prev]);

    const resumeEntry: ResumeBankCandidate = {
      id: guestId,
      fullName: payload.fullName,
      email: payload.email,
      mobile: payload.mobile,
      qualification: payload.qualification,
      specialization: job.domain,
      experience: payload.experienceYears,
      experienceYears: expNum,
      domain: job.domain,
      designation: job.title,
      location: payload.city,
      preferredLocations: [job.location, payload.city],
      skills: job.skills.slice(0, 4),
      salaryExpectation: payload.currentCtc,
      availability: payload.noticePeriod,
      resumeFileName: payload.resumeFileName,
      resumeScore: 86,
      verifiedCandidate: false,
      mobileVerified: false,
      emailVerified: false,
      resumeVerified: Boolean(payload.resumeFileName),
      profileSummary: payload.coverNote || `Quick-applied to ${job.title} without login.`,
    };
    setResumeBank((prev) => [resumeEntry, ...prev]);

    const cloudQuickEntry: CloudCandidateSubmission = {
      id: newApp.id,
      fullName: payload.fullName,
      email: payload.email,
      mobile: payload.mobile,
      city: payload.city,
      qualification: payload.qualification,
      domain: job.domain,
      experience: payload.experienceYears,
      currentCtc: payload.currentCtc,
      noticePeriod: payload.noticePeriod,
      jobCode: job.code,
      jobTitle: job.title,
      resumeFileName: payload.resumeFileName,
      coverNote: payload.coverNote,
      reviewStatus: 'Pending',
      adminComment: '',
      createdAtLabel: 'Just now',
    };
    setLocalCandidateSubmissions((prev) => [cloudQuickEntry, ...prev]);
    submitCandidateToCloud(cloudQuickEntry, firebaseUser).catch(() => {
      // Non-blocking fallback
    });

    if (firebaseUser) {
      syncApplicationToCloud(firebaseUser, {
        id: newApp.id,
        jobId: job.id,
        jobCode: job.code,
        jobTitle: job.title,
        domain: job.domain,
        location: job.location,
        salary: job.salary,
        candidateName: payload.fullName,
      }).catch(() => {
        // Non-blocking fallback
      });
    }

    setQuickApplyJob(null);
    setSelectedJob(null);
    setApplyToast({
      job,
      message: `Application submitted for ${job.title}! Your CV (${payload.resumeFileName}) is saved in VCS Resume Bank.`,
    });
  };

  const handleApplyJob = (job: PharmaJob) => {
    if (
      currentAccount &&
      currentAccount.mobileVerified &&
      currentAccount.emailVerified &&
      currentAccount.isVerifiedCandidate
    ) {
      performOneClickApply(currentAccount, job);
      return;
    }
    // No login needed to apply — open instant Quick Apply modal with PDF resume upload & WhatsApp Apply
    setSelectedJob(null);
    setQuickApplyJob(job);
  };

  const handleLogout = () => {
    setActiveAccountId(null);
    setActiveEmployerId(null);
    setPendingJob(null);
    setRedirectNotice(null);
    setApplyToast(null);
    pushRoute('home');
  };

  const handleNavigateEmployerPortal = () => {
    if (currentEmployer && currentEmployer.isVerifiedEmployer) {
      pushRoute('employer-dashboard');
    } else {
      pushRoute('employer-auth');
    }
  };

  const handleNavigateSeekerDashboard = () => {
    if (currentAccount) pushRoute('seeker-dashboard');
    else {
      setAuthMode('login');
      pushRoute('auth');
    }
  };

  const handleScrollToSection = (sectionId: string) => {
    if (activePage !== 'home') {
      pushRoute('home');
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const applicationCountsByJob = useMemo(() => {
    const map: Record<string, number> = {};
    for (const app of applications) {
      if (app.status !== 'Withdrawn') {
        map[app.jobId] = (map[app.jobId] ?? 0) + 1;
      }
    }
    return map;
  }, [applications]);

  const activeIndustry =
    INDUSTRY_DOMAINS.find((d) => d.slug === activeIndustrySlug) ?? INDUSTRY_DOMAINS[0];

  // Merge cloud + local jobs cleanly (deleted IDs filtered out)
  const mergedAdminJobs = useMemo<AdminJobRecord[]>(() => {
    const deletedSet = new Set(deletedJobIds);
    const byId = new Map<string, AdminJobRecord>();
    for (const seed of PHARMA_JOBS) {
      if (!deletedSet.has(seed.id)) {
        byId.set(seed.id, { ...seed, status: 'Active' as ManagedJobStatus, verified: true, vacancies: '1', adminNote: '' });
      }
    }
    for (const j of adminJobs) {
      if (!deletedSet.has(j.id)) byId.set(j.id, j);
    }
    for (const cj of cloudJobs) {
      if (deletedSet.has(cj.id)) continue;
      const existing = byId.get(cj.id);
      byId.set(cj.id, {
        id: cj.id,
        code: cj.code,
        title: cj.title,
        domain: cj.domain as DomainName,
        companyType: cj.companyType,
        location: cj.location,
        regionGroup: cj.regionGroup,
        experience: cj.experience,
        experienceBucket: (cj.experienceBucket || existing?.experienceBucket || '1-3 Years') as PharmaJob['experienceBucket'],
        isFresher: cj.isFresher ?? existing?.isFresher ?? false,
        salary: cj.salary,
        salaryBucket: (cj.salaryBucket || existing?.salaryBucket || '₹5 - 12 LPA') as PharmaJob['salaryBucket'],
        jobType: (cj.jobType || existing?.jobType || 'Full-Time · On-Site') as PharmaJob['jobType'],
        education: cj.education || existing?.education || 'B.Pharm / M.Pharm',
        educationGroup: (cj.educationGroup || existing?.educationGroup || 'B.Pharm') as PharmaJob['educationGroup'],
        designationLevel: (cj.designationLevel || existing?.designationLevel || 'Officer / Executive') as PharmaJob['designationLevel'],
        skills: cj.skills.length > 0 ? cj.skills : existing?.skills || ['cGMP'],
        postedLabel: cj.postedLabel || existing?.postedLabel || 'Verified Today',
        summary: cj.summary || existing?.summary || 'Verified corporate pharmaceutical opening.',
        responsibilities: cj.responsibilities && cj.responsibilities.length > 0 ? cj.responsibilities : existing?.responsibilities || [],
        requirements: cj.requirements && cj.requirements.length > 0 ? cj.requirements : existing?.requirements || [],
        status: cj.status,
        verified: cj.verified,
        vacancies: cj.vacancies || existing?.vacancies || '1',
        adminNote: cj.adminNote ?? existing?.adminNote ?? '',
      });
    }
    return Array.from(byId.values());
  }, [adminJobs, cloudJobs, deletedJobIds]);

  const livePublicJobs = useMemo<PharmaJob[]>(
    () => mergedAdminJobs.filter((j) => j.status === 'Active'),
    [mergedAdminJobs]
  );

  // Optional Google Analytics 4 initialization (activates only when VITE_GA_MEASUREMENT_ID is set)
  useEffect(() => {
    initGoogleAnalytics();
  }, []);

  // Support direct SEO job detail deep links: /jobs/:slug
  useEffect(() => {
    const { jobSlug } = resolveRouteFromLocation();
    if (!jobSlug) return;
    const match = getJobBySlug(jobSlug, livePublicJobs);
    if (match) {
      setSelectedJob(match);
    }
  }, [livePublicJobs]);

  // Keep clean URL synced when opening or closing an individual job detail drawer
  useEffect(() => {
    try {
      if (selectedJob) {
        const jobPath = getJobCanonicalPath(selectedJob);
        if (window.location.pathname !== jobPath) {
          window.history.pushState({ page: activePage, jobId: selectedJob.id }, '', jobPath);
        }
      } else if (window.location.pathname.startsWith('/jobs/')) {
        window.history.replaceState({ page: activePage }, '', activePage === 'jobs' ? '/find-jobs' : '/');
      }
    } catch { /* ignore */ }
  }, [selectedJob, activePage]);

  // Google Search Essentials compliance:
  // Emit valid JobPosting JSON-LD ONLY on individual active job detail views — NEVER on category/search pages.
  useEffect(() => {
    const scriptId = 'vcs-jobposting-detail-schema';
    const existing = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!selectedJob) {
      if (existing) existing.remove();
      return;
    }
    const isActiveJob = livePublicJobs.some((j) => j.id === selectedJob.id);
    if (!isActiveJob) {
      if (existing) existing.remove();
      return;
    }
    let scriptEl = existing;
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = scriptId;
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }
    scriptEl.textContent = JSON.stringify(buildSingleJobPostingSchema(selectedJob));
  }, [selectedJob, livePublicJobs]);

  // Dynamic per-page, department, city & job-detail SEO title, meta description, canonical, Open Graph, Twitter, BreadcrumbList & FAQPage schemas
  useEffect(() => {
    const shortDomainName = (dom: string): string => {
      if (dom === 'Quality Assurance') return 'QA';
      if (dom === 'Quality Control') return 'QC';
      if (dom === 'Research & Development (R&D)') return 'R&D';
      if (dom === 'Production & Manufacturing') return 'Production';
      if (dom === 'Pharmaceutical Sales & Marketing') return 'Pharma Sales & MR';
      if (dom === 'Clinical Research & Operations') return 'Clinical Research';
      if (dom === 'Plant Engineering & Maintenance') return 'Plant Engineering';
      return dom;
    };

    const setMeta = (selector: string, attr: 'name' | 'property', key: string, content: string) => {
      let el = document.querySelector<HTMLMetaElement>(selector);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.content = content;
    };

    const setJsonLd = (id: string, payload: object | null) => {
      const existing = document.getElementById(id) as HTMLScriptElement | null;
      if (!payload) {
        if (existing) existing.remove();
        return;
      }
      let el = existing;
      if (!el) {
        el = document.createElement('script');
        el.id = id;
        el.type = 'application/ld+json';
        document.head.appendChild(el);
      }
      el.textContent = JSON.stringify(payload);
    };

    const totalCount = livePublicJobs.length;
    let title = 'Pharma Jobs in India | QA QC Production R&D Jobs - VCS Pharma Jobs';
    let description = `Find ${totalCount}+ free pharma jobs in India today — QA QC jobs, production chemist, regulatory affairs & fresher pharma jobs. No login, WhatsApp apply.`;
    let canonicalPath = '/';
    let breadcrumbs: BreadcrumbItem[] = [{ name: 'Home', url: '/' }];

    if (selectedJob) {
      const city = selectedJob.location.split(',')[0].trim();
      const short = shortDomainName(selectedJob.domain);
      const displaySalary = formatSalaryDisplay(selectedJob.salary);
      title = `${selectedJob.title} in ${city} | ${short} - VCS Pharma Jobs`;
      description = `Apply free for ${selectedJob.title} (${selectedJob.experience}, ${displaySalary}) in ${selectedJob.location}. No login required, direct WhatsApp apply on VCS Pharma Jobs.`.slice(0, 158);
      canonicalPath = getJobCanonicalPath(selectedJob);
      const indMatch = INDUSTRY_DOMAINS.find((d) => d.domain === selectedJob.domain);
      breadcrumbs = [
        { name: 'Home', url: '/' },
        ...(indMatch ? [{ name: selectedJob.domain, url: `/industries/${indMatch.slug}` }] : [{ name: 'Pharma Jobs', url: '/find-jobs' }]),
        { name: selectedJob.title, url: canonicalPath },
      ];
    } else if (activePage === 'industry') {
      const ind = INDUSTRY_DOMAINS.find((d) => d.slug === activeIndustrySlug) ?? INDUSTRY_DOMAINS[0];
      const short = shortDomainName(ind.domain);
      const count = livePublicJobs.filter((j) => j.domain === ind.domain).length;
      title = `${short} Jobs in Pharma India | ${ind.domain} - VCS Pharma Jobs`;
      description = `Apply to ${count} verified ${short} pharma jobs in India. Free for job seekers, no login needed & direct WhatsApp apply on VCS Pharma Jobs.`.slice(0, 158);
      canonicalPath = `/industries/${ind.slug}`;
      breadcrumbs = [
        { name: 'Home', url: '/' },
        { name: 'Departments', url: '/find-jobs' },
        { name: ind.domain, url: canonicalPath },
      ];
    } else if (activePage === 'jobs') {
      const hasDomain = filters.domain !== 'All Domains';
      const hasCity = filters.location !== 'All Locations' && filters.location !== 'Pan India';
      if (hasDomain && hasCity) {
        const short = shortDomainName(filters.domain);
        title = `${short} Jobs in ${filters.location} | VCS Pharma Jobs`;
        description = `Find latest ${short} pharma jobs in ${filters.location}. 100% free, no login required, direct WhatsApp apply on VCS Pharma Jobs.`.slice(0, 158);
        canonicalPath = `/find-jobs?domain=${encodeURIComponent(filters.domain)}&location=${encodeURIComponent(filters.location)}`;
        breadcrumbs = [
          { name: 'Home', url: '/' },
          { name: 'Pharma Jobs', url: '/find-jobs' },
          { name: `${filters.domain} in ${filters.location}`, url: canonicalPath },
        ];
      } else if (hasCity) {
        const cityHub = getCityHubByName(filters.location);
        title = `Pharma Jobs in ${filters.location} | MR QA QC Sales KAM - VCS Pharma Jobs`;
        description = `Explore verified pharma jobs in ${filters.location} across Medical Representative (MR), Sales, PMT, KAM, QA, QC & Production. Free, no login, WhatsApp apply.`.slice(0, 158);
        canonicalPath = cityHub
          ? `/pharma-jobs-in-${cityHub.slug}`
          : `/find-jobs?location=${encodeURIComponent(filters.location)}`;
        breadcrumbs = [
          { name: 'Home', url: '/' },
          { name: 'Pharma Jobs', url: '/find-jobs' },
          { name: `Pharma Jobs in ${filters.location}`, url: canonicalPath },
        ];
      } else if (hasDomain) {
        const short = shortDomainName(filters.domain);
        title = `${short} Jobs in India | ${filters.domain} - VCS Pharma Jobs`;
        description = `Browse verified ${short} pharma jobs across India. Free for candidates, no login needed, direct WhatsApp apply on VCS Pharma Jobs.`.slice(0, 158);
        canonicalPath = `/find-jobs?domain=${encodeURIComponent(filters.domain)}`;
        breadcrumbs = [
          { name: 'Home', url: '/' },
          { name: 'Pharma Jobs', url: '/find-jobs' },
          { name: filters.domain, url: canonicalPath },
        ];
      } else if (filters.freshersOnly) {
        title = 'Pharma Jobs for Freshers in India | B.Pharm M.Pharm M.Sc - VCS Pharma Jobs';
        description = 'Latest fresher pharma jobs in India for B.Pharm, M.Pharm, D.Pharm & M.Sc graduates. Free, no login, direct WhatsApp apply on VCS Pharma Jobs.';
        canonicalPath = '/find-jobs/fresher-jobs';
        breadcrumbs = [
          { name: 'Home', url: '/' },
          { name: 'Fresher Pharma Jobs', url: canonicalPath },
        ];
      } else {
        title = `Latest Pharma Jobs in India (${totalCount} Live) | VCS Pharma Jobs`;
        description = `Search ${totalCount} verified pharma jobs in India across QA, QC, Production, R&D & Nutraceuticals. Free, no login, WhatsApp apply on VCS Pharma Jobs.`.slice(0, 158);
        canonicalPath = '/find-jobs';
        breadcrumbs = [
          { name: 'Home', url: '/' },
          { name: 'Pharma Jobs in India', url: canonicalPath },
        ];
      }
    } else if (activePage === 'fresher-jobs') {
      title = 'Pharma Jobs for Freshers in India | Entry-Level Openings - VCS Pharma Jobs';
      description = 'Apply free to verified fresher pharma jobs in India for B.Pharm, M.Pharm & M.Sc graduates. No login needed, direct WhatsApp apply.';
      canonicalPath = '/find-jobs/fresher-jobs';
      breadcrumbs = [{ name: 'Home', url: '/' }, { name: 'Fresher Pharma Jobs', url: canonicalPath }];
    } else if (activePage === 'walk-in-jobs') {
      title = 'Walk-in Pharma Interviews & Drives in India | VCS Pharma Jobs';
      description = 'Latest walk-in pharma interview drives in Jaipur, Baddi, Hyderabad, Mumbai & Ahmedabad. Free registration & WhatsApp apply on VCS Pharma Jobs.';
      canonicalPath = '/find-jobs/walk-in-jobs';
      breadcrumbs = [{ name: 'Home', url: '/' }, { name: 'Walk-in Pharma Drives', url: canonicalPath }];
    } else if (activePage === 'wfh-jobs') {
      title = 'Work From Home & Hybrid Pharma Jobs in India | VCS Pharma Jobs';
      description = 'Find hybrid & work from home pharma jobs in Pharmacovigilance, Regulatory Affairs & Medical Affairs. Free, no login, WhatsApp apply.';
      canonicalPath = '/find-jobs/work-from-home-jobs';
      breadcrumbs = [{ name: 'Home', url: '/' }, { name: 'Work From Home Pharma Jobs', url: canonicalPath }];
    } else if (activePage === 'resume-builder') {
      title = 'Free Pharma Resume Builder Online | ATS CV Maker - VCS Pharma Jobs';
      description = 'Create an ATS-friendly pharmaceutical resume free online for QA, QC, Production & R&D jobs. Instant PDF download, no login needed.';
      canonicalPath = '/resume-builder';
      breadcrumbs = [{ name: 'Home', url: '/' }, { name: 'Resume Builder', url: canonicalPath }];
    } else if (activePage === 'free-job-alerts') {
      title = 'Free Pharma Job Alerts | WhatsApp & Email Alerts - VCS Pharma Jobs';
      description = 'Set up free pharma job alerts by department and city. Receive QA, QC, Production & fresher pharma job updates without login.';
      canonicalPath = '/free-job-alerts';
      breadcrumbs = [{ name: 'Home', url: '/' }, { name: 'Free Job Alerts', url: canonicalPath }];
    } else if (activePage === 'job-follow') {
      title = 'Follow Pharma Departments & Cities | Job Follow - VCS Pharma Jobs';
      description = 'Follow top pharma departments and Indian pharma hubs to track verified QA, QC, Production & R&D jobs in one free live feed.';
      canonicalPath = '/job-follow';
      breadcrumbs = [{ name: 'Home', url: '/' }, { name: 'Job Follow', url: canonicalPath }];
    } else if (activePage === 'job-suggest') {
      title = 'Pharma Job Suggest | Matched Career Openings - VCS Pharma Jobs';
      description = 'Get smart pharma job suggestions matched to your B.Pharm, M.Pharm or M.Sc skills and city. Free, no login, WhatsApp apply.';
      canonicalPath = '/job-suggest';
      breadcrumbs = [{ name: 'Home', url: '/' }, { name: 'Job Suggest', url: canonicalPath }];
    } else if (activePage === 'resources') {
      title = 'Pharma Career Guide, Interview Prep & ATS Resume Tips | VCS Pharma Jobs';
      description = 'Practical pharma career guides, department interview questions, and ATS resume tips for Indian pharma professionals & freshers.';
      canonicalPath = '/resources';
      breadcrumbs = [{ name: 'Home', url: '/' }, { name: 'Career Guide', url: canonicalPath }];
    } else if (activePage === 'why-jobsnath') {
      title = 'Why VCS Pharma Jobs | Vardhman Consultancy Services Since 2012';
      description = 'VCS (Vardhman Consultancy Services), founded by Vikas Jain in Vaishali Nagar Jaipur since 2012 — 100% free corporate pharma job portal.';
      canonicalPath = '/why-vcs';
      breadcrumbs = [{ name: 'Home', url: '/' }, { name: 'Why VCS', url: canonicalPath }];
    } else if (activePage === 'about') {
      title = 'About VCS Pharma Jobs | Vardhman Consultancy Services Jaipur';
      description = 'Founded in 2012 by Vikas Jain in Vaishali Nagar, Jaipur. Dedicated corporate pharma jobs portal across India — free for candidates.';
      canonicalPath = '/about';
      breadcrumbs = [{ name: 'Home', url: '/' }, { name: 'About Us', url: canonicalPath }];
    } else if (activePage === 'contact') {
      title = 'Contact VCS Pharma Jobs | Vaishali Nagar, Jaipur';
      description = 'Contact Vardhman Consultancy Services (VCS) in Vaishali Nagar, Jaipur for pharma jobs, WhatsApp apply support & employer hiring.';
      canonicalPath = '/contact';
      breadcrumbs = [{ name: 'Home', url: '/' }, { name: 'Contact Us', url: canonicalPath }];
    } else if (activePage === 'privacy-policy') {
      title = 'Privacy Policy | VCS Pharma Jobs';
      description = 'Read the privacy policy for VCS Pharma Jobs operated by Vardhman Consultancy Services, Jaipur.';
      canonicalPath = '/privacy-policy';
      breadcrumbs = [{ name: 'Home', url: '/' }, { name: 'Privacy Policy', url: canonicalPath }];
    } else if (activePage === 'terms-conditions') {
      title = 'Terms & Conditions | VCS Pharma Jobs';
      description = 'Terms and conditions for candidates and employers using VCS Pharma Jobs (Vardhman Consultancy Services).';
      canonicalPath = '/terms-conditions';
      breadcrumbs = [{ name: 'Home', url: '/' }, { name: 'Terms & Conditions', url: canonicalPath }];
    } else if (activePage === 'disclaimer') {
      title = 'Disclaimer | VCS Pharma Jobs';
      description = 'Legal disclaimer for VCS Pharma Jobs — 100% free job portal for pharmaceutical job seekers in India.';
      canonicalPath = '/disclaimer';
      breadcrumbs = [{ name: 'Home', url: '/' }, { name: 'Disclaimer', url: canonicalPath }];
    }

    const fullCanonical = `${SITE_URL}${canonicalPath}`;
    const isHomePage = !selectedJob && activePage === 'home';
    const ogType = selectedJob ? 'article' : 'website';
    const ogTitle = selectedJob
      ? `${selectedJob.title} | ${SITE_BRAND_NAME}`
      : isHomePage
      ? `Pharma Jobs in India | ${SITE_BRAND_NAME}`
      : title;
    const ogDescription = selectedJob ? buildJobSocialDescription(selectedJob) : description;
    const ogUrl = isHomePage ? `${SITE_URL}/` : fullCanonical;

    document.title = title;
    setMeta('meta[name="description"]', 'name', 'description', description);
    setMeta('meta[property="og:type"]', 'property', 'og:type', ogType);
    setMeta('meta[property="og:site_name"]', 'property', 'og:site_name', SITE_BRAND_NAME);
    setMeta('meta[property="og:title"]', 'property', 'og:title', ogTitle);
    setMeta('meta[property="og:description"]', 'property', 'og:description', ogDescription);
    setMeta('meta[property="og:url"]', 'property', 'og:url', ogUrl);
    setMeta('meta[property="og:image"]', 'property', 'og:image', OG_IMAGE_URL);
    setMeta('meta[property="og:image:width"]', 'property', 'og:image:width', '1200');
    setMeta('meta[property="og:image:height"]', 'property', 'og:image:height', '630');
    setMeta('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', ogTitle);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', ogDescription);
    setMeta('meta[name="twitter:image"]', 'name', 'twitter:image', OG_IMAGE_URL);
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical) canonical.href = fullCanonical;

    // BreadcrumbList JSON-LD on every non-admin/non-dashboard page
    const isPrivatePage =
      activePage === 'admin' || activePage === 'seeker-dashboard' || activePage === 'employer-dashboard';
    setMeta(
      'meta[name="robots"]',
      'name',
      'robots',
      isPrivatePage ? 'noindex, nofollow' : 'index, follow, max-image-preview:large'
    );
    if (activePage === 'admin') {
      document.title = `Private Admin Console | ${SITE_BRAND_NAME}`;
      setMeta(
        'meta[name="description"]',
        'name',
        'description',
        `Private administrator console for ${SITE_BRAND_NAME}. Authorized Google sign-in required.`
      );
      if (canonical) canonical.href = `${SITE_URL}/admin`;
    }
    setJsonLd('vcs-breadcrumb-schema', isPrivatePage ? null : buildBreadcrumbSchema(breadcrumbs));

    // FAQPage JSON-LD only on the Homepage where FAQs are visibly displayed
    setJsonLd('vcs-faq-schema', !selectedJob && activePage === 'home' ? buildFaqSchema(PHARMA_SEO_FAQS) : null);

    // Optional GA4 page view tracking
    if (!isPrivatePage) {
      trackGaPageView(canonicalPath, title);
    }
  }, [activePage, activeIndustrySlug, filters.domain, filters.location, filters.freshersOnly, selectedJob, livePublicJobs]);

  // Merge cloud + local candidate submissions & map existing portal applications so admin sees everything
  const mergedCandidateSubmissions = useMemo<CloudCandidateSubmission[]>(() => {
    const byId = new Map<string, CloudCandidateSubmission>();
    for (const app of applications) {
      byId.set(app.id, {
        id: app.id,
        fullName: app.candidateName,
        email: app.candidateEmail,
        mobile: app.candidateMobile,
        city: app.location,
        qualification: app.qualification,
        domain: app.domain,
        experience: app.experience,
        jobCode: app.jobCode,
        jobTitle: app.jobTitle,
        resumeFileName: app.resumeFileName,
        reviewStatus: app.status === 'Selected' || app.status === 'Shortlisted' ? 'Approved' : 'Pending',
        adminComment: '',
        createdAtLabel: app.appliedAt,
      });
    }
    for (const local of localCandidateSubmissions) {
      byId.set(local.id, local);
    }
    for (const cloud of cloudCandidateSubmissions) {
      byId.set(cloud.id, cloud);
    }
    return Array.from(byId.values());
  }, [applications, localCandidateSubmissions, cloudCandidateSubmissions]);

  const mergedEmployerRequirements = useMemo<CloudEmployerRequirement[]>(() => {
    const byId = new Map<string, CloudEmployerRequirement>();
    for (const local of localEmployerRequirements) {
      byId.set(local.id, local);
    }
    for (const cloud of cloudEmployerRequirements) {
      byId.set(cloud.id, cloud);
    }
    return Array.from(byId.values());
  }, [localEmployerRequirements, cloudEmployerRequirements]);

  const handleSaveAdminJob = (job: AdminJobRecord) => {
    const jobUrl = `${SITE_URL}${getJobCanonicalPath(job)}`;
    setDeletedJobIds((prev) => prev.filter((id) => id !== job.id));
    setAdminJobs((prev) => {
      const exists = prev.some((j) => j.id === job.id);
      return exists ? prev.map((j) => (j.id === job.id ? job : j)) : [job, ...prev];
    });
    if (firebaseUser && isAuthorizedAdmin) {
      saveJobToCloud(job, firebaseUser).catch(() => {
        // Local state already updated
      });
    }
    void notifyIndexNow([jobUrl, `${SITE_URL}/sitemap.xml`]);
  };

  const handleDeleteAdminJob = (jobId: string) => {
    const existing = mergedAdminJobs.find((j) => j.id === jobId);
    const deletedJobUrl = existing ? `${SITE_URL}${getJobCanonicalPath(existing)}` : null;
    setDeletedJobIds((prev) => (prev.includes(jobId) ? prev : [...prev, jobId]));
    setAdminJobs((prev) => prev.filter((j) => j.id !== jobId));
    setCloudJobs((prev) => prev.filter((j) => j.id !== jobId));
    if (firebaseUser && isAuthorizedAdmin) {
      deleteJobFromCloud(jobId).catch(() => {
        // Local state already updated
      });
    }
    void notifyIndexNow(
      deletedJobUrl ? [deletedJobUrl, `${SITE_URL}/sitemap.xml`] : [`${SITE_URL}/sitemap.xml`]
    );
  };

  const handleUpdateAdminJobStatus = (
    jobId: string,
    status: ManagedJobStatus,
    verified?: boolean,
    adminNote?: string
  ) => {
    const current = mergedAdminJobs.find((j) => j.id === jobId);
    if (!current) return;
    const updated: AdminJobRecord = {
      ...current,
      status,
      verified: verified !== undefined ? verified : current.verified,
      adminNote: adminNote !== undefined ? adminNote : current.adminNote,
    };
    const jobUrl = `${SITE_URL}${getJobCanonicalPath(updated)}`;
    setAdminJobs((prev) => {
      const exists = prev.some((j) => j.id === jobId);
      return exists ? prev.map((j) => (j.id === jobId ? updated : j)) : [updated, ...prev];
    });
    if (firebaseUser && isAuthorizedAdmin) {
      const isInCloud = cloudJobs.some((cj) => cj.id === jobId);
      if (isInCloud) {
        updateJobStatusInCloud(jobId, status, updated.verified, updated.adminNote).catch(() => {});
      } else {
        saveJobToCloud(updated, firebaseUser).catch(() => {});
      }
    }
    void notifyIndexNow([jobUrl, `${SITE_URL}/sitemap.xml`]);
  };

  const handleSubmitEmployerRequirement = (
    req: Omit<
      CloudEmployerRequirement,
      'reviewStatus' | 'adminComment' | 'reviewedBy' | 'reviewedAtLabel' | 'createdAtLabel'
    >
  ) => {
    const entry: CloudEmployerRequirement = {
      ...req,
      reviewStatus: 'Pending',
      adminComment: '',
      createdAtLabel: 'Just now',
    };
    setLocalEmployerRequirements((prev) => [entry, ...prev]);
    submitEmployerRequirementToCloud(req, firebaseUser).catch(() => {
      // Non-blocking fallback
    });
  };

  const handleReviewCandidate = (id: string, status: ReviewStatus, comment: string) => {
    const reviewer = firebaseUser?.email || 'cvforvcs@gmail.com';
    const reviewedAtLabel = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
    setLocalCandidateSubmissions((prev) => {
      const exists = prev.some((c) => c.id === id);
      if (exists) {
        return prev.map((c) =>
          c.id === id ? { ...c, reviewStatus: status, adminComment: comment, reviewedBy: reviewer, reviewedAtLabel } : c
        );
      }
      const fromMerged = mergedCandidateSubmissions.find((c) => c.id === id);
      return fromMerged
        ? [{ ...fromMerged, reviewStatus: status, adminComment: comment, reviewedBy: reviewer, reviewedAtLabel }, ...prev]
        : prev;
    });
    setCloudCandidateSubmissions((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, reviewStatus: status, adminComment: comment, reviewedBy: reviewer, reviewedAtLabel } : c
      )
    );
    if (firebaseUser && isAuthorizedAdmin && cloudCandidateSubmissions.some((c) => c.id === id)) {
      reviewCandidateSubmissionInCloud(id, status, comment, reviewer).catch(() => {});
    }
  };

  const handleReviewEmployer = (
    id: string,
    status: ReviewStatus,
    comment: string,
    publishToJobs?: boolean
  ) => {
    const reviewer = firebaseUser?.email || 'cvforvcs@gmail.com';
    const reviewedAtLabel = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
    const target = mergedEmployerRequirements.find((e) => e.id === id);
    setLocalEmployerRequirements((prev) => {
      const exists = prev.some((e) => e.id === id);
      if (exists) {
        return prev.map((e) =>
          e.id === id ? { ...e, reviewStatus: status, adminComment: comment, reviewedBy: reviewer, reviewedAtLabel } : e
        );
      }
      return target
        ? [{ ...target, reviewStatus: status, adminComment: comment, reviewedBy: reviewer, reviewedAtLabel }, ...prev]
        : prev;
    });
    setCloudEmployerRequirements((prev) =>
      prev.map((e) =>
        e.id === id ? { ...e, reviewStatus: status, adminComment: comment, reviewedBy: reviewer, reviewedAtLabel } : e
      )
    );
    if (firebaseUser && isAuthorizedAdmin && cloudEmployerRequirements.some((e) => e.id === id)) {
      reviewEmployerRequirementInCloud(id, status, comment, reviewer).catch(() => {});
    }
    if (publishToJobs && target) {
      const newJob: AdminJobRecord = {
        id: `emp_pub_${id}`,
        code: `VCS-EMP-${Math.floor(100 + Math.random() * 900)}`,
        title: target.jobTitle,
        domain: (target.domain || 'Quality Assurance') as DomainName,
        companyType: target.companyType,
        location: target.location,
        regionGroup: target.location.toLowerCase().includes('jaipur') ? 'Jaipur' : 'Pan India',
        experience: target.experience,
        experienceBucket: target.experience.toLowerCase().includes('fresher') || target.experience.startsWith('0')
          ? '0-1 Years'
          : '1-3 Years',
        isFresher: target.experience.toLowerCase().includes('fresher') || target.experience.startsWith('0'),
        salary: target.salary,
        salaryBucket: '₹5 - 12 LPA',
        jobType: (target.jobType === 'Full-Time · Hybrid' || target.jobType === 'Full-Time · Field Corporate'
          ? target.jobType
          : 'Full-Time · On-Site'),
        education: target.qualification,
        educationGroup: 'B.Pharm',
        designationLevel: 'Officer / Executive',
        skills: [target.domain.split(' ')[0], 'cGMP', 'Pharma'],
        postedLabel: 'Verified Today',
        summary: target.jobDescription,
        responsibilities: [
          'Execute assigned pharmaceutical corporate responsibilities in full compliance with SOP & cGMP standards.',
        ],
        requirements: [
          `Qualification: ${target.qualification}`,
          `Experience: ${target.experience}`,
        ],
        vacancies: target.vacancies || '1',
        adminNote: comment || `Published from employer requirement (${target.companyName})`,
        status: 'Active',
        verified: true,
      };
      handleSaveAdminJob(newJob);
    }
  };

  // STANDALONE EXTERNAL ADMIN CONSOLE — Completely outside public portal shell
  if (activePage === 'admin') {
    return (
      <AdminPanel
        firebaseUser={firebaseUser}
        authReady={firebaseAuthReady}
        isAuthorizedAdmin={isAuthorizedAdmin}
        authError={adminAuthError}
        cloudConnected={adminCloudConnected}
        onGoogleAdminSignIn={() => {
          setAdminAuthError(null);
          signInAdminWithGoogleCloud()
            .then(({ user, authorized }) => {
              if (!authorized) {
                setAdminAuthError(
                  `Access denied for ${user.email || 'this account'}. This account is not authorized for admin access.`
                );
              }
            })
            .catch((err) => {
              const msg = err instanceof Error ? err.message : 'Unable to sign in.';
              if (!msg.includes('popup-closed-by-user')) {
                setAdminAuthError('Google sign-in popup was blocked or cancelled. Please allow popups and try again.');
              }
            });
        }}
        onLogout={() => {
          setAdminAuthError(null);
          void signOutGoogleCloud();
        }}
        onBackToPortal={() => pushRoute('home')}
        jobs={mergedAdminJobs}
        onSaveJob={handleSaveAdminJob}
        onDeleteJob={handleDeleteAdminJob}
        onUpdateJobStatus={handleUpdateAdminJobStatus}
        candidateSubmissions={mergedCandidateSubmissions}
        employerRequirements={mergedEmployerRequirements}
        onReviewCandidate={handleReviewCandidate}
        onReviewEmployer={handleReviewEmployer}
        onDeleteCandidateSubmission={(id) => {
          setLocalCandidateSubmissions((prev) => prev.filter((c) => c.id !== id));
          setCloudCandidateSubmissions((prev) => prev.filter((c) => c.id !== id));
          if (firebaseUser && isAuthorizedAdmin && cloudCandidateSubmissions.some((c) => c.id === id)) {
            deleteCandidateSubmissionInCloud(id).catch(() => {});
          }
        }}
        onDeleteEmployerRequirement={(id) => {
          setLocalEmployerRequirements((prev) => prev.filter((e) => e.id !== id));
          setCloudEmployerRequirements((prev) => prev.filter((e) => e.id !== id));
          if (firebaseUser && isAuthorizedAdmin && cloudEmployerRequirements.some((e) => e.id === id)) {
            deleteEmployerRequirementInCloud(id).catch(() => {});
          }
        }}
        onAdminSubmitCandidate={(payload) => {
          const entry: CloudCandidateSubmission = {
            ...payload,
            reviewStatus: 'Pending',
            adminComment: '',
            createdAtLabel: 'Just now',
          };
          setLocalCandidateSubmissions((prev) => [entry, ...prev]);
          submitCandidateToCloud(payload, firebaseUser).catch(() => {});
        }}
        onAdminSubmitEmployer={handleSubmitEmployerRequirement}
        candidates={accounts}
        blockedCandidateIds={blockedCandidateIds}
        onToggleVerifyCandidate={(candidateId) => {
          setAccounts((prev) =>
            prev.map((c) =>
              c.id === candidateId ? { ...c, isVerifiedCandidate: !c.isVerifiedCandidate } : c
            )
          );
        }}
        onToggleBlockCandidate={(candidateId) => {
          setBlockedCandidateIds((prev) =>
            prev.includes(candidateId)
              ? prev.filter((id) => id !== candidateId)
              : [...prev, candidateId]
          );
        }}
        employers={employers}
        blockedEmployerIds={blockedEmployerIds}
        onToggleVerifyEmployer={(employerId) => {
          setEmployers((prev) =>
            prev.map((e) =>
              e.id === employerId ? { ...e, isVerifiedEmployer: !e.isVerifiedEmployer } : e
            )
          );
        }}
        onToggleBlockEmployer={(employerId) => {
          setBlockedEmployerIds((prev) =>
            prev.includes(employerId)
              ? prev.filter((id) => id !== employerId)
              : [...prev, employerId]
          );
        }}
        applications={applications}
        onUpdateApplicationStatus={(appId, status) => {
          setApplications((prev) => prev.map((a) => (a.id === appId ? { ...a, status } : a)));
        }}
        resumeBank={resumeBank}
        articles={articles}
        onSaveArticle={(article) => {
          setArticles((prev) => {
            const exists = prev.some((a) => a.id === article.id);
            return exists ? prev.map((a) => (a.id === article.id ? article : a)) : [article, ...prev];
          });
        }}
        onDeleteArticle={(articleId) => {
          setArticles((prev) => prev.filter((a) => a.id !== articleId));
        }}
        bannerConfig={bannerConfig}
        onUpdateBanner={setBannerConfig}
        contactSettings={contactSettings}
        onUpdateContactSettings={setContactSettings}
        payments={payments}
        onUpdatePaymentStatus={(paymentId: string, status: EmployerPaymentStatus) => {
          setPayments((prev) => prev.map((p) => (p.id === paymentId ? { ...p, status } : p)));
          if (
            isAuthorizedAdmin &&
            (status === 'Paid' || status === 'Rejected' || status === 'Refunded')
          ) {
            updatePaymentStatusInCloud(paymentId, status).catch(() => {});
          }
        }}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900 pb-16 lg:pb-0">
      {bannerConfig.enabled && bannerConfig.text.trim() && (
        <div className="bg-[#EFF6FF] border-b border-blue-100 text-[#1D6FD8] text-[12px] font-medium text-center px-4 py-1.5">
          {bannerConfig.text}
        </div>
      )}
      {cloudNotice && (
        <div
          className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-[#0F2A56] text-white text-[12px] font-medium shadow-lg"
          role="status"
          aria-live="polite"
        >
          {cloudNotice}
        </div>
      )}
      <Header
        activePage={activePage}
        savedCount={savedIds.size}
        currentAccount={currentAccount}
        currentEmployer={currentEmployer}
        firebaseUser={firebaseUser}
        onGoogleSignIn={handleGoogleSignIn}
        onGoogleSignOut={handleGoogleSignOut}
        onNavigateHome={() => { setRedirectNotice(null); pushRoute('home'); }}
        onNavigateJobs={(showSavedOnly) => {
          setFilters(showSavedOnly ? { ...DEFAULT_FILTERS, savedOnly: true } : DEFAULT_FILTERS);
          setRedirectNotice(null);
          pushRoute('jobs');
        }}
        onNavigateIndustry={(slug) => {
          setRedirectNotice(null);
          pushRoute('industry', slug);
        }}
        onNavigateAuth={(mode) => { setAuthMode(mode); setRedirectNotice(null); pushRoute('auth'); }}
        onNavigateApplication={() => pushRoute('application')}
        onNavigateSeekerDashboard={handleNavigateSeekerDashboard}
        onNavigateEmployerPortal={handleNavigateEmployerPortal}
        onNavigatePage={(page) => {
          setRedirectNotice(null);
          if (page === 'resources') setResourceTab('overview');
          pushRoute(page);
        }}
        onLogout={handleLogout}
        onScrollToSection={handleScrollToSection}
        onOpenInfo={setInfoTopic}
      />

      <div className="flex-1">
        {activePage === 'home' && (
          <HomePage
            jobs={livePublicJobs}
            savedIds={savedIds}
            appliedIds={appliedIds}
            onToggleSave={handleToggleSave}
            onSelectJob={setSelectedJob}
            onApplyJob={handleApplyJob}
            onSearchSubmit={({ query, domain, location, experience }) => {
              setFilters({
                ...DEFAULT_FILTERS,
                query,
                domain,
                location,
                experience: experience || 'All Experience',
              });
              pushRoute('jobs');
            }}
            onSelectDomain={(domain) => {
              setFilters({ ...DEFAULT_FILTERS, domain });
              pushRoute('jobs');
            }}
            onViewAllJobs={() => {
              setFilters(DEFAULT_FILTERS);
              pushRoute('jobs');
            }}
            onStartRegistration={() => {
              if (!currentAccount) {
                setAuthMode('register');
                pushRoute('auth');
              } else if (!currentAccount.mobileVerified || !currentAccount.emailVerified) {
                setAuthMode('verify');
                pushRoute('auth');
              } else {
                pushRoute('seeker-dashboard');
              }
            }}
            onNavigateEmployerPortal={handleNavigateEmployerPortal}
            onRequestManpower={() => setInfoTopic('talent-search')}
            onOpenFresherZone={() => pushRoute('fresher-jobs')}
            onOpenExperiencedJobs={() => {
              setFilters({ ...DEFAULT_FILTERS, sortBy: 'experience-high' });
              pushRoute('jobs');
            }}
            onNavigateIndustry={(slug) => pushRoute('industry', slug)}
            onOpenCareerGuide={(tab) => {
              setResourceTab(tab);
              pushRoute('resources');
            }}
            onOpenCandidateTool={(tab: CandidateToolTab) => pushRoute(tab)}
          />
        )}

        {activePage === 'jobs' && (
          <FindJobsPage
            filters={filters}
            jobs={livePublicJobs}
            savedIds={savedIds}
            appliedIds={appliedIds}
            applicationCountsByJob={applicationCountsByJob}
            onFiltersChange={setFilters}
            onResetFilters={() => setFilters(DEFAULT_FILTERS)}
            onToggleSave={handleToggleSave}
            onSelectJob={setSelectedJob}
            onApplyJob={handleApplyJob}
            onCreateAlert={(alert) => {
              setAlerts((prev) => [
                {
                  id: `al_${Date.now()}`,
                  domain: alert.domain,
                  location: alert.location,
                  experience: alert.experience,
                  salary: alert.salary,
                  active: true,
                  createdAt: new Date().toISOString().slice(0, 10),
                },
                ...prev,
              ]);
              flashCloudNotice('Job Alert saved! View or manage alerts in your Dashboard.');
            }}
            onOpenCandidateTool={(tab) => pushRoute(tab)}
            onBackHome={() => pushRoute('home')}
          />
        )}

        {activePage === 'auth' && (
          <AuthPage
            initialMode={authMode}
            accounts={accounts}
            currentAccount={currentAccount}
            pendingJob={pendingJob}
            redirectNotice={redirectNotice}
            onCreateAccount={handleCreateAccount}
            onUpdateAccount={handleUpdateAccount}
            onLoginSuccess={(account) => {
              setActiveEmployerId(null);
              setActiveAccountId(account.id);
              setRedirectNotice(null);
              if (!account.mobileVerified || !account.emailVerified) {
                setAuthMode('verify');
                pushRoute('auth');
              } else if (account.formStatus === 'not_started' || account.formStatus === 'draft') {
                pushRoute('application');
              } else {
                pushRoute('seeker-dashboard');
              }
            }}
            onProceedToApplication={() => pushRoute('application')}
            onBackHome={() => pushRoute('home')}
          />
        )}

        {activePage === 'application' && currentAccount && (
          <ApplicationFormPage
            account={currentAccount}
            pendingJob={pendingJob}
            onUpdateAccount={handleUpdateAccount}
            onBrowseJobs={() => {
              setFilters(DEFAULT_FILTERS);
              pushRoute('jobs');
            }}
            onOneClickApplyJob={(job) => {
              performOneClickApply(currentAccount, job);
              setPendingJob(null);
              pushRoute('seeker-dashboard');
            }}
            onBackHome={() => pushRoute('seeker-dashboard')}
          />
        )}

        {activePage === 'seeker-dashboard' && currentAccount && (
          <JobSeekerDashboard
            account={currentAccount}
            applications={applications}
            savedIds={savedIds}
            alerts={alerts}
            interviews={interviews}
            messages={messages}
            onUpdateAccount={handleUpdateAccount}
            onEditApplicationForm={() => pushRoute('application')}
            onSelectJob={setSelectedJob}
            onApplyJob={handleApplyJob}
            onWithdrawApplication={(appId) => {
              setApplications((prev) =>
                prev.map((a) => (a.id === appId ? { ...a, status: 'Withdrawn' as ApplicationStatus } : a))
              );
            }}
            onToggleSave={handleToggleSave}
            onSaveAlert={(alert) => {
              setAlerts((prev) => {
                const exists = prev.some((x) => x.id === alert.id);
                return exists ? prev.map((x) => (x.id === alert.id ? alert : x)) : [alert, ...prev];
              });
            }}
            onDeleteAlert={(alertId) => setAlerts((prev) => prev.filter((x) => x.id !== alertId))}
            onUpdateInterviewStatus={(interviewId, status) => {
              setInterviews((prev) => prev.map((i) => (i.id === interviewId ? { ...i, status } : i)));
            }}
            onSendMessage={(msg) => {
              setMessages((prev) => [
                {
                  ...msg,
                  id: `msg_${Date.now()}`,
                  sentAt: new Date().toLocaleString(),
                  read: false,
                },
                ...prev,
              ]);
            }}
            firebaseUser={firebaseUser}
            onGoogleSignIn={handleGoogleSignIn}
            onLogout={handleLogout}
          />
        )}

        {activePage === 'employer-auth' && (
          <EmployerAuthPage
            employers={employers}
            currentEmployer={currentEmployer}
            onCreateEmployer={handleCreateEmployer}
            onUpdateEmployer={handleUpdateEmployer}
            onLoginSuccess={(emp) => {
              setActiveAccountId(null);
              setActiveEmployerId(emp.id);
              if (emp.isVerifiedEmployer) pushRoute('employer-dashboard');
            }}
            onBackHome={() => pushRoute('home')}
          />
        )}

        {activePage === 'employer-dashboard' && currentEmployer && (
          <EmployerDashboard
            employer={currentEmployer}
            applications={applications}
            resumeBank={resumeBank}
            interviews={interviews}
            messages={messages}
            onUpdateEmployer={handleUpdateEmployer}
            onUpdateApplicationStatus={(appId, status) => {
              setApplications((prev) => prev.map((a) => (a.id === appId ? { ...a, status } : a)));
            }}
            onScheduleInterview={(interview) => {
              const newInt: PortalInterview = {
                ...interview,
                id: `int_${Date.now()}`,
                status: 'Scheduled',
              };
              setInterviews((prev) => [newInt, ...prev]);
              setApplications((prev) =>
                prev.map((a) =>
                  a.candidateId === interview.candidateId && a.jobTitle === interview.jobTitle
                    ? { ...a, status: 'Interview Scheduled' }
                    : a
                )
              );
            }}
            onSendMessage={(msg) => {
              setMessages((prev) => [
                {
                  ...msg,
                  id: `msg_${Date.now()}`,
                  sentAt: new Date().toLocaleString(),
                  read: false,
                },
                ...prev,
              ]);
            }}
            payments={payments}
            onRequestPlan={(plan: EmployerPlan) => {
              const newPay: EmployerPayment = {
                id: `pay_${Date.now()}`,
                employerId: currentEmployer.id,
                employerName: currentEmployer.contactName,
                companyType: currentEmployer.companyProfile.companyType,
                planName: plan.name,
                amountInr: plan.amountInr,
                status: 'Pending Verification',
                requestedAt: new Date().toISOString().slice(0, 10),
                referenceNote: 'Requested via Employer Dashboard — awaiting VCS verification.',
              };
              setPayments((prev) => [newPay, ...prev]);
              if (firebaseUser) {
                syncPaymentRequestToCloud(firebaseUser, {
                  id: newPay.id,
                  employerName: newPay.employerName,
                  planName: newPay.planName,
                  amountInr: newPay.amountInr,
                }).catch(() => {
                  // Non-blocking fallback
                });
              }
            }}
            onSubmitRequirement={handleSubmitEmployerRequirement}
            onLogout={handleLogout}
          />
        )}

        {activePage === 'industry' && (
          <IndustryPage
            info={activeIndustry}
            jobs={livePublicJobs}
            appliedIds={appliedIds}
            onSelectDomainSlug={(slug) => pushRoute('industry', slug)}
            onSelectJob={setSelectedJob}
            onApplyJob={handleApplyJob}
            onBackHome={() => pushRoute('home')}
            onViewAllJobs={(domain) => {
              setFilters({ ...DEFAULT_FILTERS, domain });
              pushRoute('jobs');
            }}
          />
        )}

        {activePage === 'resources' && (
          <ResourcesPage
            key={resourceTab}
            initialTab={resourceTab}
            articles={articles}
            onBackHome={() => pushRoute('home')}
            onStartRegistration={() => {
              if (!currentAccount) {
                setAuthMode('register');
                pushRoute('auth');
              } else {
                pushRoute('seeker-dashboard');
              }
            }}
          />
        )}

        {activePage === 'fresher-jobs' && (
          <JobSubsetPage
            mode="fresher"
            jobs={livePublicJobs}
            appliedIds={appliedIds}
            onSelectJob={setSelectedJob}
            onApplyJob={handleApplyJob}
            onBackHome={() => pushRoute('home')}
          />
        )}

        {activePage === 'walk-in-jobs' && (
          <JobSubsetPage
            mode="walkin"
            jobs={livePublicJobs}
            appliedIds={appliedIds}
            onSelectJob={setSelectedJob}
            onApplyJob={handleApplyJob}
            onBackHome={() => pushRoute('home')}
          />
        )}

        {activePage === 'wfh-jobs' && (
          <JobSubsetPage
            mode="wfh"
            jobs={livePublicJobs}
            appliedIds={appliedIds}
            onSelectJob={setSelectedJob}
            onApplyJob={handleApplyJob}
            onBackHome={() => pushRoute('home')}
          />
        )}

        {activePage === 'why-jobsnath' && (
          <WhyJobsNathPage
            onBackHome={() => pushRoute('home')}
            onBrowseJobs={() => {
              setFilters(DEFAULT_FILTERS);
              pushRoute('jobs');
            }}
          />
        )}

        {activePage === 'about' && (
          <AboutPortalPage
            onBackHome={() => pushRoute('home')}
            onContact={() => pushRoute('contact')}
          />
        )}

        {activePage === 'contact' && (
          <ContactPortalPage onBackHome={() => pushRoute('home')} />
        )}

        {activePage === 'privacy-policy' && (
          <PrivacyPolicyPage onBackHome={() => pushRoute('home')} />
        )}

        {activePage === 'terms-conditions' && (
          <TermsConditionsPage onBackHome={() => pushRoute('home')} />
        )}

        {activePage === 'disclaimer' && (
          <DisclaimerPage onBackHome={() => pushRoute('home')} />
        )}

        {(activePage === 'resume-builder' ||
          activePage === 'free-job-alerts' ||
          activePage === 'job-follow' ||
          activePage === 'job-suggest') && (
          <CandidateToolsPage
            initialTab={activePage}
            jobs={livePublicJobs}
            savedIds={savedIds}
            appliedIds={appliedIds}
            alerts={alerts}
            followPrefs={followPrefs}
            currentAccount={currentAccount}
            onTabChange={(tab) => pushRoute(tab)}
            onBackHome={() => pushRoute('home')}
            onToggleSave={handleToggleSave}
            onSelectJob={setSelectedJob}
            onApplyJob={handleApplyJob}
            onSaveAlert={(newAlert) => setAlerts((prev) => [newAlert, ...prev])}
            onDeleteAlert={(alertId) => setAlerts((prev) => prev.filter((a) => a.id !== alertId))}
            onToggleAlertActive={(alertId) =>
              setAlerts((prev) =>
                prev.map((a) => (a.id === alertId ? { ...a, active: !a.active } : a))
              )
            }
            onUpdateFollowPrefs={setFollowPrefs}
            onBrowseMatchingJobs={({ query, domain, location, experience }) => {
              setFilters({
                ...DEFAULT_FILTERS,
                query: query ?? '',
                domain: domain ?? 'All Domains',
                location: location ?? 'All Locations',
                experience: experience ?? 'All Experience',
              });
              pushRoute('jobs');
            }}
          />
        )}

        {activePage === 'sitemap' && (
          <SitemapViewPage
            onBackHome={() => pushRoute('home')}
            onNavigatePath={(path) => {
              const resolved = resolveRouteFromPath(path);
              pushRoute(resolved.page, resolved.industrySlug);
            }}
          />
        )}

        {activePage === 'robots' && (
          <RobotsViewPage onBackHome={() => pushRoute('home')} />
        )}
      </div>

      <Footer
        onNavigateHome={() => pushRoute('home')}
        onNavigateJobs={() => { setFilters(DEFAULT_FILTERS); pushRoute('jobs'); }}
        onSelectDomain={(domain) => { setFilters({ ...DEFAULT_FILTERS, domain }); pushRoute('jobs'); }}
        onSelectLocation={(location) => { setFilters({ ...DEFAULT_FILTERS, location }); pushRoute('jobs'); }}
        onNavigateIndustry={(slug) => pushRoute('industry', slug)}
        onNavigatePage={(page) => pushRoute(page)}
        onNavigateResources={(tab) => {
          setResourceTab(tab ?? 'overview');
          pushRoute('resources');
        }}
        onNavigateEmployerPortal={handleNavigateEmployerPortal}
        onScrollToSection={handleScrollToSection}
        onOpenInfo={setInfoTopic}
      />

      <FloatingContact />

      <MobileBottomNav
        activePage={activePage}
        savedCount={savedIds.size}
        isSavedView={filters.savedOnly}
        onHome={() => {
          setRedirectNotice(null);
          pushRoute('home');
        }}
        onFindJobs={() => {
          setFilters(DEFAULT_FILTERS);
          setRedirectNotice(null);
          pushRoute('jobs');
        }}
        onSaved={() => {
          setFilters({ ...DEFAULT_FILTERS, savedOnly: true });
          setRedirectNotice(null);
          pushRoute('jobs');
        }}
        onCreateProfile={() => {
          if (!currentAccount) {
            setAuthMode('register');
            pushRoute('auth');
          } else if (!currentAccount.mobileVerified || !currentAccount.emailVerified) {
            setAuthMode('verify');
            pushRoute('auth');
          } else {
            pushRoute('seeker-dashboard');
          }
        }}
        onApply={() => {
          if (!currentAccount) {
            setFilters(DEFAULT_FILTERS);
            pushRoute('jobs');
          } else if (!currentAccount.isVerifiedCandidate) {
            pushRoute('application');
          } else {
            setFilters(DEFAULT_FILTERS);
            pushRoute('jobs');
          }
        }}
      />

      <JobDetailDrawer
        job={selectedJob}
        isSaved={selectedJob ? savedIds.has(selectedJob.id) : false}
        isApplied={selectedJob ? appliedIds.has(selectedJob.id) : false}
        isVerifiedCandidate={Boolean(currentAccount?.isVerifiedCandidate)}
        onClose={() => setSelectedJob(null)}
        onToggleSave={handleToggleSave}
        onApplyJob={handleApplyJob}
        onSelectSimilarJob={(simJob) => setSelectedJob(simJob)}
      />

      <QuickApplyModal
        job={quickApplyJob}
        defaultName={currentAccount?.fullName ?? ''}
        defaultEmail={currentAccount?.email ?? ''}
        defaultMobile={currentAccount?.mobile ?? ''}
        onClose={() => setQuickApplyJob(null)}
        onSubmitApplication={handleGuestQuickApply}
        onSwitchToCreateProfile={() => {
          setAuthMode('register');
          pushRoute('auth');
        }}
      />

      <InfoModal
        topic={infoTopic}
        onClose={() => setInfoTopic(null)}
        onExploreJobs={() => { setFilters(DEFAULT_FILTERS); pushRoute('jobs'); }}
      />

      {/* Portal-only Apply Toast */}
      {applyToast && (
        <div
          className="fixed top-28 right-4 z-50 w-[min(92vw,390px)] bg-white rounded-2xl border border-green-200 shadow-2xl p-4 animate-modal-in"
          role="status"
          aria-live="polite"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="h-5 w-5 text-[#16A34A] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <div className="text-[13px] font-semibold text-slate-900">
                  Saved in VCS Resume Bank
                </div>
                <p className="mt-0.5 text-[12px] text-slate-600 leading-relaxed">
                  {applyToast.message}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setApplyToast(null)}
              className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
            {currentAccount ? (
              <button
                type="button"
                onClick={() => {
                  setApplyToast(null);
                  pushRoute('seeker-dashboard');
                }}
                className="px-3 py-1.5 rounded-lg bg-[#1D6FD8] text-white text-[12px] font-semibold cursor-pointer"
              >
                Open Dashboard
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setApplyToast(null);
                  setAuthMode('register');
                  pushRoute('auth');
                }}
                className="px-3 py-1.5 rounded-lg bg-[#1D6FD8] text-white text-[12px] font-semibold cursor-pointer"
              >
                Create Profile
              </button>
            )}
            <a
              href={buildWhatsAppApplyUrl(applyToast.job)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#16A34A] text-white text-[12px] font-semibold"
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>WhatsApp</span>
            </a>
            <a
              href={buildMailtoApplyUrl(applyToast.job)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-50 text-[#1D6FD8] text-[12px] font-semibold"
            >
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Email</span>
            </a>
            <a
              href={`tel:${BRAND.phoneIntl}`}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-[12px] font-semibold tabular-nums"
            >
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{BRAND.phone}</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
