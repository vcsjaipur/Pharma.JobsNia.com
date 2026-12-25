import { useMemo, useState, type FormEvent } from 'react';
import {
  BadgeCheck,
  BarChart3,
  Bookmark,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  CreditCard,
  Database,
  Download,
  FileText,
  FolderPlus,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  Phone,
  Plus,
  PlusCircle,
  Search,
  Send,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { BRAND, PHARMA_DOMAINS, formatSalaryDisplay, type DomainName } from '../data/jobs';
import { hashPasswordLocal } from '../types/candidate';
import {
  EMPLOYER_PLANS,
  triggerTextDownload,
  type ApplicationStatus,
  type EmployerAccount,
  type EmployerApplication,
  type EmployerJobPost,
  type EmployerPayment,
  type EmployerPlan,
  type PortalInterview,
  type PortalMessage,
  type ResumeBankCandidate,
} from '../types/portal';

type EmployerTab =
  | 'dashboard'
  | 'company'
  | 'post-job'
  | 'my-jobs'
  | 'applications'
  | 'talent-search'
  | 'resume-bank'
  | 'saved-candidates'
  | 'shortlisted'
  | 'interviews'
  | 'billing'
  | 'analytics'
  | 'messages'
  | 'settings'
  | 'help';

interface EmployerDashboardProps {
  employer: EmployerAccount;
  applications: EmployerApplication[];
  resumeBank: ResumeBankCandidate[];
  interviews: PortalInterview[];
  messages: PortalMessage[];
  onUpdateEmployer: (emp: EmployerAccount) => void;
  onUpdateApplicationStatus: (appId: string, status: ApplicationStatus) => void;
  onScheduleInterview: (interview: Omit<PortalInterview, 'id' | 'status'>) => void;
  onSendMessage: (msg: Omit<PortalMessage, 'id' | 'sentAt' | 'read'>) => void;
  payments: EmployerPayment[];
  onRequestPlan: (plan: EmployerPlan) => void;
  onSubmitRequirement?: (req: {
    id: string;
    companyName: string;
    companyType: 'Leading MNC Pharma Company' | 'Leading Indian Pharma Company';
    contactPerson: string;
    email: string;
    mobile: string;
    jobTitle: string;
    domain: string;
    location: string;
    experience: string;
    salary: string;
    vacancies: string;
    qualification: string;
    jobType: string;
    jobDescription: string;
  }) => void;
  onLogout: () => void;
}

const SIDEBAR_ITEMS: Array<{ id: EmployerTab; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'dashboard', label: 'My Dashboard', icon: LayoutDashboard },
  { id: 'company', label: 'My Company Profile', icon: Building2 },
  { id: 'post-job', label: 'Post a Job', icon: PlusCircle },
  { id: 'my-jobs', label: 'My Jobs', icon: Briefcase },
  { id: 'applications', label: 'All Applications', icon: FileText },
  { id: 'talent-search', label: 'Talent Search', icon: Search },
  { id: 'resume-bank', label: 'Resume Bank', icon: Database },
  { id: 'saved-candidates', label: 'Saved Candidates', icon: Bookmark },
  { id: 'shortlisted', label: 'Shortlisted', icon: CheckCircle2 },
  { id: 'interviews', label: 'Interview Scheduled', icon: Calendar },
  { id: 'billing', label: 'Billing / Plans', icon: CreditCard },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'messages', label: 'Messages', icon: MessageSquare },
  { id: 'settings', label: 'Settings', icon: Settings },
  { id: 'help', label: 'Help', icon: HelpCircle },
];

const inputCls =
  'w-full h-10 px-3.5 rounded-lg border border-[#E6ECF2] bg-white text-[14px] text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#16A34A]/30 focus:border-[#16A34A]';

