import { useMemo, useState, type ChangeEvent } from 'react';
import {
  BadgeCheck,
  Bell,
  Bookmark,
  Calendar,
  CheckCircle2,
  Cloud,
  Download,
  FileText,
  Headphones,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  Phone,
  Plus,
  Send,
  Settings,
  Sparkles,
  Trash2,
  Upload,
  User,
  X,
} from 'lucide-react';
import type { User as FirebaseUser } from 'firebase/auth';
import { BRAND, PHARMA_DOMAINS, PHARMA_JOBS, formatSalaryDisplay, type PharmaJob } from '../data/jobs';
import {
  formatFileSize,
  hashPasswordLocal,
  type CandidateAccount,
  type UploadedFileMeta,
} from '../types/candidate';
import {
  triggerTextDownload,
  type EmployerApplication,
  type PortalInterview,
  type PortalJobAlert,
  type PortalMessage,
} from '../types/portal';

type SeekerTab =
  | 'dashboard'
  | 'profile'
  | 'form'
  | 'resume'
  | 'applications'
  | 'saved'
  | 'recommended'
  | 'alerts'
  | 'interviews'
  | 'messages'
  | 'talk-vcs'
  | 'settings'
  | 'help';

interface JobSeekerDashboardProps {
  account: CandidateAccount;
  applications: EmployerApplication[];
  savedIds: Set<string>;
  alerts: PortalJobAlert[];
  interviews: PortalInterview[];
  messages: PortalMessage[];
  onUpdateAccount: (updated: CandidateAccount) => void;
  onEditApplicationForm: () => void;
  onSelectJob: (job: PharmaJob) => void;
  onApplyJob: (job: PharmaJob) => void;
  onWithdrawApplication: (applicationId: string) => void;
  onToggleSave: (jobId: string) => void;
  onSaveAlert: (alert: PortalJobAlert) => void;
  onDeleteAlert: (alertId: string) => void;
  onUpdateInterviewStatus: (interviewId: string, status: PortalInterview['status']) => void;
  onSendMessage: (msg: Omit<PortalMessage, 'id' | 'sentAt' | 'read'>) => void;
  firebaseUser: FirebaseUser | null;
  onGoogleSignIn: () => void;
  onLogout: () => void;
}

const SIDEBAR_ITEMS: Array<{ id: SeekerTab; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'dashboard', label: 'My Dashboard', icon: LayoutDashboard },
  { id: 'profile', label: 'My Profile', icon: User },
  { id: 'form', label: 'My Application Form', icon: FileText },
  { id: 'resume', label: 'My Resume', icon: Upload },
  { id: 'applications', label: 'My Applications', icon: CheckCircle2 },
  { id: 'saved', label: 'Saved Verified Jobs', icon: Bookmark },
  { id: 'recommended', label: 'Recommended Jobs', icon: Sparkles },
  { id: 'alerts', label: 'Job Alerts', icon: Bell },
  { id: 'interviews', label: 'Interview Invites', icon: Calendar },
  { id: 'messages', label: 'Messages', icon: MessageSquare },
  { id: 'talk-vcs', label: 'Talk to VCS Team', icon: Headphones },
  { id: 'settings', label: 'Settings', icon: Settings },
  { id: 'help', label: 'Help', icon: HelpCircle },
];

function computeCompleteness(acc: CandidateAccount): number {
  let score = 20;
  if (acc.mobileVerified) score += 10;
  if (acc.emailVerified) score += 10;
  if (acc.formData.personal.city) score += 10;
  if (acc.formData.education.highestQualification) score += 15;
  if (acc.formData.professional.skills.length > 0) score += 10;
  if (acc.formData.preference.applyingForDomain) score += 10;
  if (acc.formData.documents.resume) score += 15;
  return Math.min(100, score);
}

function computeResumeScore(acc: CandidateAccount): number {
  if (!acc.formData.documents.resume) return 0;
  let score = 60;
  if (acc.formData.education.highestQualification) score += 8;
  if (acc.formData.professional.skills.length >= 3) score += 12;
  if (acc.formData.education.certifications.length > 0) score += 6;
  if (acc.formData.declaration.coverNote.trim().length > 15) score += 6;
  if (acc.isVerifiedCandidate) score += 8;
  return Math.min(98, score);
}

const inputCls =
  'w-full h-10 px-3.5 rounded-lg border border-[#E6ECF2] bg-white text-[14px] text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1D6FD8]/30 focus:border-[#1D6FD8]';

