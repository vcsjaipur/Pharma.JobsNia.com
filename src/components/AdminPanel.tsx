import { useMemo, useState, type FormEvent } from 'react';
import type { User as FirebaseUser } from 'firebase/auth';
import {
  AlertTriangle,
  ArrowLeft,
  BadgeCheck,
  BarChart3,
  BookOpen,
  Briefcase,
  Building2,
  CheckCircle2,
  Cloud,
  CloudOff,
  CreditCard,
  Download,
  Edit3,
  Eye,
  FilePlus2,
  FileText,
  LayoutDashboard,
  Lock,
  LogOut,
  Megaphone,
  Plus,
  Settings,
  ShieldBan,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { BRAND, PHARMA_DOMAINS } from '../data/jobs';
import type { BlogArticle } from '../data/industries';
import type { CandidateAccount } from '../types/candidate';
import {
  ADMIN_EMAIL,
  type CloudCandidateSubmission,
  type CloudEmployerRequirement,
  type ReviewStatus,
} from '../firebase';
import {
  triggerTextDownload,
  type ApplicationStatus,
  type EmployerAccount,
  type EmployerApplication,
  type EmployerPayment,
  type EmployerPaymentStatus,
  type ResumeBankCandidate,
} from '../types/portal';
import {
  AdminJobManager,
  type AdminJobRecord,
  type ManagedJobStatus,
} from './AdminJobManager';
import { AdminReviewWorkspace } from './AdminReviewWorkspace';

export type { AdminJobRecord, ManagedJobStatus };

export interface AdminBannerConfig {
  enabled: boolean;
  text: string;
}

export interface PortalContactSettings {
  brandName: string;
  websitePrimary: string;
  email: string;
  phone: string;
  address: string;
}

type AdminSection =
  | 'overview'
  | 'jobs'
  | 'candidate-reviews'
  | 'employer-reviews'
  | 'both-forms'
  | 'seekers'
  | 'employers'
  | 'applications'
  | 'resume-bank'
  | 'blog'
  | 'banners'
  | 'payments'
  | 'stats'
  | 'settings';

interface AdminPanelProps {
  firebaseUser: FirebaseUser | null;
  authReady?: boolean;
  isAuthorizedAdmin: boolean;
  authError: string | null;
  cloudConnected: boolean;
  onGoogleAdminSignIn: () => void;
  onLogout: () => void;
  onBackToPortal: () => void;
  jobs: AdminJobRecord[];
  onSaveJob: (job: AdminJobRecord) => void;
  onDeleteJob: (jobId: string) => void;
  onUpdateJobStatus: (
    jobId: string,
    status: ManagedJobStatus,
    verified?: boolean,
    adminNote?: string
  ) => void;
  candidateSubmissions: CloudCandidateSubmission[];
  employerRequirements: CloudEmployerRequirement[];
  onReviewCandidate: (id: string, status: ReviewStatus, comment: string) => void;
  onReviewEmployer: (
    id: string,
    status: ReviewStatus,
    comment: string,
    publishToJobs?: boolean
  ) => void;
  onDeleteCandidateSubmission: (id: string) => void;
  onDeleteEmployerRequirement: (id: string) => void;
  onAdminSubmitCandidate: (
    payload: Omit<
      CloudCandidateSubmission,
      'reviewStatus' | 'adminComment' | 'reviewedBy' | 'reviewedAtLabel' | 'createdAtLabel'
    >
  ) => void;
  onAdminSubmitEmployer: (
    payload: Omit<
      CloudEmployerRequirement,
      'reviewStatus' | 'adminComment' | 'reviewedBy' | 'reviewedAtLabel' | 'createdAtLabel'
    >
  ) => void;
  candidates: CandidateAccount[];
  blockedCandidateIds: string[];
  onToggleVerifyCandidate: (candidateId: string) => void;
  onToggleBlockCandidate: (candidateId: string) => void;
  employers: EmployerAccount[];
  blockedEmployerIds: string[];
  onToggleVerifyEmployer: (employerId: string) => void;
  onToggleBlockEmployer: (employerId: string) => void;
  applications: EmployerApplication[];
  onUpdateApplicationStatus: (appId: string, status: ApplicationStatus) => void;
  resumeBank: ResumeBankCandidate[];
  articles: BlogArticle[];
  onSaveArticle: (article: BlogArticle) => void;
  onDeleteArticle: (articleId: string) => void;
  bannerConfig: AdminBannerConfig;
  onUpdateBanner: (config: AdminBannerConfig) => void;
  contactSettings: PortalContactSettings;
  onUpdateContactSettings: (settings: PortalContactSettings) => void;
  payments: EmployerPayment[];
  onUpdatePaymentStatus: (paymentId: string, status: EmployerPaymentStatus) => void;
}

const APP_STATUS_OPTIONS: ApplicationStatus[] = [
  'Applied',
  'Viewed',
  'Shortlisted',
  'Interview Scheduled',
  'Selected',
];

export function AdminPanel({
  firebaseUser,
  authReady = true,
  isAuthorizedAdmin,
  authError,
  cloudConnected,
  onGoogleAdminSignIn,
  onLogout,
  onBackToPortal,
  jobs,
  onSaveJob,
  onDeleteJob,
  onUpdateJobStatus,
  candidateSubmissions,
  employerRequirements,
  onReviewCandidate,
  onReviewEmployer,
  onDeleteCandidateSubmission,
  onDeleteEmployerRequirement,
  onAdminSubmitCandidate,
  onAdminSubmitEmployer,
  candidates,
  blockedCandidateIds,
  onToggleVerifyCandidate,
  onToggleBlockCandidate,
  employers,
  blockedEmployerIds,
  onToggleVerifyEmployer,
  onToggleBlockEmployer,
  applications,
  onUpdateApplicationStatus,
  resumeBank,
  articles,
  onSaveArticle,
  onDeleteArticle,
  bannerConfig,
  onUpdateBanner,
  contactSettings,
  onUpdateContactSettings,
  payments,
  onUpdatePaymentStatus,
}: AdminPanelProps) {
  const [section, setSection] = useState<AdminSection>('overview');

  // Candidate detail modal (for registered accounts tab)
  const [viewingCandidate, setViewingCandidate] = useState<CandidateAccount | null>(null);

  // Resume bank filters
  const [rbDomain, setRbDomain] = useState('All Domains');
  const [rbQualification, setRbQualification] = useState('');
  const [rbExperience, setRbExperience] = useState('');
  const [rbLocation, setRbLocation] = useState('');
  const [rbSkills, setRbSkills] = useState('');

  // Blog editor state
  const [blogModalOpen, setBlogModalOpen] = useState(false);
  const [editingArticleId, setEditingArticleId] = useState<string | null>(null);
  const [articleTitle, setArticleTitle] = useState('');
  const [articleCategory, setArticleCategory] = useState('Career Guide');
  const [articleReadTime, setArticleReadTime] = useState('4 min read');
  const [articleSummary, setArticleSummary] = useState('');
  const [articleBody, setArticleBody] = useState('');

  // Banner & settings local forms
  const [bannerText, setBannerText] = useState(bannerConfig.text);
  const [bannerEnabled, setBannerEnabled] = useState(bannerConfig.enabled);
  const [bannerSaved, setBannerSaved] = useState(false);

  const [settingsForm, setSettingsForm] = useState<PortalContactSettings>(contactSettings);
  const [settingsSaved, setSettingsSaved] = useState(false);

  const filteredResumeBank = useMemo(() => {
    return resumeBank.filter((r) => {
      if (rbDomain !== 'All Domains' && r.domain !== rbDomain) return false;
      if (
        rbQualification.trim() &&
        !r.qualification.toLowerCase().includes(rbQualification.trim().toLowerCase())
      )
        return false;
      if (
        rbExperience.trim() &&
        !r.experience.toLowerCase().includes(rbExperience.trim().toLowerCase())
      )
        return false;
      if (
        rbLocation.trim() &&
        !`${r.location} ${r.preferredLocations.join(' ')}`
          .toLowerCase()
          .includes(rbLocation.trim().toLowerCase())
      )
        return false;
      if (rbSkills.trim() && !r.skills.join(' ').toLowerCase().includes(rbSkills.trim().toLowerCase()))
        return false;
      return true;
    });
  }, [resumeBank, rbDomain, rbQualification, rbExperience, rbLocation, rbSkills]);

  const domainStats = useMemo(() => {
    const counts = PHARMA_DOMAINS.map((domain) => ({
      domain,
      count: jobs.filter((j) => j.domain === domain).length,
      apps: applications.filter((a) => a.domain === domain).length,
    }));
    const maxCount = Math.max(1, ...counts.map((c) => c.count));
    return { counts, maxCount };
  }, [jobs, applications]);

  const pendingCandCount = useMemo(
    () => candidateSubmissions.filter((c) => c.reviewStatus === 'Pending').length,
    [candidateSubmissions]
  );
  const pendingEmpCount = useMemo(
    () => employerRequirements.filter((e) => e.reviewStatus === 'Pending').length,
    [employerRequirements]
  );
  const liveJobsCount = useMemo(
    () => jobs.filter((j) => j.status === 'Active').length,
    [jobs]
  );

  const openNewBlogModal = () => {
    setEditingArticleId(null);
    setArticleTitle('');
    setArticleCategory('Career Guide');
    setArticleReadTime('4 min read');
    setArticleSummary('');
    setArticleBody('');
    setBlogModalOpen(true);
  };

  const openEditBlogModal = (article: BlogArticle) => {
    setEditingArticleId(article.id);
    setArticleTitle(article.title);
    setArticleCategory(article.category);
    setArticleReadTime(article.readTime);
    setArticleSummary(article.summary);
    setArticleBody(article.content.join('\n\n'));
    setBlogModalOpen(true);
  };

  const handleBlogSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!articleTitle.trim() || !articleSummary.trim()) return;
    const paragraphs = articleBody
      .split(/\n{2,}|\n/)
      .map((p) => p.trim())
      .filter(Boolean);
    const existing = editingArticleId ? articles.find((a) => a.id === editingArticleId) : null;
    onSaveArticle({
      id: existing?.id ?? `blog_${Date.now()}`,
      title: articleTitle.trim(),
      category: articleCategory.trim() || 'Career Guide',
      readTime: articleReadTime.trim() || '4 min read',
      summary: articleSummary.trim(),
      content: paragraphs.length > 0 ? paragraphs : [articleSummary.trim()],
      publishedAt: existing?.publishedAt ?? new Date().toISOString().slice(0, 10),
    });
    setBlogModalOpen(false);
  };

  // External Google Sign-In Gate (strictly locked to authorized admin email)
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F4F7FB] flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl border border-[#DCE4EE] shadow-sm px-8 py-7 text-center space-y-2">
          <Lock className="h-6 w-6 text-[#1D6FD8] mx-auto" aria-hidden="true" />
          <div className="text-[14px] font-semibold text-[#0F2A56]">
            Verifying private admin session…
          </div>
          <div className="text-[12px] text-slate-500">
            Authorized account: {ADMIN_EMAIL}
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthorizedAdmin) {
    const signedInWrongAccount = Boolean(firebaseUser && !isAuthorizedAdmin);
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#EFF6FF] via-[#F4F7FB] to-[#F5F3FF] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl border border-[#DCE4EE] shadow-xl p-8 space-y-6">
          <div className="space-y-2 text-center">
            <span className="h-14 w-14 rounded-2xl bg-gradient-to-br from-[#1D6FD8] to-purple-600 text-white inline-flex items-center justify-center mx-auto shadow-md">
              <Lock className="h-6 w-6" aria-hidden="true" />
            </span>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#1D6FD8] pt-1">
              External Admin Console · Private Access
            </div>
            <h1 className="font-display text-2xl font-bold text-[#0F2A56]">
              {BRAND.name} Admin
            </h1>
            <p className="text-[13px] text-slate-500 leading-relaxed">
              Sign in with the authorized Google Admin account to manage job postings, candidate resumes &amp; forms, and employer requirements.
            </p>
          </div>

          {signedInWrongAccount && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-3.5 text-[13px] text-red-700 flex items-start gap-2.5">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <div className="font-semibold">Access Restricted</div>
                <div>
                  Signed in as <strong>{firebaseUser?.email}</strong>, which is not authorized for Admin access. Please sign in with <strong>{ADMIN_EMAIL}</strong>.
                </div>
              </div>
            </div>
          )}

          {authError && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-[12px] text-amber-800">
              {authError}
            </div>
          )}

          <div className="space-y-3">
            <button
              type="button"
              onClick={onGoogleAdminSignIn}
              className="w-full h-12 rounded-xl bg-gradient-to-r from-[#1D6FD8] to-purple-600 text-white text-[14px] font-semibold hover:opacity-95 shadow-md transition-opacity cursor-pointer inline-flex items-center justify-center gap-2.5"
            >
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              <span>
                {signedInWrongAccount ? 'Switch Google Account' : 'Sign In with Google (Admin)'}
              </span>
            </button>

            {signedInWrongAccount && (
              <button
                type="button"
                onClick={onLogout}
                className="w-full h-10 rounded-xl border border-slate-200 text-slate-700 text-[13px] font-medium hover:bg-slate-50 cursor-pointer"
              >
                Sign Out Current Account
              </button>
            )}
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-[12px] text-slate-600 space-y-1">
            <div className="font-semibold text-[#0F2A56]">Authorized Admin Account Only</div>
            <div>
              Only verified Google sign-in for{' '}
              <span className="font-semibold text-[#1D6FD8]">{ADMIN_EMAIL}</span> can unlock{' '}
              <span className="font-medium text-slate-800">pharma.jobsnia.com/admin</span>.
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 text-center">
            <button
              type="button"
              onClick={onBackToPortal}
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-600 hover:text-[#1D6FD8] cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Return to Public Portal</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const menuItems: Array<{
    id: AdminSection;
    label: string;
    icon: typeof LayoutDashboard;
    badge?: number;
  }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'jobs', label: 'Job Postings', icon: Briefcase, badge: liveJobsCount },
    {
      id: 'candidate-reviews',
      label: 'Candidate Forms & CVs',
      icon: UserCheck,
      badge: pendingCandCount || undefined,
    },
    {
      id: 'employer-reviews',
      label: 'Employer Requirements',
      icon: Building2,
      badge: pendingEmpCount || undefined,
    },
    { id: 'both-forms', label: 'Both Forms (Add/Test)', icon: FilePlus2 },
    { id: 'resume-bank', label: 'Resume Bank', icon: ShieldCheck },
    { id: 'seekers', label: 'Job Seekers', icon: Users },
    { id: 'employers', label: 'Registered Employers', icon: Building2 },
    { id: 'applications', label: 'Portal Applications', icon: FileText },
    { id: 'blog', label: 'Blog & Career Guide', icon: BookOpen },
    { id: 'banners', label: 'Announcement Banner', icon: Megaphone },
    { id: 'payments', label: 'Payments', icon: CreditCard },
    { id: 'stats', label: 'Domain Stats', icon: BarChart3 },
    { id: 'settings', label: 'Contact Settings', icon: Settings },
  ];

  const reviewerEmail = firebaseUser?.email || ADMIN_EMAIL;

  return (
    <div className="min-h-screen bg-[#F4F7FB]">
      {/* Standalone Private Admin Header */}
      <header className="bg-white border-b border-[#DCE4EE] sticky top-0 z-30">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="h-10 w-10 rounded-xl bg-gradient-to-br from-[#1D6FD8] to-purple-600 text-white inline-flex items-center justify-center shrink-0">
              <BadgeCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <div className="font-display text-[17px] font-bold text-[#0F2A56] leading-tight">
                {contactSettings.brandName} · External Admin
              </div>
              <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-2">
                <span>{reviewerEmail}</span>
                <span aria-hidden="true">·</span>
                <span
                  className={`inline-flex items-center gap-1 font-semibold ${
                    cloudConnected ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  {cloudConnected ? (
                    <>
                      <Cloud className="h-3 w-3" /> Live Cloud Connected
                    </>
                  ) : (
                    <>
                      <CloudOff className="h-3 w-3" /> Local Fallback
                    </>
                  )}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onBackToPortal}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DCE4EE] text-[12px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Public Portal</span>
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 border border-red-200 text-[12px] font-semibold text-red-700 hover:bg-red-100 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-[248px_1fr] gap-6 items-start">
        {/* Left Sidebar */}
        <aside className="bg-white rounded-2xl border border-[#DCE4EE] p-3 space-y-1 lg:sticky lg:top-20">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-colors cursor-pointer text-left ${
                  active
                    ? 'bg-[#EFF6FF] text-[#1D6FD8] font-bold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span className="inline-flex items-center gap-2.5 min-w-0">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-[11px] font-bold tabular-nums ${
                      item.id === 'jobs'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </aside>

        {/* Main Content Area */}
        <main className="space-y-6 min-w-0">
          {/* OVERVIEW / CANDIDATE REVIEWS / EMPLOYER REVIEWS / BOTH FORMS */}
          {(section === 'overview' ||
            section === 'candidate-reviews' ||
            section === 'employer-reviews' ||
            section === 'both-forms') && (
            <AdminReviewWorkspace
              mode={
                section === 'overview'
                  ? 'overview'
                  : section === 'candidate-reviews'
                  ? 'candidates'
                  : section === 'employer-reviews'
                  ? 'employers'
                  : 'forms'
              }
              reviewerEmail={reviewerEmail}
              cloudConnected={cloudConnected}
              candidateSubmissions={candidateSubmissions}
              employerRequirements={employerRequirements}
              liveJobsCount={liveJobsCount}
              resumeBankCount={resumeBank.length}
              onReviewCandidate={onReviewCandidate}
              onReviewEmployer={onReviewEmployer}
              onDeleteCandidate={onDeleteCandidateSubmission}
              onDeleteEmployer={onDeleteEmployerRequirement}
              onSubmitCandidateForm={onAdminSubmitCandidate}
              onSubmitEmployerForm={onAdminSubmitEmployer}
              onOpenJobsManager={() => setSection('jobs')}
              onSwitchMode={(nextMode) => {
                if (nextMode === 'overview') setSection('overview');
                else if (nextMode === 'candidates') setSection('candidate-reviews');
                else if (nextMode === 'employers') setSection('employer-reviews');
                else setSection('both-forms');
              }}
            />
          )}

          {/* FULL JOB POSTINGS MANAGEMENT */}
          {section === 'jobs' && (
            <AdminJobManager
              jobs={jobs}
              cloudConnected={cloudConnected}
              onSaveJob={onSaveJob}
              onDeleteJob={onDeleteJob}
              onUpdateJobStatus={onUpdateJobStatus}
            />
          )}

          {/* MANAGE JOB SEEKERS */}
          {section === 'seekers' && (
            <div className="bg-white rounded-2xl border border-[#DCE4EE] p-6 space-y-5">
              <div>
                <h2 className="font-display text-xl font-bold text-[#0F2A56]">
                  Registered Job Seekers ({candidates.length})
                </h2>
                <p className="text-[13px] text-slate-500">
                  Inspect candidate profiles, verify accounts, or block/unblock access.
                </p>
              </div>
              <div className="space-y-3">
                {candidates.map((cand) => {
                  const isBlocked = blockedCandidateIds.includes(cand.id);
                  return (
                    <div
                      key={cand.id}
                      className="rounded-xl border border-[#DCE4EE] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-slate-900">{cand.fullName}</span>
                          {cand.isVerifiedCandidate && (
                            <span className="inline-flex items-center gap-1 text-[12px] font-medium text-[#1D6FD8]">
                              <BadgeCheck className="h-3.5 w-3.5" /> Verified
                            </span>
                          )}
                          <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                              isBlocked ? 'bg-red-50 text-red-600' : 'bg-[#F0FDF4] text-[#15803D]'
                            }`}
                          >
                            {isBlocked ? 'Blocked' : 'Active'}
                          </span>
                        </div>
                        <div className="text-[13px] text-slate-600 tabular-nums">
                          {cand.email} · {cand.mobile} ·{' '}
                          {cand.formData.education.highestQualification || 'Qualification pending'}
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setViewingCandidate(cand)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#DCE4EE] text-[12px] font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" /> View Form
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleVerifyCandidate(cand.id)}
                          className="px-3 py-1.5 rounded-lg bg-[#EFF6FF] text-[#1D6FD8] text-[12px] font-semibold cursor-pointer"
                        >
                          {cand.isVerifiedCandidate ? 'Remove Verify' : 'Verify Candidate'}
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleBlockCandidate(cand.id)}
                          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[12px] font-semibold cursor-pointer ${
                            isBlocked ? 'bg-[#F0FDF4] text-[#15803D]' : 'bg-red-50 text-red-600'
                          }`}
                        >
                          <ShieldBan className="h-3.5 w-3.5" />
                          {isBlocked ? 'Unblock' : 'Block'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* MANAGE EMPLOYERS */}
          {section === 'employers' && (
            <div className="bg-white rounded-2xl border border-[#DCE4EE] p-6 space-y-5">
              <div>
                <h2 className="font-display text-xl font-bold text-[#0F2A56]">
                  Registered Employers ({employers.length})
                </h2>
                <p className="text-[13px] text-slate-500">
                  Verify corporate pharma employers before jobs go live on the portal.
                </p>
              </div>
              <div className="space-y-3">
                {employers.map((emp) => {
                  const isBlocked = blockedEmployerIds.includes(emp.id);
                  return (
                    <div
                      key={emp.id}
                      className="rounded-xl border border-[#DCE4EE] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-slate-900">
                            {emp.companyProfile.companyType}
                          </span>
                          {emp.isVerifiedEmployer && (
                            <span className="inline-flex items-center gap-1 text-[12px] font-medium text-[#15803D]">
                              <BadgeCheck className="h-3.5 w-3.5" /> Verified Employer
                            </span>
                          )}
                          <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                              isBlocked ? 'bg-red-50 text-red-600' : 'bg-[#F0FDF4] text-[#15803D]'
                            }`}
                          >
                            {isBlocked ? 'Blocked' : 'Active'}
                          </span>
                        </div>
                        <div className="text-[13px] text-slate-600 tabular-nums">
                          Contact: {emp.contactName} · {emp.email} · {emp.mobile} ·{' '}
                          {emp.companyProfile.location}
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onToggleVerifyEmployer(emp.id)}
                          className="px-3 py-1.5 rounded-lg bg-[#EFF6FF] text-[#1D6FD8] text-[12px] font-semibold cursor-pointer"
                        >
                          {emp.isVerifiedEmployer ? 'Unverify' : 'Verify Employer'}
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleBlockEmployer(emp.id)}
                          className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold cursor-pointer ${
                            isBlocked ? 'bg-[#F0FDF4] text-[#15803D]' : 'bg-red-50 text-red-600'
                          }`}
                        >
                          {isBlocked ? 'Unblock' : 'Block'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* MANAGE APPLICATIONS */}
          {section === 'applications' && (
            <div className="bg-white rounded-2xl border border-[#DCE4EE] p-6 space-y-5">
              <div>
                <h2 className="font-display text-xl font-bold text-[#0F2A56]">
                  Portal Applications ({applications.length})
                </h2>
                <p className="text-[13px] text-slate-500">
                  Update hiring pipeline status for applications submitted through the portal.
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[13px] border-collapse min-w-[700px]">
                  <thead>
                    <tr className="border-b border-[#DCE4EE] text-slate-500">
                      <th className="py-2.5 pr-3 font-medium">Candidate</th>
                      <th className="py-2.5 px-3 font-medium">Job Title</th>
                      <th className="py-2.5 px-3 font-medium">Domain</th>
                      <th className="py-2.5 px-3 font-medium">Date</th>
                      <th className="py-2.5 pl-3 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6ECF2]">
                    {applications.map((app) => (
                      <tr key={app.id}>
                        <td className="py-3 pr-3">
                          <div className="font-semibold text-slate-900">{app.candidateName}</div>
                          <div className="text-[12px] text-slate-500">
                            {app.qualification} · {app.experience}
                          </div>
                        </td>
                        <td className="py-3 px-3 text-slate-800">{app.jobTitle}</td>
                        <td className="py-3 px-3 text-slate-600">{app.domain}</td>
                        <td className="py-3 px-3 text-slate-500 tabular-nums">{app.appliedAt}</td>
                        <td className="py-3 pl-3">
                          <select
                            value={app.status}
                            onChange={(e) =>
                              onUpdateApplicationStatus(app.id, e.target.value as ApplicationStatus)
                            }
                            className="h-9 px-2.5 rounded-lg border border-[#DCE4EE] bg-white text-[12px] font-medium text-slate-700"
                          >
                            {APP_STATUS_OPTIONS.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                            <option value="Withdrawn">Withdrawn</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* MANAGE RESUME BANK */}
          {section === 'resume-bank' && (
            <div className="bg-white rounded-2xl border border-[#DCE4EE] p-6 space-y-5">
              <div>
                <h2 className="font-display text-xl font-bold text-[#0F2A56]">
                  Resume Bank ({filteredResumeBank.length} of {resumeBank.length})
                </h2>
                <p className="text-[13px] text-slate-500">
                  Filter verified candidate resumes saved through the VCS portal and download CVs.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                <select
                  value={rbDomain}
                  onChange={(e) => setRbDomain(e.target.value)}
                  className="h-10 px-3 rounded-xl border border-[#DCE4EE] bg-white text-[13px]"
                >
                  <option value="All Domains">All Domains</option>
                  {PHARMA_DOMAINS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                <input
                  value={rbQualification}
                  onChange={(e) => setRbQualification(e.target.value)}
                  placeholder="Qualification (e.g. M.Pharm)"
                  className="h-10 px-3 rounded-xl border border-[#DCE4EE] text-[13px]"
                />
                <input
                  value={rbExperience}
                  onChange={(e) => setRbExperience(e.target.value)}
                  placeholder="Experience (e.g. 3 Years)"
                  className="h-10 px-3 rounded-xl border border-[#DCE4EE] text-[13px]"
                />
                <input
                  value={rbLocation}
                  onChange={(e) => setRbLocation(e.target.value)}
                  placeholder="Location (e.g. Jaipur)"
                  className="h-10 px-3 rounded-xl border border-[#DCE4EE] text-[13px]"
                />
                <input
                  value={rbSkills}
                  onChange={(e) => setRbSkills(e.target.value)}
                  placeholder="Skills (e.g. HPLC, CAPA)"
                  className="h-10 px-3 rounded-xl border border-[#DCE4EE] text-[13px]"
                />
              </div>
              <div className="space-y-3">
                {filteredResumeBank.map((r) => (
                  <div
                    key={r.id}
                    className="rounded-xl border border-[#DCE4EE] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-slate-900">{r.fullName}</span>
                        {r.verifiedCandidate && (
                          <span className="inline-flex items-center gap-1 text-[12px] font-medium text-[#1D6FD8]">
                            <BadgeCheck className="h-3.5 w-3.5" /> Verified
                          </span>
                        )}
                        <span className="text-[12px] text-[#15803D] font-medium tabular-nums">
                          Score: {r.resumeScore}/100
                        </span>
                      </div>
                      <div className="text-[13px] text-slate-600">
                        {r.domain} · {r.qualification} · {r.experience} · {r.location}
                      </div>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {r.skills.slice(0, 6).map((s) => (
                          <span
                            key={s}
                            className="px-2 py-0.5 rounded-md bg-slate-100 text-[11px] text-slate-700"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        triggerTextDownload(
                          r.resumeFileName.replace(/\.(pdf|docx?)$/i, '') + '_VCS_Summary.txt',
                          [
                            `${contactSettings.brandName} — Verified Resume Bank Record`,
                            `Website: ${contactSettings.websitePrimary}`,
                            `Candidate: ${r.fullName}`,
                            `Email: ${r.email} | Mobile: ${r.mobile}`,
                            `Domain: ${r.domain} | Designation: ${r.designation}`,
                            `Qualification: ${r.qualification} (${r.specialization})`,
                            `Experience: ${r.experience} | Expected CTC: ${r.salaryExpectation}`,
                            `Location: ${r.location}`,
                            `Skills: ${r.skills.join(', ')}`,
                            `Summary: ${r.profileSummary}`,
                          ].join('\n')
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#EFF6FF] text-[#1D6FD8] text-[12px] font-semibold shrink-0 cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" /> Download Resume
                    </button>
                  </div>
                ))}
                {filteredResumeBank.length === 0 && (
                  <div className="text-center py-8 text-[14px] text-slate-500">
                    No matching candidate resumes found.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* MANAGE BLOG */}
          {section === 'blog' && (
            <div className="bg-white rounded-2xl border border-[#DCE4EE] p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#0F2A56]">
                    Manage Blog &amp; Career Guide ({articles.length})
                  </h2>
                  <p className="text-[13px] text-slate-500">
                    Articles added or edited here appear live under Resources &rarr; Blog / Guide.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openNewBlogModal}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1D6FD8] text-white text-[13px] font-semibold cursor-pointer"
                >
                  <Plus className="h-4 w-4" /> Add Article
                </button>
              </div>
              <div className="space-y-3">
                {articles.map((art) => (
                  <div
                    key={art.id}
                    className="rounded-xl border border-[#DCE4EE] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="text-[12px] font-medium text-[#1D6FD8]">
                        {art.category} · {art.readTime} · {art.publishedAt}
                      </div>
                      <div className="font-semibold text-slate-900">{art.title}</div>
                      <div className="text-[13px] text-slate-600">{art.summary}</div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditBlogModal(art)}
                        className="p-2 rounded-lg text-[#1D6FD8] hover:bg-[#EFF6FF] cursor-pointer"
                        title="Edit Article"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteArticle(art.id)}
                        className="p-2 rounded-lg text-red-500 hover:bg-red-50 cursor-pointer"
                        title="Delete Article"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* MANAGE BANNERS */}
          {section === 'banners' && (
            <div className="bg-white rounded-2xl border border-[#DCE4EE] p-6 space-y-5 max-w-2xl">
              <div>
                <h2 className="font-display text-xl font-bold text-[#0F2A56]">
                  Announcement Banner
                </h2>
                <p className="text-[13px] text-slate-500">
                  Optionally enable a clean, thin announcement banner at the top of the portal.
                </p>
              </div>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={bannerEnabled}
                  onChange={(e) => {
                    setBannerEnabled(e.target.checked);
                    setBannerSaved(false);
                  }}
                  className="h-4 w-4 rounded border-slate-300 text-[#1D6FD8]"
                />
                <span className="text-[14px] font-medium text-slate-800">
                  Show Announcement Banner on Portal
                </span>
              </label>
              <div>
                <label className="block text-[13px] font-medium text-slate-700 mb-1.5">
                  Banner Message
                </label>
                <input
                  value={bannerText}
                  onChange={(e) => {
                    setBannerText(e.target.value);
                    setBannerSaved(false);
                  }}
                  placeholder="Verified Walk-in Drives this week across Jaipur & Hyderabad — Apply free on portal."
                  className="w-full h-11 px-3.5 rounded-xl border border-[#DCE4EE] text-[14px]"
                />
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onUpdateBanner({ enabled: bannerEnabled, text: bannerText.trim() });
                    setBannerSaved(true);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-[#1D6FD8] text-white text-[13px] font-semibold cursor-pointer"
                >
                  Save Banner Settings
                </button>
                {bannerSaved && (
                  <span className="inline-flex items-center gap-1 text-[13px] font-medium text-[#15803D]">
                    <CheckCircle2 className="h-4 w-4" /> Saved
                  </span>
                )}
              </div>
            </div>
          )}

          {/* MANAGE PAYMENTS */}
          {section === 'payments' && (() => {
            const paidRevenue = payments
              .filter((p) => p.status === 'Paid')
              .reduce((sum, p) => sum + p.amountInr, 0);
            const pendingCount = payments.filter((p) => p.status === 'Pending Verification').length;

            return (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  <div className="bg-white rounded-2xl border border-emerald-200 p-6 shadow-sm">
                    <div className="text-[13px] text-slate-500 font-medium">Total Verified Revenue</div>
                    <div className="mt-2 font-display text-3xl font-bold text-emerald-700 tabular-nums">
                      ₹{paidRevenue.toLocaleString('en-IN')}
                    </div>
                  </div>
                  <div className="bg-white rounded-2xl border border-blue-200 p-6 shadow-sm">
                    <div className="text-[13px] text-slate-500 font-medium">Pending Requests</div>
                    <div className="mt-2 font-display text-3xl font-bold text-[#1D6FD8] tabular-nums">
                      {pendingCount}
                    </div>
                  </div>
                  <div className="bg-white rounded-2xl border border-[#DCE4EE] p-6 shadow-sm">
                    <div className="text-[13px] text-slate-500 font-medium">Total Records</div>
                    <div className="mt-2 font-display text-3xl font-bold text-slate-900 tabular-nums">
                      {payments.length}
                    </div>
                  </div>
                </div>
                <div className="bg-white rounded-2xl border border-[#DCE4EE] p-6 space-y-5">
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#0F2A56]">
                      Employer Payments ({payments.length})
                    </h2>
                    <p className="text-[13px] text-slate-500">
                      Approve, reject, or refund employer plan requests.
                    </p>
                  </div>
                  <div className="space-y-3">
                    {payments.map((pay) => (
                      <div
                        key={pay.id}
                        className="rounded-xl border border-[#DCE4EE] p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-slate-900">{pay.planName}</span>
                            <span className="font-bold text-emerald-700 tabular-nums">
                              ₹{pay.amountInr.toLocaleString('en-IN')}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                                pay.status === 'Paid'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : pay.status === 'Pending Verification'
                                  ? 'bg-blue-50 text-[#1D6FD8]'
                                  : pay.status === 'Refunded'
                                  ? 'bg-amber-50 text-amber-700'
                                  : 'bg-red-50 text-red-600'
                              }`}
                            >
                              {pay.status}
                            </span>
                          </div>
                          <div className="text-[13px] text-slate-600 tabular-nums">
                            {pay.employerName} · {pay.companyType} · {pay.requestedAt}
                          </div>
                          <div className="text-[12px] text-slate-500">{pay.referenceNote}</div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {pay.status !== 'Paid' && (
                            <button
                              type="button"
                              onClick={() => onUpdatePaymentStatus(pay.id, 'Paid')}
                              className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-[12px] font-semibold hover:bg-emerald-700 cursor-pointer"
                            >
                              Approve / Mark Paid
                            </button>
                          )}
                          {pay.status === 'Pending Verification' && (
                            <button
                              type="button"
                              onClick={() => onUpdatePaymentStatus(pay.id, 'Rejected')}
                              className="px-3 py-1.5 rounded-lg bg-red-50 text-red-600 text-[12px] font-semibold hover:bg-red-100 cursor-pointer"
                            >
                              Reject
                            </button>
                          )}
                          {pay.status === 'Paid' && (
                            <button
                              type="button"
                              onClick={() => onUpdatePaymentStatus(pay.id, 'Refunded')}
                              className="px-3 py-1.5 rounded-lg bg-amber-50 text-amber-700 text-[12px] font-semibold hover:bg-amber-100 cursor-pointer"
                            >
                              Mark Refunded
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* VIEW STATS */}
          {section === 'stats' && (
            <div className="bg-white rounded-2xl border border-[#DCE4EE] p-6 space-y-6">
              <div>
                <h2 className="font-display text-xl font-bold text-[#0F2A56]">
                  Portal Domain Statistics
                </h2>
                <p className="text-[13px] text-slate-500">
                  Distribution of Verified Jobs and Portal Applications across all 10 pharma domains.
                </p>
              </div>
              <div className="space-y-4">
                {domainStats.counts.map((row) => (
                  <div key={row.domain} className="space-y-1.5">
                    <div className="flex items-center justify-between text-[13px]">
                      <span className="font-medium text-slate-800">{row.domain}</span>
                      <span className="text-slate-500 tabular-nums">
                        {row.count} Jobs · {row.apps} Apps
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#1D6FD8] to-purple-600"
                        style={{
                          width: `${Math.max(6, (row.count / domainStats.maxCount) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SETTINGS */}
          {section === 'settings' && (
            <div className="bg-white rounded-2xl border border-[#DCE4EE] p-6 space-y-5 max-w-2xl">
              <div>
                <h2 className="font-display text-xl font-bold text-[#0F2A56]">
                  Portal Contact &amp; Branding Settings
                </h2>
                <p className="text-[13px] text-slate-500">
                  Keep websites, brand name, email, and call number updated.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-[13px] font-medium text-slate-700 mb-1">Brand Name</label>
                  <input
                    value={settingsForm.brandName}
                    onChange={(e) => {
                      setSettingsForm({ ...settingsForm, brandName: e.target.value });
                      setSettingsSaved(false);
                    }}
                    className="w-full h-10 px-3.5 rounded-xl border border-[#DCE4EE] text-[14px]"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-slate-700 mb-1">Primary Website</label>
                  <input
                    value={settingsForm.websitePrimary}
                    onChange={(e) => {
                      setSettingsForm({ ...settingsForm, websitePrimary: e.target.value });
                      setSettingsSaved(false);
                    }}
                    className="w-full h-10 px-3.5 rounded-xl border border-[#DCE4EE] text-[14px]"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-slate-700 mb-1">Official Email</label>
                  <input
                    value={settingsForm.email}
                    onChange={(e) => {
                      setSettingsForm({ ...settingsForm, email: e.target.value });
                      setSettingsSaved(false);
                    }}
                    className="w-full h-10 px-3.5 rounded-xl border border-[#DCE4EE] text-[14px]"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-slate-700 mb-1">Call Number</label>
                  <input
                    value={settingsForm.phone}
                    onChange={(e) => {
                      setSettingsForm({
                        ...settingsForm,
                        phone: e.target.value.replace(/\D/g, '').slice(0, 12),
                      });
                      setSettingsSaved(false);
                    }}
                    className="w-full h-10 px-3.5 rounded-xl border border-[#DCE4EE] text-[14px] tabular-nums"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[13px] font-medium text-slate-700 mb-1">Office Address</label>
                  <input
                    value={settingsForm.address}
                    onChange={(e) => {
                      setSettingsForm({ ...settingsForm, address: e.target.value });
                      setSettingsSaved(false);
                    }}
                    className="w-full h-10 px-3.5 rounded-xl border border-[#DCE4EE] text-[14px]"
                  />
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onUpdateContactSettings(settingsForm);
                    setSettingsSaved(true);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-[#1D6FD8] text-white text-[13px] font-semibold cursor-pointer"
                >
                  Save Contact Settings
                </button>
                {settingsSaved && (
                  <span className="inline-flex items-center gap-1 text-[13px] font-medium text-[#15803D]">
                    <CheckCircle2 className="h-4 w-4" /> Updated
                  </span>
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Candidate Full Application Modal */}
      {viewingCandidate && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4"
          onClick={() => setViewingCandidate(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-white rounded-2xl border border-[#DCE4EE] shadow-2xl p-6 space-y-4 max-h-[85vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-display text-xl font-bold text-[#0F2A56]">
                  {viewingCandidate.fullName}
                </h3>
                <p className="text-[13px] text-slate-500">
                  {viewingCandidate.email} · {viewingCandidate.mobile} · ID:{' '}
                  {viewingCandidate.applicationId || 'Pending'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewingCandidate(null)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px] bg-slate-50 rounded-xl p-4">
              <div><span className="text-slate-500">Qualification:</span> {viewingCandidate.formData.education.highestQualification || '—'}</div>
              <div><span className="text-slate-500">Specialization:</span> {viewingCandidate.formData.education.specialization || '—'}</div>
              <div><span className="text-slate-500">Current Domain:</span> {viewingCandidate.formData.professional.currentDomain || '—'}</div>
              <div><span className="text-slate-500">Experience:</span> {viewingCandidate.formData.professional.experienceYears}Y {viewingCandidate.formData.professional.experienceMonths}M</div>
              <div><span className="text-slate-500">Location:</span> {viewingCandidate.formData.personal.currentLocation || viewingCandidate.formData.personal.city || '—'}</div>
              <div><span className="text-slate-500">Resume File:</span> {viewingCandidate.formData.documents.resume?.name || 'Not uploaded'}</div>
            </div>
            <div className="text-[13px] space-y-1">
              <div className="font-semibold text-slate-800">Skills</div>
              <div className="flex flex-wrap gap-1.5">
                {viewingCandidate.formData.professional.skills.map((s) => (
                  <span key={s} className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[12px]">
                    {s}
                  </span>
                ))}
                {viewingCandidate.formData.professional.skills.length === 0 && (
                  <span className="text-slate-400">No skills added yet</span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Blog Article Add/Edit Modal */}
      {blogModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4"
          onClick={() => setBlogModalOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleBlogSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white rounded-2xl border border-[#DCE4EE] shadow-2xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#0F2A56]">
                {editingArticleId ? 'Edit Blog Article' : 'Add Blog Article'}
              </h3>
              <button
                type="button"
                onClick={() => setBlogModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3 text-[13px]">
              <input
                required
                placeholder="Article Title"
                value={articleTitle}
                onChange={(e) => setArticleTitle(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#DCE4EE]"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  placeholder="Category"
                  value={articleCategory}
                  onChange={(e) => setArticleCategory(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-[#DCE4EE]"
                />
                <input
                  placeholder="Read Time (e.g. 4 min read)"
                  value={articleReadTime}
                  onChange={(e) => setArticleReadTime(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-[#DCE4EE]"
                />
              </div>
              <textarea
                required
                rows={2}
                placeholder="Short Summary"
                value={articleSummary}
                onChange={(e) => setArticleSummary(e.target.value)}
                className="w-full p-3 rounded-lg border border-[#DCE4EE]"
              />
              <textarea
                rows={5}
                placeholder="Full article paragraphs (separate by blank line)"
                value={articleBody}
                onChange={(e) => setArticleBody(e.target.value)}
                className="w-full p-3 rounded-lg border border-[#DCE4EE]"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setBlogModalOpen(false)}
                className="px-4 py-2 rounded-lg border border-[#DCE4EE] text-[13px] font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-[#1D6FD8] text-white text-[13px] font-semibold cursor-pointer"
              >
                Save Article
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