export function EmployerDashboard({
  employer,
  applications,
  resumeBank,
  interviews,
  messages,
  onUpdateEmployer,
  onUpdateApplicationStatus,
  onScheduleInterview,
  onSendMessage,
  payments,
  onRequestPlan,
  onSubmitRequirement,
  onLogout,
}: EmployerDashboardProps) {
  const [activeTab, setActiveTab] = useState<EmployerTab>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notice, setNotice] = useState('');

  // Company profile edit
  const [coWebsite, setCoWebsite] = useState(employer.companyProfile.website);
  const [coLocation, setCoLocation] = useState(employer.companyProfile.location);
  const [coSize, setCoSize] = useState(employer.companyProfile.companySize);
  const [coAbout, setCoAbout] = useState(employer.companyProfile.about);

  // Post a Job state
  const [postSubTab, setPostSubTab] = useState<'single' | 'bulk' | 'manpower'>('single');
  const [jobTitle, setJobTitle] = useState('');
  const [jobDomain, setJobDomain] = useState<DomainName>('Quality Assurance');
  const [jobDesig, setJobDesig] = useState('Officer / Executive');
  const [jobLevel, setJobLevel] = useState('Mid Level');
  const [jobLocation, setJobLocation] = useState('Jaipur, Rajasthan');
  const [jobExp, setJobExp] = useState('2 - 5 Years');
  const [jobSalary, setJobSalary] = useState('₹5 - 8 LPA');
  const [jobQual, setJobQual] = useState('B.Pharm / M.Pharm');
  const [jobSkills, setJobSkills] = useState('GMP, cGMP, SOP, QA');
  const [jobType, setJobType] = useState('Full Time');
  const [jobDesc, setJobDesc] = useState('');
  const [jobWalkIn, setJobWalkIn] = useState('');
  const [jobVacancies, setJobVacancies] = useState('2');
  const [jobLastDate, setJobLastDate] = useState('2027-02-28');

  // Application filters
  const [appDomainFilter, setAppDomainFilter] = useState('All');
  const [appStatusFilter, setAppStatusFilter] = useState('All');
  const [appSearch, setAppSearch] = useState('');

  // Resume Bank / Talent Search filters
  const [rbQuery, setRbQuery] = useState('');
  const [rbDomain, setRbDomain] = useState('All');
  const [rbQual, setRbQual] = useState('All');
  const [rbLocation, setRbLocation] = useState('All');
  const [rbAvail, setRbAvail] = useState('All');

  // Talent Pool state
  const [newPoolName, setNewPoolName] = useState('');

  // View Full Candidate / Application Modal
  const [inspectedCandidate, setInspectedCandidate] = useState<ResumeBankCandidate | null>(null);
  const [scheduleTarget, setScheduleTarget] = useState<{ candidateId: string; candidateName: string; jobTitle: string } | null>(null);
  const [intDate, setIntDate] = useState('2026-12-30');
  const [intTime, setIntTime] = useState('11:00 AM IST');
  const [intVenue, setIntVenue] = useState('Online Video Call (Portal Link)');

  // Messaging state
  const [msgSubject, setMsgSubject] = useState('');
  const [msgBody, setMsgBody] = useState('');
  const [msgToRole, setMsgToRole] = useState<'Candidate' | 'Vardhman Consultancy Services'>('Candidate');

  // Settings
  const [setMobile, setSetMobile] = useState(employer.mobile);
  const [setEmail, setSetEmail] = useState(employer.email);
  const [setPass, setSetPass] = useState('');
  const [emailAlertsOnly, setEmailAlertsOnly] = useState(true);

  const flash = (text: string) => {
    setNotice(text);
    window.setTimeout(() => setNotice(''), 3200);
  };

  const filteredApps = useMemo(() => {
    const q = appSearch.trim().toLowerCase();
    return applications.filter((a) => {
      if (a.status === 'Withdrawn') return false;
      if (appDomainFilter !== 'All' && a.domain !== appDomainFilter) return false;
      if (appStatusFilter !== 'All' && a.status !== appStatusFilter) return false;
      if (q && !`${a.candidateName} ${a.jobTitle} ${a.location} ${a.qualification}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [applications, appDomainFilter, appStatusFilter, appSearch]);

  const filteredCandidates = useMemo(() => {
    const q = rbQuery.trim().toLowerCase();
    return resumeBank.filter((c) => {
      if (rbDomain !== 'All' && c.domain !== rbDomain) return false;
      if (rbQual !== 'All' && !c.qualification.toLowerCase().includes(rbQual.toLowerCase())) return false;
      if (rbLocation !== 'All' && !c.location.toLowerCase().includes(rbLocation.toLowerCase())) return false;
      if (rbAvail !== 'All' && c.availability !== rbAvail) return false;
      if (q && !`${c.fullName} ${c.designation} ${c.skills.join(' ')} ${c.qualification} ${c.location} ${c.salaryExpectation}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [resumeBank, rbDomain, rbQual, rbLocation, rbAvail, rbQuery]);

  const savedCandidates = resumeBank.filter((c) => employer.savedCandidateIds.includes(c.id));
  const shortlistedApps = applications.filter((a) => a.status === 'Shortlisted' || a.status === 'Interview Scheduled');
  const hiredCount = applications.filter((a) => a.status === 'Hired' || a.status === 'Selected').length;
  const employerMessages = messages.filter((m) => m.toRole === 'Employer' || m.fromRole === 'Employer');

  const toggleSaveCandidate = (candidateId: string) => {
    const exists = employer.savedCandidateIds.includes(candidateId);
    const next = exists
      ? employer.savedCandidateIds.filter((id) => id !== candidateId)
      : [...employer.savedCandidateIds, candidateId];
    onUpdateEmployer({ ...employer, savedCandidateIds: next });
    flash(exists ? 'Candidate removed from Saved Verified Candidates.' : 'Candidate saved to Talent Pool.');
  };

  const handlePostJob = (e: FormEvent) => {
    e.preventDefault();
    if (!jobTitle.trim()) return;
    const newJob: EmployerJobPost = {
      id: `emp-job-${Date.now()}`,
      code: `VCS-NEW-${Math.floor(100 + Math.random() * 899)}`,
      title: jobTitle.trim(),
      domain: jobDomain,
      designation: jobDesig,
      jobLevel,
      location: jobLocation,
      experience: jobExp,
      salary: jobSalary,
      qualification: jobQual,
      skills: jobSkills.split(',').map((s) => s.trim()).filter(Boolean),
      jobType,
      description: jobDesc.trim() || 'Corporate pharmaceutical role submitted for VCS verification.',
      walkInDetails: jobWalkIn.trim(),
      vacancies: jobVacancies,
      lastDate: jobLastDate,
      status: 'Under Verification',
      boosted: false,
      postedAt: new Date().toISOString().slice(0, 10),
      applicationsCount: 0,
      verifiedBadge: false,
    };
    onUpdateEmployer({ ...employer, postedJobs: [newJob, ...employer.postedJobs] });
    onSubmitRequirement?.({
      id: `emp_req_${Date.now()}`,
      companyName: employer.companyProfile.companyType,
      companyType: employer.companyProfile.companyType,
      contactPerson: employer.contactName,
      email: employer.email,
      mobile: employer.mobile,
      jobTitle: newJob.title,
      domain: newJob.domain,
      location: newJob.location,
      experience: newJob.experience,
      salary: newJob.salary,
      vacancies: newJob.vacancies || '1',
      qualification: newJob.qualification,
      jobType: newJob.jobType,
      jobDescription: newJob.description,
    });
    setJobTitle('');
    setJobDesc('');
    setActiveTab('my-jobs');
    flash('Job submitted! Sent to Admin Dashboard for VCS verification before publishing.');
  };

  const updateJobStatus = (jobId: string, status: EmployerJobPost['status'], verifiedBadge?: boolean) => {
    onUpdateEmployer({
      ...employer,
      postedJobs: employer.postedJobs.map((j) =>
        j.id === jobId ? { ...j, status, verifiedBadge: verifiedBadge ?? j.verifiedBadge } : j
      ),
    });
  };

  const toggleBoostJob = (jobId: string) => {
    onUpdateEmployer({
      ...employer,
      postedJobs: employer.postedJobs.map((j) => (j.id === jobId ? { ...j, boosted: !j.boosted } : j)),
    });
    flash('Job visibility updated.');
  };

  const downloadResumeRecord = (name: string, qual: string, exp: string, skills: string[], fileName: string) => {
    const content = `VCS RESUME BANK RECORD — ${BRAND.name}\nCandidate: ${name}\nQualification: ${qual}\nExperience: ${exp}\nSkills: ${skills.join(', ')}\nOriginal File: ${fileName}\nVerified By Vardhman Consultancy Services (${BRAND.websitePrimary})\n`;
    triggerTextDownload(fileName.replace(/\.(pdf|docx?)$/i, '_VCS_Bank.txt'), content);
  };

  return (
    <div className="bg-[#F7F9FC] min-h-[calc(100vh-140px)]">
      {/* Clean White + Soft Green Top Header */}
      <div className="bg-white border-b border-[#E6ECF2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((p) => !p)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-[#F0FDF4]"
              aria-label="Toggle employer menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <div className="h-11 w-11 rounded-full bg-[#F0FDF4] border border-green-200 text-[#15803D] font-display font-semibold text-sm inline-flex items-center justify-center shrink-0">
              <Building2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-lg font-semibold text-slate-900 truncate">
                  Welcome, {employer.contactName}
                </h1>
                <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#15803D]">
                  <BadgeCheck className="h-4 w-4 text-[#16A34A]" aria-hidden="true" />
                  VCS Verified Employer
                </span>
              </div>
              <div className="text-[12px] text-slate-500 flex flex-wrap items-center gap-x-3 tabular-nums">
                <span>{employer.companyProfile.companyType}</span>
                <span aria-hidden="true">·</span>
                <span>{employer.postedJobs.length} Jobs</span>
                <span aria-hidden="true">·</span>
                <span>{applications.filter((a) => a.status !== 'Withdrawn').length} Applications</span>
              </div>
            </div>
          </div>
          <a
            href={`tel:${BRAND.phoneIntl}`}
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#15803D] hover:underline whitespace-nowrap tabular-nums"
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            <span>Call Now {BRAND.phone}</span>
          </a>
        </div>
      </div>

      {/* Main layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-8 items-start">
        <aside
          className={`${
            mobileMenuOpen ? 'block' : 'hidden'
          } lg:block bg-white rounded-2xl border border-[#E6ECF2] p-3 lg:sticky lg:top-28`}
        >
          <nav className="space-y-0.5" aria-label="Employer Dashboard Menu">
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
                      ? 'bg-[#F0FDF4] text-[#15803D] font-semibold'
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
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13px] font-medium text-slate-500 hover:bg-red-50 hover:text-red-600 cursor-pointer mt-2 border-t border-[#E6ECF2] pt-3"
            >
              <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Logout</span>
            </button>
          </nav>
        </aside>

        <section className="space-y-6 min-w-0">
          {notice && (
            <div className="rounded-xl bg-[#F0FDF4] border border-green-200 px-4 py-3 text-[13px] font-medium text-[#15803D]">
              {notice}
            </div>
          )}

          {/* 1. DASHBOARD HOME — ONLY 4 CLEAN WIDGETS */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {[
                  { label: 'Total Verified Jobs Posted', value: employer.postedJobs.length, color: 'text-[#15803D]' },
                  { label: 'Total Applications Received', value: applications.filter((a) => a.status !== 'Withdrawn').length, color: 'text-[#1D6FD8]' },
                  { label: 'Shortlisted', value: shortlistedApps.length, color: 'text-[#15803D]' },
                  { label: 'Hired', value: hiredCount, color: 'text-slate-900' },
                ].map((stat) => (
                  <div key={stat.label} className="bg-white rounded-2xl border border-[#E6ECF2] p-6 shadow-card">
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
                    Search {resumeBank.length} Pre-Verified Pharma CVs in Resume Bank
                  </h2>
                  <p className="mt-1 text-[14px] text-slate-500">
                    All candidate applications and CVs stay organized inside your portal Resume Bank.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setActiveTab('resume-bank')}
                    className="px-4 py-2 rounded-lg bg-[#16A34A] text-white text-[13px] font-semibold hover:bg-[#15803D] cursor-pointer whitespace-nowrap"
                  >
                    Open Resume Bank
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('post-job')}
                    className="px-4 py-2 rounded-lg bg-gradient-to-r from-orange-500 to-pink-500 text-white text-[13px] font-semibold hover:from-orange-600 hover:to-pink-600 transition-all cursor-pointer whitespace-nowrap"
                  >
                    Post a Verified Job
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 2. MY COMPANY PROFILE */}
          {activeTab === 'company' && (
            <div className="bg-white rounded-2xl border border-[#E6ECF2] p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E6ECF2]">
                <div>
                  <h2 className="font-display text-xl font-semibold text-slate-900">My Company Profile</h2>
                  <p className="text-[13px] text-slate-500 mt-0.5">Generic corporate profile — no real brand names displayed publicly.</p>
                </div>
                <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#15803D]">
                  <BadgeCheck className="h-4 w-4" aria-hidden="true" />
                  VCS Verified Employer
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[13px] font-medium text-slate-700 mb-1">Company Type</label>
                  <input readOnly value={employer.companyProfile.companyType} className={`${inputCls} bg-[#F7F9FC]`} />
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-slate-700 mb-1">Industry</label>
                  <input readOnly value="Pharmaceuticals Only" className={`${inputCls} bg-[#F7F9FC]`} />
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-slate-700 mb-1">Website</label>
                  <input value={coWebsite} onChange={(e) => setCoWebsite(e.target.value)} className={inputCls} />
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-slate-700 mb-1">Location</label>
                  <input value={coLocation} onChange={(e) => setCoLocation(e.target.value)} className={inputCls} />
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-slate-700 mb-1">Company Size</label>
                  <input value={coSize} onChange={(e) => setCoSize(e.target.value)} className={inputCls} />
                </div>
              </div>
              <div>
                <label className="block text-[13px] font-medium text-slate-700 mb-1">About Company</label>
                <textarea rows={3} value={coAbout} onChange={(e) => setCoAbout(e.target.value)} className="w-full p-3 rounded-lg border border-[#E6ECF2] text-[14px]" />
              </div>
              <button
                type="button"
                onClick={() => {
                  onUpdateEmployer({
                    ...employer,
                    companyProfile: {
                      ...employer.companyProfile,
                      website: coWebsite,
                      location: coLocation,
                      companySize: coSize,
                      about: coAbout,
                    },
                  });
                  flash('Company profile updated.');
                }}
                className="px-5 py-2.5 rounded-lg bg-[#16A34A] text-white text-[13px] font-semibold hover:bg-[#15803D] cursor-pointer"
              >
                Save Company Profile
              </button>
            </div>
          )}

          {/* 3. POST A JOB (+ BULK HIRING + REQUEST MANPOWER TO VCS) */}
          {activeTab === 'post-job' && (
            <div className="bg-white rounded-2xl border border-[#E6ECF2] p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E6ECF2]">
                <div>
                  <h2 className="font-display text-xl font-semibold text-slate-900">Post a Verified Job</h2>
                  <p className="text-[13px] text-slate-500">Every job goes for VCS verification before publishing.</p>
                </div>
                <div className="inline-flex rounded-lg bg-[#F7F9FC] p-1 border border-[#E6ECF2] text-[12px] font-medium">
                  {[
                    { id: 'single', label: 'Post Job' },
                    { id: 'bulk', label: 'Bulk Hiring' },
                    { id: 'manpower', label: 'Request Manpower' },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setPostSubTab(t.id as typeof postSubTab)}
                      className={`px-3 py-1.5 rounded-md cursor-pointer ${postSubTab === t.id ? 'bg-white text-[#15803D] font-semibold shadow-sm' : 'text-slate-600'}`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              {postSubTab === 'single' && (
                <form onSubmit={handlePostJob} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[13px] font-medium text-slate-700 mb-1">Job Title *</label>
                      <input required value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} placeholder="e.g. Executive — QA Validation" className={inputCls} />
                    </div>
                    <div>
                      <label className="block text-[13px] font-medium text-slate-700 mb-1">Domain</label>
                      <select value={jobDomain} onChange={(e) => setJobDomain(e.target.value as DomainName)} className={inputCls}>
                        {PHARMA_DOMAINS.map((d) => <option key={d} value={d}>{d}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[13px] font-medium text-slate-700 mb-1">Designation</label>
                      <input value={jobDesig} onChange={(e) => setJobDesig(e.target.value)} className={inputCls} />
                    </div>
                    <div>
                      <label className="block text-[13px] font-medium text-slate-700 mb-1">Job Level</label>
                      <select value={jobLevel} onChange={(e) => setJobLevel(e.target.value)} className={inputCls}>
                        <option>Entry Level</option><option>Mid Level</option><option>Senior Level</option><option>Leadership / CXO</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[13px] font-medium text-slate-700 mb-1">Location</label>
                      <input value={jobLocation} onChange={(e) => setJobLocation(e.target.value)} className={inputCls} />
                    </div>
                    <div>
                      <label className="block text-[13px] font-medium text-slate-700 mb-1">Experience</label>
                      <input value={jobExp} onChange={(e) => setJobExp(e.target.value)} className={inputCls} />
                    </div>
                    <div>
                      <label className="block text-[13px] font-medium text-slate-700 mb-1">Salary Range</label>
                      <input value={jobSalary} onChange={(e) => setJobSalary(e.target.value)} className={inputCls} />
                    </div>
                    <div>
                      <label className="block text-[13px] font-medium text-slate-700 mb-1">Qualification</label>
                      <input value={jobQual} onChange={(e) => setJobQual(e.target.value)} className={inputCls} />
                    </div>
                    <div>
                      <label className="block text-[13px] font-medium text-slate-700 mb-1">Skills (Comma separated)</label>
                      <input value={jobSkills} onChange={(e) => setJobSkills(e.target.value)} className={inputCls} />
                    </div>
                    <div>
                      <label className="block text-[13px] font-medium text-slate-700 mb-1">Job Type</label>
                      <select value={jobType} onChange={(e) => setJobType(e.target.value)} className={inputCls}>
                        <option>Full Time</option><option>Part Time</option><option>Contract</option><option>Walk-in</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[13px] font-medium text-slate-700 mb-1">Vacancies</label>
                      <input value={jobVacancies} onChange={(e) => setJobVacancies(e.target.value)} className={`${inputCls} tabular-nums`} />
                    </div>
                    <div>
                      <label className="block text-[13px] font-medium text-slate-700 mb-1">Last Date</label>
                      <input type="date" value={jobLastDate} onChange={(e) => setJobLastDate(e.target.value)} className={inputCls} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[13px] font-medium text-slate-700 mb-1">Job Description</label>
                    <textarea rows={3} value={jobDesc} onChange={(e) => setJobDesc(e.target.value)} className="w-full p-3 rounded-lg border border-[#E6ECF2] text-[14px]" />
                  </div>
                  <div>
                    <label className="block text-[13px] font-medium text-slate-700 mb-1">Walk-in Details (Optional)</label>
                    <input value={jobWalkIn} onChange={(e) => setJobWalkIn(e.target.value)} placeholder="Date, Time & Venue if Walk-in" className={inputCls} />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#16A34A] text-white text-[14px] font-semibold hover:bg-[#15803D] cursor-pointer"
                  >
                    <BadgeCheck className="h-4 w-4" aria-hidden="true" />
                    <span>Submit Job For VCS Verification</span>
                  </button>
                </form>
              )}

              {(postSubTab === 'bulk' || postSubTab === 'manpower') && (
                <div className="rounded-xl bg-[#F0FDF4] border border-green-200 p-6 space-y-5">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-slate-900">
                      {postSubTab === 'bulk' ? 'Bulk Pharma Hiring Request' : 'Request Manpower From VCS Team'}
                    </h3>
                    <p className="text-[13px] text-slate-600 mt-1">
                      Submit your hiring mandate directly to the VCS Admin Review Queue, or contact{' '}
                      <strong>{BRAND.email}</strong> / Call <strong>{BRAND.phone}</strong>.
                    </p>
                  </div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!jobTitle.trim()) return;
                      onSubmitRequirement?.({
                        id: `emp_req_${Date.now()}`,
                        companyName: employer.companyProfile.companyType,
                        companyType: employer.companyProfile.companyType,
                        contactPerson: employer.contactName,
                        email: employer.email,
                        mobile: employer.mobile,
                        jobTitle: `[${postSubTab === 'bulk' ? 'Bulk Hiring' : 'Manpower'}] ${jobTitle.trim()}`,
                        domain: jobDomain,
                        location: jobLocation,
                        experience: jobExp,
                        salary: jobSalary,
                        vacancies: jobVacancies,
                        qualification: jobQual,
                        jobType,
                        jobDescription: jobDesc.trim() || `${postSubTab === 'bulk' ? 'Bulk' : 'Dedicated'} manpower mandate submitted via Employer Dashboard.`,
                      });
                      setJobTitle('');
                      setJobDesc('');
                      flash('Requirement submitted directly to VCS Admin Dashboard for review!');
                    }}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                  >
                    <input
                      required
                      value={jobTitle}
                      onChange={(e) => setJobTitle(e.target.value)}
                      placeholder="Mandate / Role Summary (e.g. 12 QA & QC Officers)"
                      className={inputCls}
                    />
                    <select
                      value={jobDomain}
                      onChange={(e) => setJobDomain(e.target.value as DomainName)}
                      className={inputCls}
                    >
                      {PHARMA_DOMAINS.map((d) => <option key={d} value={d}>{d}</option>)}
                    </select>
                    <input
                      value={jobLocation}
                      onChange={(e) => setJobLocation(e.target.value)}
                      placeholder="Location (India)"
                      className={inputCls}
                    />
                    <input
                      value={jobVacancies}
                      onChange={(e) => setJobVacancies(e.target.value)}
                      placeholder="Total Vacancies"
                      className={`${inputCls} tabular-nums`}
                    />
                    <textarea
                      rows={2}
                      value={jobDesc}
                      onChange={(e) => setJobDesc(e.target.value)}
                      placeholder="Department breakdown, timeline, experience range, salary band..."
                      className="sm:col-span-2 w-full p-3 rounded-lg border border-[#E6ECF2] bg-white text-[13px]"
                    />
                    <div className="sm:col-span-2 flex flex-wrap gap-3">
                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#16A34A] text-white text-[13px] font-semibold hover:bg-[#15803D] cursor-pointer"
                      >
                        <Send className="h-4 w-4" aria-hidden="true" />
                        <span>Submit Requirement to VCS Admin</span>
                      </button>
                      <a
                        href={`mailto:${BRAND.email}?subject=${encodeURIComponent(postSubTab === 'bulk' ? 'Bulk Pharma Hiring Request' : 'Manpower Requirement — VCS')}`}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white border border-green-200 text-[#15803D] text-[13px] font-semibold"
                      >
                        <Mail className="h-4 w-4" aria-hidden="true" />
                        <span>Email {BRAND.email}</span>
                      </a>
                      <a
                        href={`tel:${BRAND.phoneIntl}`}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white border border-green-200 text-[#15803D] text-[13px] font-semibold tabular-nums"
                      >
                        <Phone className="h-4 w-4" aria-hidden="true" />
                        <span>Call {BRAND.phone}</span>
                      </a>
                    </div>
                  </form>
                </div>
              )}
            </div>
          )}

          {/* 4. MY JOBS */}
          {activeTab === 'my-jobs' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-semibold text-slate-900">
                  My Jobs ({employer.postedJobs.length})
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('post-job')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#16A34A] text-white text-[13px] font-semibold hover:bg-[#15803D] cursor-pointer"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Post New Job</span>
                </button>
              </div>
              {employer.postedJobs.map((job) => (
                <div key={job.id} className="bg-white rounded-2xl border border-[#E6ECF2] p-5 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-[12px]">
                        {job.verifiedBadge ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-[#15803D]">
                            <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                            Verified And Published
                          </span>
                        ) : (
                          <span className="font-semibold text-[#1D6FD8]">Under Verification</span>
                        )}
                        <span className="text-slate-300">·</span>
                        <span className="text-slate-500 tabular-nums">{job.code}</span>
                        {job.boosted && (
                          <span className="px-2 py-0.5 rounded bg-[#EFF6FF] text-[#1D6FD8] font-semibold">Boosted</span>
                        )}
                      </div>
                      <h3 className="mt-1 font-display text-[17px] font-semibold text-slate-900">{job.title}</h3>
                      <p className="text-[13px] text-slate-600 tabular-nums">
                        {job.domain} · {job.location} · {formatSalaryDisplay(job.salary)} · {job.applicationsCount} Applications
                      </p>
                    </div>
                    <span className={`px-2.5 py-1 rounded-md text-[12px] font-semibold ${
                      job.status === 'Active' ? 'bg-[#F0FDF4] text-[#15803D]' : job.status === 'Under Verification' ? 'bg-[#EFF6FF] text-[#1D6FD8]' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {job.status}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-[#E6ECF2] text-[12px] font-medium">
                    {!job.verifiedBadge && (
                      <button
                        type="button"
                        onClick={() => { updateJobStatus(job.id, 'Active', true); flash('Job verified and published (Demo).'); }}
                        className="px-3 py-1.5 rounded-lg bg-[#16A34A] text-white cursor-pointer"
                      >
                        Approve &amp; Publish (Demo)
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => updateJobStatus(job.id, job.status === 'Paused' ? 'Active' : 'Paused')}
                      className="px-3 py-1.5 rounded-lg border border-[#E6ECF2] text-slate-700 hover:bg-[#F7F9FC] cursor-pointer"
                    >
                      {job.status === 'Paused' ? 'Repost / Resume' : 'Pause Job'}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleBoostJob(job.id)}
                      className="px-3 py-1.5 rounded-lg border border-[#E6ECF2] text-[#1D6FD8] hover:bg-[#EFF6FF] cursor-pointer"
                    >
                      {job.boosted ? 'Unboost' : 'Boost Job'}
                    </button>
                    <button
                      type="button"
                      onClick={() => updateJobStatus(job.id, 'Closed')}
                      className="px-3 py-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 5. ALL APPLICATIONS (SAVED IN RESUME BANK) */}
          {(activeTab === 'applications' || activeTab === 'shortlisted') && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-xl font-semibold text-slate-900">
                  {activeTab === 'shortlisted'
                    ? `Shortlisted Candidates (${shortlistedApps.length})`
                    : `All Applications (${filteredApps.length})`}
                </h2>
              </div>

              {activeTab === 'applications' && (
                <div className="bg-white rounded-2xl border border-[#E6ECF2] p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    value={appSearch}
                    onChange={(e) => setAppSearch(e.target.value)}
                    placeholder="Search candidate, job, location..."
                    className={inputCls}
                  />
                  <select value={appDomainFilter} onChange={(e) => setAppDomainFilter(e.target.value)} className={inputCls}>
                    <option value="All">All Domains</option>
                    {PHARMA_DOMAINS.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                  <select value={appStatusFilter} onChange={(e) => setAppStatusFilter(e.target.value)} className={inputCls}>
                    <option value="All">All Statuses</option>
                    {['Applied', 'Viewed', 'Shortlisted', 'Interview Scheduled', 'Selected', 'Hired'].map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              )}

              {(activeTab === 'shortlisted' ? shortlistedApps : filteredApps).map((app) => (
                <div key={app.id} className="bg-white rounded-2xl border border-[#E6ECF2] p-5 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-[12px]">
                        <span className="inline-flex items-center gap-1 font-semibold text-[#15803D]">
                          <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          Verified Candidate
                        </span>
                        <span className="text-slate-300">·</span>
                        <span className="text-slate-500 tabular-nums">Resume Score {app.resumeScore}/100</span>
                        <span className="text-slate-300">·</span>
                        <span className="text-slate-400 tabular-nums">{app.appliedAt}</span>
                      </div>
                      <h3 className="mt-1 font-display text-[17px] font-semibold text-slate-900">
                        {app.candidateName} — <span className="font-normal text-slate-600">{app.jobTitle}</span>
                      </h3>
                      <p className="text-[13px] text-slate-600 tabular-nums">
                        {app.qualification} · {app.experience} · {app.location}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {app.skills.map((sk) => (
                          <span key={sk} className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[11px] font-medium">
                            {sk}
                          </span>
                        ))}
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-md bg-[#F0FDF4] text-[#15803D] border border-green-200 text-[12px] font-semibold">
                      {app.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#E6ECF2] text-[12px] font-medium">
                    <button
                      type="button"
                      onClick={() =>
                        downloadResumeRecord(
                          app.candidateName,
                          app.qualification,
                          app.experience,
                          app.skills,
                          app.resumeFileName
                        )
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#EFF6FF] text-[#1D6FD8] cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      Download Resume
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateApplicationStatus(app.id, 'Shortlisted');
                        flash(`${app.candidateName} shortlisted.`);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#F0FDF4] text-[#15803D] border border-green-200 cursor-pointer"
                    >
                      Shortlist
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setScheduleTarget({
                          candidateId: app.candidateId,
                          candidateName: app.candidateName,
                          jobTitle: app.jobTitle,
                        })
                      }
                      className="px-3 py-1.5 rounded-lg bg-[#16A34A] text-white cursor-pointer"
                    >
                      Schedule Interview
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateApplicationStatus(app.id, 'Hired');
                        flash(`${app.candidateName} marked as Hired.`);
                      }}
                      className="px-3 py-1.5 rounded-lg border border-[#E6ECF2] text-slate-700 hover:bg-[#F7F9FC] cursor-pointer"
                    >
                      Mark Hired
                    </button>
                    <a
                      href={`tel:+91${app.candidateMobile}`}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E6ECF2] text-slate-700 hover:bg-[#F7F9FC] tabular-nums"
                    >
                      <Phone className="h-3.5 w-3.5 text-[#16A34A]" aria-hidden="true" />
                      Call Candidate
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setMsgToRole('Candidate');
                        setMsgSubject(`Regarding ${app.jobTitle}`);
                        setActiveTab('messages');
                      }}
                      className="px-3 py-1.5 rounded-lg text-[#1D6FD8] hover:underline cursor-pointer"
                    >
                      Portal Message
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 6. TALENT SEARCH + RESUME BANK */}
          {(activeTab === 'talent-search' || activeTab === 'resume-bank') && (
            <div className="space-y-5">
              <div>
                <h2 className="font-display text-xl font-semibold text-slate-900">
                  {activeTab === 'talent-search' ? 'Talent Search' : 'VCS Verified Resume Bank'} ({filteredCandidates.length} Verified Candidates)
                </h2>
                <p className="text-[13px] text-slate-500 mt-0.5">
                  Contact candidates strictly via Portal Message, Email, or Call.
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-[#E6ECF2] p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                <input
                  value={rbQuery}
                  onChange={(e) => setRbQuery(e.target.value)}
                  placeholder="Skills, title, salary..."
                  className={inputCls}
                />
                <select value={rbDomain} onChange={(e) => setRbDomain(e.target.value)} className={inputCls}>
                  <option value="All">All Domains</option>
                  {PHARMA_DOMAINS.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
                <select value={rbQual} onChange={(e) => setRbQual(e.target.value)} className={inputCls}>
                  <option value="All">All Qualifications</option>
                  <option value="B.Pharm">B.Pharm</option>
                  <option value="M.Pharm">M.Pharm</option>
                  <option value="M.Sc">M.Sc</option>
                  <option value="Pharm.D">Pharm.D</option>
                  <option value="MBA">MBA</option>
                </select>
                <select value={rbLocation} onChange={(e) => setRbLocation(e.target.value)} className={inputCls}>
                  <option value="All">All Locations</option>
                  {['Jaipur', 'Indore', 'Bengaluru', 'Mumbai', 'Ahmedabad', 'Baddi', 'Pune', 'Delhi'].map((l) => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </select>
                <select value={rbAvail} onChange={(e) => setRbAvail(e.target.value)} className={inputCls}>
                  <option value="All">Any Availability</option>
                  <option value="Immediate Joiner">Immediate Joiner</option>
                  <option value="15 Days">15 Days</option>
                  <option value="30 Days">30 Days</option>
                  <option value="60 Days">60 Days</option>
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filteredCandidates.map((cand) => {
                  const isSaved = employer.savedCandidateIds.includes(cand.id);
                  return (
                    <div key={cand.id} className="bg-white rounded-2xl border border-[#E6ECF2] p-5 flex flex-col justify-between gap-4 shadow-card">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-[12px]">
                          <span className="inline-flex items-center gap-1 font-semibold text-[#15803D]">
                            <BadgeCheck className="h-3.5 w-3.5 text-[#16A34A]" aria-hidden="true" />
                            Verified Candidate
                          </span>
                          <span className="text-slate-500 font-medium tabular-nums">
                            Resume Score {cand.resumeScore}/100
                          </span>
                        </div>
                        <h3 className="mt-2 font-display text-[17px] font-semibold text-slate-900">
                          {cand.fullName}
                        </h3>
                        <p className="text-[13px] text-slate-600">{cand.designation} · {cand.domain}</p>
                        <p className="mt-2 text-[13px] text-slate-600 tabular-nums">
                          {cand.qualification} ({cand.specialization}) · {cand.experience} · {cand.location}
                        </p>
                        <p className="text-[13px] text-[#15803D] font-medium mt-1 tabular-nums">
                          Expected: {cand.salaryExpectation} · {cand.availability}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {cand.skills.map((s) => (
                            <span key={s} className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[11px] font-medium">
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#E6ECF2] text-[12px] font-medium">
                        <button
                          type="button"
                          onClick={() => setInspectedCandidate(cand)}
                          className="px-3 py-1.5 rounded-lg bg-[#16A34A] text-white cursor-pointer"
                        >
                          View Profile &amp; Form
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleSaveCandidate(cand.id)}
                          className={`px-3 py-1.5 rounded-lg border cursor-pointer ${
                            isSaved ? 'bg-[#F0FDF4] border-green-200 text-[#15803D]' : 'border-[#E6ECF2] text-slate-700'
                          }`}
                        >
                          {isSaved ? 'Saved' : 'Save Candidate'}
                        </button>
                        <a
                          href={`tel:+91${cand.mobile}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E6ECF2] text-slate-700 tabular-nums"
                        >
                          <Phone className="h-3.5 w-3.5 text-[#16A34A]" aria-hidden="true" />
                          Call
                        </a>
                        <a
                          href={`mailto:${cand.email}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E6ECF2] text-[#1D6FD8]"
                        >
                          <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                          Email
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 7. SAVED VERIFIED CANDIDATES / TALENT POOL */}
          {activeTab === 'saved-candidates' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-[#E6ECF2] p-6 space-y-4">
                <h2 className="font-display text-xl font-semibold text-slate-900">
                  Talent Pools &amp; Saved Verified Candidates ({savedCandidates.length})
                </h2>
                <div className="flex flex-wrap gap-2 max-w-md">
                  <input
                    value={newPoolName}
                    onChange={(e) => setNewPoolName(e.target.value)}
                    placeholder="Create new Talent Pool name"
                    className={inputCls}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newPoolName.trim()) return;
                      onUpdateEmployer({
                        ...employer,
                        talentPools: [
                          ...employer.talentPools,
                          {
                            id: `pool_${Date.now()}`,
                            name: newPoolName.trim(),
                            candidateIds: employer.savedCandidateIds.slice(0, 3),
                            createdAt: new Date().toISOString().slice(0, 10),
                          },
                        ],
                      });
                      setNewPoolName('');
                      flash('New Talent Pool created.');
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#16A34A] text-white text-[13px] font-semibold cursor-pointer shrink-0"
                  >
                    <FolderPlus className="h-4 w-4" aria-hidden="true" />
                    Create Pool
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {employer.talentPools.map((pool) => (
                    <div key={pool.id} className="p-4 rounded-xl bg-[#F0FDF4] border border-green-200 flex items-center justify-between">
                      <div>
                        <div className="font-semibold text-[14px] text-slate-900">{pool.name}</div>
                        <div className="text-[12px] text-slate-600 tabular-nums">{pool.candidateIds.length} Verified Candidates</div>
                      </div>
                      <Users className="h-5 w-5 text-[#16A34A]" aria-hidden="true" />
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                {savedCandidates.map((cand) => (
                  <div key={cand.id} className="bg-white rounded-2xl border border-[#E6ECF2] p-5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="font-semibold text-[15px] text-slate-900">{cand.fullName}</div>
                      <div className="text-[13px] text-slate-600 tabular-nums">
                        {cand.designation} · {cand.qualification} · {cand.experience} · {cand.location}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => setInspectedCandidate(cand)} className="px-3 py-1.5 rounded-lg bg-[#16A34A] text-white text-[12px] font-semibold cursor-pointer">
                        View Resume
                      </button>
                      <button type="button" onClick={() => toggleSaveCandidate(cand.id)} className="px-3 py-1.5 rounded-lg border border-[#E6ECF2] text-[12px] text-slate-600 cursor-pointer">
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 8. INTERVIEW SCHEDULED */}
          {activeTab === 'interviews' && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-semibold text-slate-900">
                Scheduled Interviews ({interviews.length})
              </h2>
              {interviews.map((item) => (
                <div key={item.id} className="bg-white rounded-2xl border border-[#E6ECF2] p-5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-display text-[16px] font-semibold text-slate-900">
                      {item.candidateName} — {item.jobTitle}
                    </div>
                    <div className="text-[13px] text-slate-600 tabular-nums">
                      {item.date} · {item.time} · {item.modeOrVenue}
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-md bg-[#F0FDF4] text-[#15803D] text-[12px] font-semibold">
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* BILLING / PLANS */}
          {activeTab === 'billing' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-[#E6ECF2] p-6 sm:p-8 space-y-5">
                <div>
                  <h2 className="font-display text-xl font-semibold text-slate-900">
                    Employer Hiring Plans (INR)
                  </h2>
                  <p className="text-[13px] text-slate-500 mt-1">
                    Select a verified recruitment plan. Requests are saved locally and synced to Google Cloud Firestore when signed in.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {EMPLOYER_PLANS.map((plan) => (
                    <div
                      key={plan.name}
                      className={`rounded-2xl border p-6 flex flex-col justify-between gap-5 ${plan.accentClasses}`}
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-display text-[17px] font-semibold text-[#0F2A56]">
                            {plan.name}
                          </h3>
                          {plan.highlight && (
                            <span className="px-2 py-0.5 rounded-full bg-yellow-200 text-yellow-900 text-[10px] font-bold">
                              POPULAR
                            </span>
                          )}
                        </div>
                        <div>
                          <div className="font-display text-3xl font-bold text-[#0F2A56] tabular-nums">
                            {plan.priceLabel}
                          </div>
                          <div className="text-[12px] text-slate-600">{plan.duration}</div>
                        </div>
                        <ul className="space-y-2 text-[13px] text-slate-700">
                          {plan.features.map((feat) => (
                            <li key={feat} className="flex items-start gap-2">
                              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onRequestPlan(plan);
                          flash(`${plan.name} (${plan.priceLabel}) requested — Pending VCS Verification.`);
                        }}
                        className={`w-full py-2.5 rounded-xl text-[13px] font-semibold text-white cursor-pointer transition-all ${
                          plan.highlight
                            ? 'bg-gradient-to-r from-[#1D6FD8] to-purple-600 hover:from-[#1558B0] hover:to-purple-700'
                            : 'bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-700 hover:to-teal-600'
                        }`}
                      >
                        Request {plan.priceLabel} Plan
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-[#E6ECF2] p-6 space-y-4">
                <h3 className="font-display text-[17px] font-semibold text-slate-900">
                  Payment &amp; Invoice History ({payments.length})
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[13px] border-collapse min-w-[600px]">
                    <thead>
                      <tr className="border-b border-[#E6ECF2] text-slate-500">
                        <th className="py-2 pr-3 font-medium">Plan</th>
                        <th className="py-2 px-3 font-medium">Amount</th>
                        <th className="py-2 px-3 font-medium">Date</th>
                        <th className="py-2 pl-3 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E6ECF2]">
                      {payments.map((pay) => (
                        <tr key={pay.id}>
                          <td className="py-3 pr-3 font-medium text-slate-900">{pay.planName}</td>
                          <td className="py-3 px-3 font-semibold text-[#0F2A56] tabular-nums">
                            ₹{pay.amountInr.toLocaleString('en-IN')}
                          </td>
                          <td className="py-3 px-3 text-slate-500 tabular-nums">{pay.requestedAt}</td>
                          <td className="py-3 pl-3">
                            <span className={`px-2.5 py-0.5 rounded-md text-[12px] font-semibold ${
                              pay.status === 'Paid'
                                ? 'bg-emerald-50 text-emerald-700'
                                : pay.status === 'Pending Verification'
                                ? 'bg-blue-50 text-[#1D6FD8]'
                                : pay.status === 'Refunded'
                                ? 'bg-amber-50 text-amber-700'
                                : 'bg-red-50 text-red-600'
                            }`}>
                              {pay.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ANALYTICS */}
          {activeTab === 'analytics' && (() => {
            const totalActiveApps = applications.filter((a) => a.status !== 'Withdrawn').length;
            const shortlistRate = totalActiveApps > 0 ? Math.round((shortlistedApps.length / totalActiveApps) * 100) : 0;
            const domainBreakdown = PHARMA_DOMAINS.map((d) => ({
              domain: d,
              count: applications.filter((a) => a.domain === d && a.status !== 'Withdrawn').length,
            })).filter((x) => x.count > 0);
            const maxDomainCount = Math.max(1, ...domainBreakdown.map((d) => d.count));

            return (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  <div className="bg-white rounded-2xl border border-blue-200 p-5 shadow-card">
                    <div className="text-[12px] font-medium text-slate-500">Active Job Posts</div>
                    <div className="mt-1.5 font-display text-3xl font-bold text-[#1D6FD8] tabular-nums">
                      {employer.postedJobs.filter((j) => j.status === 'Active').length}
                    </div>
                  </div>
                  <div className="bg-white rounded-2xl border border-purple-200 p-5 shadow-card">
                    <div className="text-[12px] font-medium text-slate-500">Total Applicants</div>
                    <div className="mt-1.5 font-display text-3xl font-bold text-purple-600 tabular-nums">
                      {totalActiveApps}
                    </div>
                  </div>
                  <div className="bg-white rounded-2xl border border-emerald-200 p-5 shadow-card">
                    <div className="text-[12px] font-medium text-slate-500">Shortlist Rate</div>
                    <div className="mt-1.5 font-display text-3xl font-bold text-emerald-600 tabular-nums">
                      {shortlistRate}%
                    </div>
                  </div>
                  <div className="bg-white rounded-2xl border border-orange-200 p-5 shadow-card">
                    <div className="text-[12px] font-medium text-slate-500">Resume Bank Pool</div>
                    <div className="mt-1.5 font-display text-3xl font-bold text-orange-600 tabular-nums">
                      {resumeBank.length}
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-[#E6ECF2] p-6 sm:p-8 space-y-5">
                  <div>
                    <h2 className="font-display text-xl font-semibold text-slate-900">
                      Applications by Pharma Domain
                    </h2>
                    <p className="text-[13px] text-slate-500">
                      Distribution of verified candidate applications across your open departments.
                    </p>
                  </div>
                  <div className="space-y-4">
                    {(domainBreakdown.length > 0 ? domainBreakdown : [{ domain: 'Quality Assurance', count: 0 }]).map((row, idx) => {
                      const barColors = ['bg-[#1D6FD8]', 'bg-emerald-500', 'bg-purple-500', 'bg-orange-500', 'bg-pink-500'];
                      return (
                        <div key={row.domain} className="space-y-1.5">
                          <div className="flex items-center justify-between text-[13px]">
                            <span className="font-medium text-slate-800">{row.domain}</span>
                            <span className="text-slate-600 font-semibold tabular-nums">{row.count} Applicants</span>
                          </div>
                          <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${barColors[idx % barColors.length]}`}
                              style={{ width: `${row.count === 0 ? 4 : Math.max(12, Math.round((row.count / maxDomainCount) * 100))}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* 9. MESSAGES */}
          {activeTab === 'messages' && (
            <div className="space-y-5">
              <div className="bg-white rounded-2xl border border-[#E6ECF2] p-6 space-y-3">
                <h2 className="font-display text-xl font-semibold text-slate-900">Portal Messages</h2>
                {employerMessages.map((msg) => (
                  <div key={msg.id} className="p-4 rounded-xl bg-[#F7F9FC] border border-[#E6ECF2] space-y-1">
                    <div className="flex justify-between text-[12px]">
                      <span className="font-semibold text-[#15803D]">{msg.fromName}</span>
                      <span className="text-slate-400 tabular-nums">{msg.sentAt}</span>
                    </div>
                    <div className="font-semibold text-[14px] text-slate-900">{msg.subject}</div>
                    <p className="text-[13px] text-slate-600">{msg.body}</p>
                  </div>
                ))}
              </div>
              <div className="bg-white rounded-2xl border border-[#E6ECF2] p-6 space-y-3">
                <h3 className="font-display text-[15px] font-semibold text-slate-900">Send Portal Message</h3>
                <select value={msgToRole} onChange={(e) => setMsgToRole(e.target.value as typeof msgToRole)} className={inputCls}>
                  <option value="Candidate">To Shortlisted Candidate</option>
                  <option value="Vardhman Consultancy Services">To Vardhman Consultancy Services</option>
                </select>
                <input value={msgSubject} onChange={(e) => setMsgSubject(e.target.value)} placeholder="Subject" className={inputCls} />
                <textarea rows={3} value={msgBody} onChange={(e) => setMsgBody(e.target.value)} placeholder="Message inside portal..." className="w-full p-3 rounded-lg border border-[#E6ECF2] text-[14px]" />
                <button
                  type="button"
                  onClick={() => {
                    if (!msgSubject.trim() || !msgBody.trim()) return;
                    onSendMessage({
                      fromName: `${employer.companyProfile.companyType} (Verified)`,
                      fromRole: 'Employer',
                      toRole: msgToRole,
                      subject: msgSubject.trim(),
                      body: msgBody.trim(),
                    });
                    setMsgSubject('');
                    setMsgBody('');
                    flash('Portal message sent.');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#16A34A] text-white text-[13px] font-semibold cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  Send Message
                </button>
              </div>
            </div>
          )}

          {/* 10. SETTINGS */}
          {activeTab === 'settings' && (
            <div className="bg-white rounded-2xl border border-[#E6ECF2] p-6 sm:p-8 space-y-4">
              <h2 className="font-display text-xl font-semibold text-slate-900">Employer Settings</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl">
                <div>
                  <label className="block text-[13px] font-medium text-slate-700 mb-1">Change Mobile</label>
                  <input value={setMobile} onChange={(e) => setSetMobile(e.target.value.replace(/\D/g, '').slice(0, 10))} className={`${inputCls} tabular-nums`} />
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-slate-700 mb-1">Change Email</label>
                  <input value={setEmail} onChange={(e) => setSetEmail(e.target.value)} className={inputCls} />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[13px] font-medium text-slate-700 mb-1">Change Password (Optional)</label>
                  <input type="password" value={setPass} onChange={(e) => setSetPass(e.target.value)} placeholder="New password (min 6 chars)" className={inputCls} />
                </div>
              </div>
              <label className="flex items-center gap-2 text-[13px] text-slate-700">
                <input type="checkbox" checked={emailAlertsOnly} onChange={(e) => setEmailAlertsOnly(e.target.checked)} className="h-4 w-4 accent-[#16A34A]" />
                Email Notifications Only
              </label>
              <button
                type="button"
                onClick={() => {
                  onUpdateEmployer({
                    ...employer,
                    mobile: setMobile || employer.mobile,
                    email: setEmail || employer.email,
                    passwordHash: setPass.length >= 6 ? hashPasswordLocal(setPass) : employer.passwordHash,
                  });
                  setSetPass('');
                  flash('Settings updated.');
                }}
                className="px-5 py-2.5 rounded-lg bg-[#16A34A] text-white text-[13px] font-semibold cursor-pointer"
              >
                Save Settings
              </button>
            </div>
          )}

          {/* 11. HELP */}
          {activeTab === 'help' && (
            <div className="bg-white rounded-2xl border border-[#E6ECF2] p-6 sm:p-8 space-y-4">
              <h2 className="font-display text-xl font-semibold text-slate-900">Help — Contact {BRAND.name}</h2>
              <p className="text-[14px] text-slate-600">{BRAND.address}</p>
              <p className="text-[13px] text-slate-500">{BRAND.websitePrimary}</p>
              <div className="flex flex-wrap gap-3">
                <a href={`mailto:${BRAND.email}`} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1D6FD8] text-white text-[13px] font-semibold">
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  <span>{BRAND.email}</span>
                </a>
                <a href={`tel:${BRAND.phoneIntl}`} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#16A34A] text-white text-[13px] font-semibold tabular-nums">
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  <span>Call Now {BRAND.phone}</span>
                </a>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Candidate Full Application Form & Profile Modal */}
      {inspectedCandidate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/30"
          onClick={() => setInspectedCandidate(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-xl bg-white rounded-2xl border border-[#E6ECF2] shadow-2xl p-6 space-y-4 animate-modal-in" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <div>
                <div className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#15803D]">
                  <BadgeCheck className="h-4 w-4" />
                  Verified Candidate · Resume Verified
                </div>
                <h3 className="font-display text-xl font-semibold text-slate-900 mt-1">{inspectedCandidate.fullName}</h3>
                <p className="text-[13px] text-slate-600">{inspectedCandidate.designation} · {inspectedCandidate.domain}</p>
              </div>
              <button type="button" onClick={() => setInspectedCandidate(null)} className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"><X className="h-5 w-5" /></button>
            </div>
            <div className="text-[13px] text-slate-700 space-y-1.5 border-y border-[#E6ECF2] py-4 tabular-nums">
              <p><strong>Qualification:</strong> {inspectedCandidate.qualification} ({inspectedCandidate.specialization})</p>
              <p><strong>Experience:</strong> {inspectedCandidate.experience}</p>
              <p><strong>Location:</strong> {inspectedCandidate.location} (Preferred: {inspectedCandidate.preferredLocations.join(', ')})</p>
              <p><strong>Salary Expectation:</strong> {inspectedCandidate.salaryExpectation} · Availability: {inspectedCandidate.availability}</p>
              <p><strong>Summary:</strong> {inspectedCandidate.profileSummary}</p>
              <p><strong>Contact:</strong> {inspectedCandidate.email} · {inspectedCandidate.mobile}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  downloadResumeRecord(
                    inspectedCandidate.fullName,
                    inspectedCandidate.qualification,
                    inspectedCandidate.experience,
                    inspectedCandidate.skills,
                    inspectedCandidate.resumeFileName
                  )
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#16A34A] text-white text-[13px] font-semibold cursor-pointer"
              >
                <Download className="h-4 w-4" />
                Download Resume
              </button>
              <a href={`tel:+91${inspectedCandidate.mobile}`} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#E6ECF2] text-[13px] font-medium text-slate-700 tabular-nums">
                <Phone className="h-4 w-4 text-[#16A34A]" />
                Call Candidate
              </a>
              <a href={`mailto:${inspectedCandidate.email}`} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#E6ECF2] text-[13px] font-medium text-[#1D6FD8]">
                <Mail className="h-4 w-4" />
                Email
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Schedule Interview Modal */}
      {scheduleTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/30"
          onClick={() => setScheduleTarget(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md bg-white rounded-2xl border border-[#E6ECF2] shadow-2xl p-6 space-y-4 animate-modal-in" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-display text-lg font-semibold text-slate-900">
              Schedule Interview — {scheduleTarget.candidateName}
            </h3>
            <div className="space-y-3">
              <div>
                <label className="block text-[12px] font-medium text-slate-600 mb-1">Date</label>
                <input type="date" value={intDate} onChange={(e) => setIntDate(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-slate-600 mb-1">Time</label>
                <input value={intTime} onChange={(e) => setIntTime(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-slate-600 mb-1">Venue / Online Link</label>
                <input value={intVenue} onChange={(e) => setIntVenue(e.target.value)} className={inputCls} />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setScheduleTarget(null)} className="px-4 py-2 rounded-lg border border-[#E6ECF2] text-[13px] cursor-pointer">
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onScheduleInterview({
                    jobTitle: scheduleTarget.jobTitle,
                    companyType: employer.companyProfile.companyType,
                    candidateId: scheduleTarget.candidateId,
                    candidateName: scheduleTarget.candidateName,
                    date: intDate,
                    time: intTime,
                    modeOrVenue: intVenue,
                    contactPerson: `${employer.contactName} — VCS Verified Employer`,
                  });
                  setScheduleTarget(null);
                  flash('Interview scheduled & portal notification sent.');
                }}
                className="px-4 py-2 rounded-lg bg-[#16A34A] text-white text-[13px] font-semibold cursor-pointer"
              >
                Confirm Interview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