export function JobSeekerDashboard({
  account,
  applications,
  savedIds,
  alerts,
  interviews,
  messages,
  onUpdateAccount,
  onEditApplicationForm,
  onSelectJob,
  onApplyJob,
  onWithdrawApplication,
  onToggleSave,
  onSaveAlert,
  onDeleteAlert,
  onUpdateInterviewStatus,
  onSendMessage,
  firebaseUser,
  onGoogleSignIn,
  onLogout,
}: JobSeekerDashboardProps) {
  const [activeTab, setActiveTab] = useState<SeekerTab>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notice, setNotice] = useState('');

  // Quick Profile edit state
  const [editProfileLocation, setEditProfileLocation] = useState(account.formData.personal.currentLocation);
  const [editProfileTitle, setEditProfileTitle] = useState(account.formData.professional.currentTitle);
  const [editProfileCtc, setEditProfileCtc] = useState(account.formData.professional.expectedCtc);
  const [editProfileNotice, setEditProfileNotice] = useState(account.formData.professional.noticePeriod);

  // Alert creation state
  const [alertDomain, setAlertDomain] = useState<string>('Quality Assurance');
  const [alertLocation, setAlertLocation] = useState('Jaipur');
  const [alertSalary, setAlertSalary] = useState('₹5 - 12 LPA');
  const [alertExp, setAlertExp] = useState('3-6 Years');

  // Message reply state
  const [replySubject, setReplySubject] = useState('');
  const [replyBody, setReplyBody] = useState('');

  // Settings state
  const [newPassword, setNewPassword] = useState('');
  const [newMobile, setNewMobile] = useState(account.mobile);
  const [newEmail, setNewEmail] = useState(account.email);
  const [emailNotifEnabled, setEmailNotifEnabled] = useState(true);

  const completeness = computeCompleteness(account);
  const resumeScore = computeResumeScore(account);
  const myApps = applications.filter((a) => a.candidateId === account.id);
  const myInterviews = interviews.filter((i) => i.candidateId === account.id);
  const myMessages = messages.filter(
    (m) => m.toRole === 'Candidate' || m.fromRole === 'Candidate'
  );
  const appliedJobIds = useMemo(() => new Set(myApps.filter((a) => a.status !== 'Withdrawn').map((a) => a.jobId)), [myApps]);

  const shortlistedCount = myApps.filter((a) => a.status === 'Shortlisted').length;
  const interviewCount = myApps.filter((a) => a.status === 'Interview Scheduled').length + myInterviews.length > 0
    ? Math.max(myApps.filter((a) => a.status === 'Interview Scheduled').length, myInterviews.length)
    : 0;
  const savedJobs = PHARMA_JOBS.filter((j) => savedIds.has(j.id));

  const recommendedJobs = useMemo(() => {
    const preferredDomain =
      account.formData.preference.applyingForDomain || account.formData.professional.currentDomain;
    const preferredLoc = account.formData.personal.city || '';
    const scored = PHARMA_JOBS.map((job) => {
      let score = 0;
      if (preferredDomain && job.domain === preferredDomain) score += 4;
      if (preferredLoc && job.location.toLowerCase().includes(preferredLoc.toLowerCase())) score += 2;
      if (
        account.formData.professional.candidateType === 'Fresher' && job.isFresher
      ) score += 3;
      return { job, score };
    })
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
      .map((x) => x.job);
    return scored;
  }, [account]);

  const flash = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(''), 3000);
  };

  const handleResumeUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      flash('Resume exceeds 5 MB limit.');
      return;
    }
    const meta: UploadedFileMeta = {
      name: file.name,
      sizeBytes: file.size,
      type: file.type || 'application/pdf',
      uploadedAt: new Date().toISOString(),
    };
    onUpdateAccount({
      ...account,
      formData: {
        ...account.formData,
        documents: {
          ...account.formData.documents,
          resume: meta,
        },
      },
    });
    flash('New resume uploaded and saved in VCS Resume Bank.');
    event.target.value = '';
  };

  const handleDownloadResume = () => {
    const name = account.formData.documents.resume?.name || `${account.fullName.replace(/\s+/g, '_')}_Resume.txt`;
    const summary = `VERIFIED PHARMA CANDIDATE RESUME — ${BRAND.name}\n${BRAND.websitePrimary}\n\nName: ${account.fullName}\nEmail: ${account.email}\nMobile: ${account.mobile}\nLocation: ${account.formData.personal.currentLocation}\nQualification: ${account.formData.education.highestQualification} (${account.formData.education.specialization})\nExperience: ${account.formData.professional.experienceYears} Years ${account.formData.professional.experienceMonths} Months\nCurrent/Last Title: ${account.formData.professional.currentTitle}\nDomain: ${account.formData.preference.applyingForDomain || account.formData.professional.currentDomain}\nSkills: ${account.formData.professional.skills.join(', ')}\nExpected CTC: ${account.formData.professional.expectedCtc}\nNotice Period: ${account.formData.professional.noticePeriod}\nOriginal File: ${name}\nStatus: Verified Candidate (Resume Score: ${resumeScore}/100)\n`;
    triggerTextDownload(name.replace(/\.(pdf|docx?)$/i, '_VCS_Summary.txt'), summary);
  };

  const statusColor = (status: EmployerApplication['status']) => {
    if (status === 'Shortlisted' || status === 'Selected' || status === 'Hired') return 'text-[#15803D] bg-[#F0FDF4] border-green-200';
    if (status === 'Interview Scheduled' || status === 'Viewed') return 'text-[#1D6FD8] bg-[#EFF6FF] border-blue-200';
    if (status === 'Withdrawn') return 'text-slate-500 bg-slate-100 border-slate-200';
    return 'text-slate-700 bg-[#F7F9FC] border-[#E6ECF2]';
  };

  return (
    <div className="bg-[#F7F9FC] min-h-[calc(100vh-140px)]">
      {/* Clean Soft Blue Top Dashboard Header */}
      <div className="bg-white border-b border-[#E6ECF2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((p) => !p)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-[#EFF6FF]"
              aria-label="Toggle dashboard menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <div className="h-11 w-11 rounded-full bg-[#EFF6FF] border border-blue-200 text-[#1D6FD8] font-display font-semibold text-sm inline-flex items-center justify-center shrink-0 overflow-hidden">
              {account.formData.personal.profilePhoto?.previewDataUrl ? (
                <img
                  src={account.formData.personal.profilePhoto.previewDataUrl}
                  alt={account.fullName}
                  className="h-full w-full object-cover"
                />
              ) : (
                account.fullName
                  .split(' ')
                  .map((p) => p[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase()
              )}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-lg font-semibold text-slate-900 truncate">
                  Welcome, {account.fullName}
                </h1>
                <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#1D6FD8]">
                  <BadgeCheck className="h-4 w-4" aria-hidden="true" />
                  Verified Candidate
                </span>
              </div>
              <div className="text-[12px] text-slate-500 flex flex-wrap items-center gap-x-3 gap-y-0.5 tabular-nums">
                <span>Profile {completeness}% Complete</span>
                <span aria-hidden="true">·</span>
                <span>Resume Score {resumeScore}/100</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#15803D]">
                  {account.mobileVerified ? 'Mobile Verified' : 'Mobile Pending'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="text-[#15803D]">
                  {account.emailVerified ? 'Email Verified' : 'Email Pending'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="text-[#15803D]">
                  {account.formData.documents.resume ? 'Resume Verified' : 'Resume Pending'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {firebaseUser ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[12px] font-semibold">
                <Cloud className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Cloud Synced</span>
              </span>
            ) : (
              <button
                type="button"
                onClick={onGoogleSignIn}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[#1D6FD8] text-[12px] font-semibold hover:bg-blue-100 cursor-pointer"
              >
                <Cloud className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sync with Google</span>
              </button>
            )}
            <a
              href={`tel:${BRAND.phoneIntl}`}
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1D6FD8] hover:underline whitespace-nowrap tabular-nums"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              <span>Call Now {BRAND.phone}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-8 items-start">
        {/* Left Sidebar */}
        <aside
          className={`${
            mobileMenuOpen ? 'block' : 'hidden'
          } lg:block bg-white rounded-2xl border border-[#E6ECF2] p-3 lg:sticky lg:top-28`}
        >
          <nav className="space-y-0.5" aria-label="Job Seeker Dashboard Menu">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-colors cursor-pointer text-left ${
                    active
                      ? 'bg-[#EFF6FF] text-[#1D6FD8] font-semibold'
                      : 'text-slate-600 hover:bg-[#F7F9FC] hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={onLogout}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13px] font-medium text-slate-500 hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer mt-2 border-t border-[#E6ECF2] pt-3"
            >
              <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Logout</span>
            </button>
          </nav>
        </aside>

        {/* Right Panel */}
        <section className="space-y-6 min-w-0">
          {notice && (
            <div className="rounded-xl bg-[#F0FDF4] border border-green-200 px-4 py-3 text-[13px] font-medium text-[#15803D]">
              {notice}
            </div>
          )}

          {/* 1. DASHBOARD HOME — ONLY 4 SIMPLE CLEAN WIDGETS */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {[
                  { label: 'Total Applications', value: myApps.filter((a) => a.status !== 'Withdrawn').length, color: 'text-[#1D6FD8]' },
                  { label: 'Shortlisted', value: shortlistedCount, color: 'text-[#15803D]' },
                  { label: 'Interview Scheduled', value: interviewCount, color: 'text-[#1D6FD8]' },
                  { label: 'Profile Views', value: 128, color: 'text-slate-900' },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="bg-white rounded-2xl border border-[#E6ECF2] p-6 shadow-card"
                  >
                    <div className="text-[13px] text-slate-500">{stat.label}</div>
                    <div className={`mt-2 font-display text-3xl font-semibold tabular-nums ${stat.color}`}>
                      {stat.value}
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-white rounded-2xl border border-[#E6ECF2] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-[17px] font-semibold text-slate-900">
                    Your Verified Pharma Profile is in the VCS Resume Bank
                  </h2>
                  <p className="mt-1 text-[14px] text-slate-500">
                    All job applications are processed inside the portal — zero external sharing.
                  </p>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setActiveTab('recommended')}
                    className="px-4 py-2 rounded-lg bg-[#1D6FD8] text-white text-[13px] font-semibold hover:bg-[#1558B0] cursor-pointer whitespace-nowrap"
                  >
                    View Recommended Jobs
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('resume')}
                    className="px-4 py-2 rounded-lg border border-[#E6ECF2] text-slate-700 text-[13px] font-medium hover:bg-[#F7F9FC] cursor-pointer whitespace-nowrap"
                  >
                    Manage Resume
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 2. MY PROFILE */}
          {activeTab === 'profile' && (
            <div className="bg-white rounded-2xl border border-[#E6ECF2] p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E6ECF2]">
                <div>
                  <h2 className="font-display text-xl font-semibold text-slate-900">My Profile</h2>
                  <p className="text-[13px] text-slate-500 mt-0.5">
                    Update key profile fields synced with your Verified Application Form.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#1D6FD8]">
                  <BadgeCheck className="h-4 w-4" aria-hidden="true" />
                  Verified Candidate
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[14px]">
                <div>
                  <label className="block text-[13px] font-medium text-slate-700 mb-1">Full Name</label>
                  <input readOnly value={account.fullName} className={`${inputCls} bg-[#F7F9FC]`} />
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-slate-700 mb-1">Qualification</label>
                  <input
                    readOnly
                    value={`${account.formData.education.highestQualification || 'Not set'} · ${account.formData.education.specialization || ''}`}
                    className={`${inputCls} bg-[#F7F9FC]`}
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-slate-700 mb-1">Current Location</label>
                  <input
                    value={editProfileLocation}
                    onChange={(e) => setEditProfileLocation(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-slate-700 mb-1">Current / Last Designation</label>
                  <input
                    value={editProfileTitle}
                    onChange={(e) => setEditProfileTitle(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-slate-700 mb-1">Expected CTC</label>
                  <input
                    value={editProfileCtc}
                    onChange={(e) => setEditProfileCtc(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-slate-700 mb-1">Notice Period</label>
                  <input
                    value={editProfileNotice}
                    onChange={(e) => setEditProfileNotice(e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="pt-2">
                <div className="text-[13px] font-medium text-slate-700 mb-2">Verified Skills</div>
                <div className="flex flex-wrap gap-1.5">
                  {(account.formData.professional.skills.length > 0
                    ? account.formData.professional.skills
                    : ['Add skills in Application Form']
                  ).map((skill) => (
                    <span key={skill} className="px-2.5 py-1 rounded-md bg-[#EFF6FF] text-[#1D6FD8] text-[12px] font-medium">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#E6ECF2]">
                <button
                  type="button"
                  onClick={() => {
                    onUpdateAccount({
                      ...account,
                      formData: {
                        ...account.formData,
                        personal: { ...account.formData.personal, currentLocation: editProfileLocation },
                        professional: {
                          ...account.formData.professional,
                          currentTitle: editProfileTitle,
                          expectedCtc: editProfileCtc,
                          noticePeriod: editProfileNotice,
                        },
                      },
                    });
                    flash('Profile updated and synced with Resume Bank.');
                  }}
                  className="px-5 py-2.5 rounded-lg bg-[#1D6FD8] text-white text-[13px] font-semibold hover:bg-[#1558B0] cursor-pointer"
                >
                  Save Profile Changes
                </button>
                <button
                  type="button"
                  onClick={onEditApplicationForm}
                  className="px-5 py-2.5 rounded-lg border border-[#E6ECF2] text-slate-700 text-[13px] font-medium hover:bg-[#F7F9FC] cursor-pointer"
                >
                  Edit Complete 6-Section Form
                </button>
              </div>
            </div>
          )}

          {/* 3. MY APPLICATION FORM */}
          {activeTab === 'form' && (
            <div className="bg-white rounded-2xl border border-[#E6ECF2] p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E6ECF2]">
                <div>
                  <h2 className="font-display text-xl font-semibold text-slate-900">
                    My Complete Application Form
                  </h2>
                  <p className="text-[13px] text-slate-500 mt-0.5 tabular-nums">
                    Application ID: {account.applicationId || 'Draft — Not Yet Submitted'} · Status: {account.formStatus.toUpperCase()}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={onEditApplicationForm}
                    className="px-4 py-2 rounded-lg bg-[#1D6FD8] text-white text-[13px] font-semibold hover:bg-[#1558B0] cursor-pointer"
                  >
                    Edit Form
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateAccount({ ...account, formStatus: 'submitted', submittedAt: new Date().toISOString() });
                      flash('Application re-submitted for VCS re-verification.');
                    }}
                    className="px-4 py-2 rounded-lg border border-[#E6ECF2] text-slate-700 text-[13px] font-medium hover:bg-[#F7F9FC] cursor-pointer"
                  >
                    Re-Submit For Re-Verification
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-[13px]">
                <div className="space-y-1.5">
                  <h3 className="font-semibold text-slate-900 text-[14px]">Personal Details</h3>
                  <p className="text-slate-600">{account.formData.personal.fullName} · {account.formData.personal.gender || '—'} · {account.formData.personal.maritalStatus || '—'}</p>
                  <p className="text-slate-600">{account.formData.personal.city}, {account.formData.personal.state} {account.formData.personal.pincode}</p>
                  <p className="text-slate-600">Preferred: {account.formData.personal.preferredLocations.join(', ') || '—'}</p>
                </div>
                <div className="space-y-1.5">
                  <h3 className="font-semibold text-slate-900 text-[14px]">Education</h3>
                  <p className="text-slate-600">{account.formData.education.highestQualification || '—'} — {account.formData.education.specialization || '—'}</p>
                  <p className="text-slate-600">{account.formData.education.university || '—'} ({account.formData.education.yearOfPassing || '—'})</p>
                  <p className="text-slate-600">Certifications: {account.formData.education.certifications.join(', ') || 'None'}</p>
                </div>
                <div className="space-y-1.5">
                  <h3 className="font-semibold text-slate-900 text-[14px]">Experience</h3>
                  <p className="text-slate-600">{account.formData.professional.candidateType} · {account.formData.professional.experienceYears}y {account.formData.professional.experienceMonths}m</p>
                  <p className="text-slate-600">{account.formData.professional.currentTitle || '—'} · {account.formData.professional.currentDomain || '—'}</p>
                  <p className="text-slate-600">CTC: {account.formData.professional.currentCtc || '—'} → Expected {account.formData.professional.expectedCtc || '—'}</p>
                </div>
                <div className="space-y-1.5">
                  <h3 className="font-semibold text-slate-900 text-[14px]">Job Preference</h3>
                  <p className="text-slate-600">Applying For: {account.formData.preference.applyingForTitle || '—'}</p>
                  <p className="text-slate-600">Domain: {account.formData.preference.applyingForDomain || '—'}</p>
                  <p className="text-slate-600">{account.formData.preference.preferredJobType} · {account.formData.preference.preferredShift} Shift</p>
                </div>
              </div>
            </div>
          )}

          {/* 4. MY RESUME */}
          {activeTab === 'resume' && (
            <div className="bg-white rounded-2xl border border-[#E6ECF2] p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-semibold text-slate-900">My Resume</h2>
                  <p className="text-[13px] text-slate-500 mt-0.5">
                    Saved safely inside the VCS Resume Bank for One-Click Verified Applications.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#15803D]">
                  <BadgeCheck className="h-4 w-4 text-[#1D6FD8]" aria-hidden="true" />
                  Resume Verified
                </span>
              </div>

              <div className="rounded-xl bg-[#EFF6FF] border border-blue-200/80 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <FileText className="h-8 w-8 text-[#1D6FD8] shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <div className="font-semibold text-[14px] text-slate-900 truncate">
                      {account.formData.documents.resume?.name || 'No resume uploaded yet'}
                    </div>
                    <div className="text-[12px] text-slate-600 tabular-nums">
                      {account.formData.documents.resume
                        ? `${formatFileSize(account.formData.documents.resume.sizeBytes)} · Score: ${resumeScore}/100`
                        : 'Upload PDF / DOC / DOCX (max 5 MB)'}
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleDownloadResume}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white border border-blue-200 text-[#1D6FD8] text-[13px] font-semibold hover:bg-blue-50 cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Download</span>
                  </button>
                  <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1D6FD8] text-white text-[13px] font-semibold hover:bg-[#1558B0] cursor-pointer">
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Upload New</span>
                    <input type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={handleResumeUpload} />
                  </label>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <h3 className="font-display text-[15px] font-semibold text-slate-900">
                  ATS Check &amp; Resume Score ({resumeScore}/100)
                </h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[13px] text-slate-700">
                  {[
                    { ok: Boolean(account.formData.documents.resume), text: 'Standard PDF/DOCX format uploaded' },
                    { ok: Boolean(account.formData.education.highestQualification), text: 'Pharma qualification clearly detected' },
                    { ok: account.formData.professional.skills.length >= 3, text: 'Core GMP / technical keywords present' },
                    { ok: account.isVerifiedCandidate, text: 'Verified Candidate identity attached' },
                  ].map((item) => (
                    <li key={item.text} className="flex items-center gap-2 p-3 rounded-lg bg-[#F7F9FC]">
                      <CheckCircle2
                        className={`h-4 w-4 shrink-0 ${item.ok ? 'text-[#16A34A]' : 'text-slate-300'}`}
                        aria-hidden="true"
                      />
                      <span>{item.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* 5. MY APPLICATIONS */}
          {activeTab === 'applications' && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-semibold text-slate-900">
                My Applications ({myApps.length})
              </h2>
              {myApps.length === 0 ? (
                <div className="bg-white rounded-2xl border border-[#E6ECF2] p-12 text-center text-[14px] text-slate-500">
                  No applications submitted yet. Apply to any Verified Corporate Pharma Job in one click.
                </div>
              ) : (
                myApps.map((app) => {
                  const fullJob = PHARMA_JOBS.find((j) => j.id === app.jobId);
                  return (
                    <div
                      key={app.id}
                      className="bg-white rounded-2xl border border-[#E6ECF2] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-[12px]">
                          <span className="inline-flex items-center gap-1 font-medium text-[#1D6FD8]">
                            <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                            Verified Job
                          </span>
                          <span className="text-slate-300">·</span>
                          <span className="text-slate-500 tabular-nums">{app.appliedAt}</span>
                        </div>
                        <h3 className="font-display text-[16px] font-semibold text-slate-900">
                          {app.jobTitle}
                        </h3>
                        <p className="text-[13px] text-slate-600 tabular-nums">
                          {app.domain} · {app.location} · <span className="text-[#15803D] font-medium">{formatSalaryDisplay(app.salary)}</span>
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                        <span className={`px-2.5 py-1 rounded-md border text-[12px] font-semibold ${statusColor(app.status)}`}>
                          {app.status}
                        </span>
                        {fullJob && (
                          <button
                            type="button"
                            onClick={() => onSelectJob(fullJob)}
                            className="px-3 py-1.5 rounded-lg border border-[#E6ECF2] text-[12px] font-medium text-slate-700 hover:bg-[#F7F9FC] cursor-pointer"
                          >
                            View Job
                          </button>
                        )}
                        {app.status !== 'Withdrawn' && (
                          <button
                            type="button"
                            onClick={() => {
                              onWithdrawApplication(app.id);
                              flash('Application withdrawn.');
                            }}
                            className="px-3 py-1.5 rounded-lg text-[12px] font-medium text-red-600 hover:bg-red-50 cursor-pointer"
                          >
                            Withdraw
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* 6. SAVED VERIFIED JOBS */}
          {activeTab === 'saved' && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-semibold text-slate-900">
                Saved Verified Jobs ({savedJobs.length})
              </h2>
              {savedJobs.length === 0 ? (
                <div className="bg-white rounded-2xl border border-[#E6ECF2] p-12 text-center text-[14px] text-slate-500">
                  No saved jobs yet. Click Save on any Verified Job card.
                </div>
              ) : (
                savedJobs.map((job) => (
                  <div
                    key={job.id}
                    className="bg-white rounded-2xl border border-[#E6ECF2] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <h3 className="font-display text-[16px] font-semibold text-slate-900">{job.title}</h3>
                      <p className="text-[13px] text-slate-600 mt-0.5 tabular-nums">
                        {job.companyType} · {job.location} · {formatSalaryDisplay(job.salary)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onApplyJob(job)}
                        className="px-4 py-2 rounded-lg bg-[#1D6FD8] text-white text-[13px] font-semibold hover:bg-[#1558B0] cursor-pointer"
                      >
                        {appliedJobIds.has(job.id) ? 'Applied' : 'Apply Now'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleSave(job.id)}
                        className="px-3 py-2 rounded-lg border border-[#E6ECF2] text-[13px] text-slate-600 hover:bg-[#F7F9FC] cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* 7. RECOMMENDED VERIFIED JOBS (6 ONLY) */}
          {activeTab === 'recommended' && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-semibold text-slate-900">
                Recommended Verified Jobs (Top 6 Matches)
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {recommendedJobs.map((job) => (
                  <div key={job.id} className="bg-white rounded-2xl border border-[#E6ECF2] p-5 flex flex-col justify-between gap-4">
                    <div>
                      <div className="inline-flex items-center gap-1 text-[12px] font-medium text-[#1D6FD8]">
                        <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        Verified By VCS · {job.domain}
                      </div>
                      <h3 className="mt-1.5 font-display text-[16px] font-semibold text-slate-900">
                        {job.title}
                      </h3>
                      <p className="text-[13px] text-slate-600 mt-1 tabular-nums">
                        {job.companyType} · {job.location} · {job.experience}
                      </p>
                      <p className="text-[13px] font-semibold text-[#15803D] mt-1 tabular-nums">{formatSalaryDisplay(job.salary)}</p>
                    </div>
                    <div className="flex items-center gap-2 pt-3 border-t border-[#E6ECF2]">
                      <button
                        type="button"
                        onClick={() => onApplyJob(job)}
                        className="px-4 py-2 rounded-lg bg-[#1D6FD8] text-white text-[13px] font-semibold hover:bg-[#1558B0] cursor-pointer"
                      >
                        {appliedJobIds.has(job.id) ? 'Applied' : 'Apply Now'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectJob(job)}
                        className="px-3.5 py-2 rounded-lg border border-[#E6ECF2] text-[13px] text-slate-700 hover:bg-[#F7F9FC] cursor-pointer"
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 8. JOB ALERTS (EMAIL ONLY) */}
          {activeTab === 'alerts' && (
            <div className="space-y-5">
              <div className="bg-white rounded-2xl border border-[#E6ECF2] p-6 space-y-4">
                <div>
                  <h2 className="font-display text-xl font-semibold text-slate-900">
                    Verified Job Alerts (Email Only)
                  </h2>
                  <p className="text-[13px] text-slate-500 mt-0.5">
                    Alerts are delivered strictly by Email to {account.email}.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <select value={alertDomain} onChange={(e) => setAlertDomain(e.target.value)} className={inputCls}>
                    {PHARMA_DOMAINS.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                  <input value={alertLocation} onChange={(e) => setAlertLocation(e.target.value)} placeholder="Location" className={inputCls} />
                  <input value={alertSalary} onChange={(e) => setAlertSalary(e.target.value)} placeholder="Salary" className={inputCls} />
                  <input value={alertExp} onChange={(e) => setAlertExp(e.target.value)} placeholder="Experience" className={inputCls} />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onSaveAlert({
                      id: `al_${Date.now()}`,
                      domain: alertDomain,
                      location: alertLocation,
                      salary: alertSalary,
                      experience: alertExp,
                      active: true,
                      createdAt: new Date().toISOString().slice(0, 10),
                    });
                    flash('Email job alert created.');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1D6FD8] text-white text-[13px] font-semibold hover:bg-[#1558B0] cursor-pointer"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Create Email Alert</span>
                </button>
              </div>

              <div className="space-y-3">
                {alerts.map((al) => (
                  <div key={al.id} className="bg-white rounded-2xl border border-[#E6ECF2] p-5 flex flex-wrap items-center justify-between gap-3">
                    <div className="text-[14px]">
                      <div className="font-semibold text-slate-900">{al.domain}</div>
                      <div className="text-[13px] text-slate-500 tabular-nums">
                        {al.location} · {formatSalaryDisplay(al.salary)} · {al.experience} · Email Alert
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => onSaveAlert({ ...al, active: !al.active })}
                        className={`px-3 py-1 rounded-md text-[12px] font-semibold cursor-pointer ${
                          al.active ? 'bg-[#F0FDF4] text-[#15803D]' : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {al.active ? 'Email Alert: ON' : 'OFF'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteAlert(al.id)}
                        className="p-1.5 text-slate-400 hover:text-red-500 cursor-pointer"
                        aria-label="Delete job alert"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 9. INTERVIEW INVITES */}
          {activeTab === 'interviews' && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-semibold text-slate-900">
                Interview Invites ({myInterviews.length})
              </h2>
              {myInterviews.length === 0 ? (
                <div className="bg-white rounded-2xl border border-[#E6ECF2] p-12 text-center text-[14px] text-slate-500">
                  No interview invites scheduled yet.
                </div>
              ) : (
                myInterviews.map((item) => (
                  <div key={item.id} className="bg-white rounded-2xl border border-[#E6ECF2] p-6 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="text-[12px] font-semibold text-[#1D6FD8]">{item.companyType} (Verified)</div>
                        <h3 className="font-display text-[17px] font-semibold text-slate-900">{item.jobTitle}</h3>
                      </div>
                      <span className="px-2.5 py-1 rounded-md bg-[#EFF6FF] text-[#1D6FD8] text-[12px] font-semibold">
                        {item.status}
                      </span>
                    </div>
                    <div className="text-[13px] text-slate-600 space-y-1 tabular-nums">
                      <p>Date &amp; Time: <strong className="text-slate-900">{item.date} · {item.time}</strong></p>
                      <p>Venue / Link: {item.modeOrVenue}</p>
                      <p>Contact Person: {item.contactPerson}</p>
                    </div>
                    <div className="flex gap-2.5 pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateInterviewStatus(item.id, 'Accepted');
                          flash('Interview accepted.');
                        }}
                        className="px-4 py-2 rounded-lg bg-[#16A34A] text-white text-[13px] font-semibold hover:bg-[#15803D] cursor-pointer"
                      >
                        Accept
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateInterviewStatus(item.id, 'Reschedule Requested');
                          flash('Reschedule request sent via portal.');
                        }}
                        className="px-4 py-2 rounded-lg border border-[#E6ECF2] text-slate-700 text-[13px] font-medium hover:bg-[#F7F9FC] cursor-pointer"
                      >
                        Reschedule
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* 10. MESSAGES (PORTAL ONLY) */}
          {activeTab === 'messages' && (
            <div className="space-y-5">
              <div className="bg-white rounded-2xl border border-[#E6ECF2] p-6 space-y-3">
                <h2 className="font-display text-xl font-semibold text-slate-900">Portal Messages</h2>
                <div className="space-y-3">
                  {myMessages.map((msg) => (
                    <div key={msg.id} className="p-4 rounded-xl bg-[#F7F9FC] border border-[#E6ECF2] space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
                        <span className="font-semibold text-[#1D6FD8]">{msg.fromName}</span>
                        <span className="text-slate-400 tabular-nums">{msg.sentAt}</span>
                      </div>
                      <div className="font-semibold text-[14px] text-slate-900">{msg.subject}</div>
                      <p className="text-[13px] text-slate-600">{msg.body}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-[#E6ECF2] p-6 space-y-3">
                <h3 className="font-display text-[15px] font-semibold text-slate-900">Send Portal Message to VCS</h3>
                <input
                  value={replySubject}
                  onChange={(e) => setReplySubject(e.target.value)}
                  placeholder="Subject"
                  className={inputCls}
                />
                <textarea
                  rows={3}
                  value={replyBody}
                  onChange={(e) => setReplyBody(e.target.value)}
                  placeholder="Write your message inside the portal..."
                  className="w-full p-3 rounded-lg border border-[#E6ECF2] text-[14px] focus:outline-none focus:ring-2 focus:ring-[#1D6FD8]/30"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!replySubject.trim() || !replyBody.trim()) return;
                    onSendMessage({
                      fromName: account.fullName,
                      fromRole: 'Candidate',
                      toRole: 'Vardhman Consultancy Services',
                      subject: replySubject.trim(),
                      body: replyBody.trim(),
                    });
                    setReplySubject('');
                    setReplyBody('');
                    flash('Portal message sent to Vardhman Consultancy Services.');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1D6FD8] text-white text-[13px] font-semibold hover:bg-[#1558B0] cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Send Message</span>
                </button>
              </div>
            </div>
          )}

          {/* TALK TO VCS TEAM */}
          {activeTab === 'talk-vcs' && (
            <div className="bg-white rounded-2xl border border-[#E6ECF2] p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full mb-2">
                    <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Dedicated Candidate Support</span>
                  </div>
                  <h2 className="font-display text-xl font-semibold text-slate-900">
                    Talk to VCS Team
                  </h2>
                  <p className="text-[14px] text-slate-600 mt-1">
                    Need help with your pharma resume, interview scheduling, or verified job applications? Our Jaipur placement desk is ready to assist — 100% free.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <a
                  href={`tel:${BRAND.phoneIntl}`}
                  className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-5 space-y-1.5 hover:bg-emerald-50 transition-colors"
                >
                  <div className="inline-flex items-center gap-2 text-[13px] font-semibold text-emerald-800">
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    <span>Call Placement Desk</span>
                  </div>
                  <div className="font-display text-lg font-bold text-[#0F2A56] tabular-nums">
                    Call Now {BRAND.phone}
                  </div>
                  <p className="text-[12px] text-slate-600">Mon – Sat · 10:00 AM to 7:00 PM IST</p>
                </a>

                <a
                  href={`mailto:${BRAND.email}`}
                  className="rounded-xl border border-blue-200 bg-blue-50/60 p-5 space-y-1.5 hover:bg-blue-50 transition-colors"
                >
                  <div className="inline-flex items-center gap-2 text-[13px] font-semibold text-blue-800">
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    <span>Email Resume / Query</span>
                  </div>
                  <div className="text-[14px] font-semibold text-[#0F2A56] break-all">
                    {BRAND.email}
                  </div>
                  <p className="text-[12px] text-slate-600">Response within 1 business day</p>
                </a>

                <div className="rounded-xl border border-purple-200 bg-purple-50/60 p-5 space-y-1.5">
                  <div className="inline-flex items-center gap-2 text-[13px] font-semibold text-purple-800">
                    <BadgeCheck className="h-4 w-4" aria-hidden="true" />
                    <span>Head Office</span>
                  </div>
                  <div className="text-[13px] font-semibold text-[#0F2A56]">
                    {BRAND.name}
                  </div>
                  <p className="text-[12px] text-slate-600">{BRAND.address}</p>
                </div>
              </div>

              <div className="pt-4 border-t border-[#E6ECF2] flex flex-wrap items-center justify-between gap-3">
                <p className="text-[13px] text-slate-500">
                  Prefer messaging inside the portal? Send a direct note to VCS and track replies under Messages.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setReplySubject('Candidate Support Request — ' + account.fullName);
                    setActiveTab('messages');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-[#1D6FD8] to-purple-600 text-white text-[13px] font-semibold hover:from-[#1558B0] hover:to-purple-700 cursor-pointer"
                >
                  <MessageSquare className="h-4 w-4" aria-hidden="true" />
                  <span>Open Portal Message</span>
                </button>
              </div>
            </div>
          )}

          {/* 11. SETTINGS (EMAIL NOTIFICATION ONLY) */}
          {activeTab === 'settings' && (
            <div className="bg-white rounded-2xl border border-[#E6ECF2] p-6 sm:p-8 space-y-5">
              <h2 className="font-display text-xl font-semibold text-slate-900">Account Settings</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl">
                <div>
                  <label className="block text-[13px] font-medium text-slate-700 mb-1">Change Mobile</label>
                  <input value={newMobile} onChange={(e) => setNewMobile(e.target.value.replace(/\D/g, '').slice(0, 10))} className={`${inputCls} tabular-nums`} />
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-slate-700 mb-1">Change Email</label>
                  <input value={newEmail} onChange={(e) => setNewEmail(e.target.value)} className={inputCls} />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[13px] font-medium text-slate-700 mb-1">Change Password (Optional)</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password (min 6 chars)"
                    className={inputCls}
                  />
                </div>
              </div>
              <label className="flex items-center gap-2.5 text-[13px] text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={emailNotifEnabled}
                  onChange={(e) => setEmailNotifEnabled(e.target.checked)}
                  className="h-4 w-4 accent-[#1D6FD8]"
                />
                <span>Email Notification Only (Job Alerts &amp; Interview Updates)</span>
              </label>
              <button
                type="button"
                onClick={() => {
                  onUpdateAccount({
                    ...account,
                    mobile: newMobile || account.mobile,
                    email: newEmail || account.email,
                    passwordHash: newPassword.length >= 6 ? hashPasswordLocal(newPassword) : account.passwordHash,
                  });
                  setNewPassword('');
                  flash('Account settings saved.');
                }}
                className="px-5 py-2.5 rounded-lg bg-[#1D6FD8] text-white text-[13px] font-semibold hover:bg-[#1558B0] cursor-pointer"
              >
                Save Settings
              </button>
            </div>
          )}

          {/* 12. HELP */}
          {activeTab === 'help' && (
            <div className="bg-white rounded-2xl border border-[#E6ECF2] p-6 sm:p-8 space-y-4">
              <h2 className="font-display text-xl font-semibold text-slate-900">
                Help — Contact {BRAND.name}
              </h2>
              <p className="text-[14px] text-slate-600">{BRAND.address}</p>
              <p className="text-[13px] text-slate-500">
                {BRAND.websitePrimary}
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={`mailto:${BRAND.email}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1D6FD8] text-white text-[13px] font-semibold hover:bg-[#1558B0]"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  <span>{BRAND.email}</span>
                </a>
                <a
                  href={`tel:${BRAND.phoneIntl}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#16A34A] text-white text-[13px] font-semibold hover:bg-[#15803D] tabular-nums"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  <span>Call Now {BRAND.phone}</span>
                </a>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
