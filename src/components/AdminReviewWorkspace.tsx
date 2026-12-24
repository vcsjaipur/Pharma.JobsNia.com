import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  AlertTriangle,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  FilePlus2,
  FileText,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Search,
  Send,
  Trash2,
  Upload,
  UserCheck,
  X,
  XCircle,
} from 'lucide-react';
import {
  BRAND,
  PHARMA_DOMAINS,
  type CompanyType,
  type DomainName,
} from '../data/jobs';
import type {
  CloudCandidateSubmission,
  CloudEmployerRequirement,
  ReviewStatus,
} from '../firebase';
import { triggerTextDownload } from '../types/portal';

export type ReviewWorkspaceMode = 'overview' | 'candidates' | 'employers' | 'forms';

interface AdminReviewWorkspaceProps {
  mode: ReviewWorkspaceMode;
  reviewerEmail: string;
  cloudConnected: boolean;
  candidateSubmissions: CloudCandidateSubmission[];
  employerRequirements: CloudEmployerRequirement[];
  liveJobsCount: number;
  resumeBankCount: number;
  onReviewCandidate: (id: string, status: ReviewStatus, comment: string) => void;
  onReviewEmployer: (
    id: string,
    status: ReviewStatus,
    comment: string,
    publishToJobs?: boolean
  ) => void;
  onDeleteCandidate: (id: string) => void;
  onDeleteEmployer: (id: string) => void;
  onSubmitCandidateForm: (
    payload: Omit<
      CloudCandidateSubmission,
      'reviewStatus' | 'adminComment' | 'reviewedBy' | 'reviewedAtLabel' | 'createdAtLabel'
    >
  ) => void;
  onSubmitEmployerForm: (
    payload: Omit<
      CloudEmployerRequirement,
      'reviewStatus' | 'adminComment' | 'reviewedBy' | 'reviewedAtLabel' | 'createdAtLabel'
    >
  ) => void;
  onSwitchMode: (mode: ReviewWorkspaceMode) => void;
  onOpenJobsManager?: () => void;
}

const INDIA_CITIES = [
  'Jaipur, Rajasthan',
  'Baddi, Himachal Pradesh',
  'Hyderabad, Telangana',
  'Mumbai, Maharashtra',
  'Ahmedabad, Gujarat',
  'Bengaluru, Karnataka',
  'Pune, Maharashtra',
  'Indore, Madhya Pradesh',
  'Vadodara, Gujarat',
  'Pan India',
];

const REVIEW_STATUS_OPTIONS: Array<'All' | ReviewStatus> = [
  'All',
  'Pending',
  'Approved',
  'Needs Correction',
  'Rejected',
];

function getStatusBadgeClasses(status: ReviewStatus): string {
  if (status === 'Approved') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (status === 'Needs Correction') return 'bg-amber-50 text-amber-800 border-amber-200';
  if (status === 'Rejected') return 'bg-red-50 text-red-700 border-red-200';
  return 'bg-blue-50 text-[#1D6FD8] border-blue-200';
}

function getStatusIcon(status: ReviewStatus) {
  if (status === 'Approved') return <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />;
  if (status === 'Needs Correction')
    return <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />;
  if (status === 'Rejected') return <XCircle className="h-3.5 w-3.5" aria-hidden="true" />;
  return <Clock className="h-3.5 w-3.5" aria-hidden="true" />;
}

export function AdminReviewWorkspace({
  mode,
  reviewerEmail,
  cloudConnected,
  candidateSubmissions,
  employerRequirements,
  liveJobsCount,
  resumeBankCount,
  onReviewCandidate,
  onReviewEmployer,
  onDeleteCandidate,
  onDeleteEmployer,
  onSubmitCandidateForm,
  onSubmitEmployerForm,
  onSwitchMode,
  onOpenJobsManager,
}: AdminReviewWorkspaceProps) {
  // Queue filters
  const [candSearch, setCandSearch] = useState('');
  const [candStatusFilter, setCandStatusFilter] = useState<'All' | ReviewStatus>('All');
  const [empSearch, setEmpSearch] = useState('');
  const [empStatusFilter, setEmpStatusFilter] = useState<'All' | ReviewStatus>('All');

  // Active review modals
  const [reviewingCand, setReviewingCand] = useState<CloudCandidateSubmission | null>(null);
  const [candCommentDraft, setCandCommentDraft] = useState('');
  const [candStatusDraft, setCandStatusDraft] = useState<ReviewStatus>('Pending');

  const [reviewingEmp, setReviewingEmp] = useState<CloudEmployerRequirement | null>(null);
  const [empCommentDraft, setEmpCommentDraft] = useState('');
  const [empStatusDraft, setEmpStatusDraft] = useState<ReviewStatus>('Pending');

  // Inline delete confirm state
  const [confirmDeleteCandId, setConfirmDeleteCandId] = useState<string | null>(null);
  const [confirmDeleteEmpId, setConfirmDeleteEmpId] = useState<string | null>(null);

  // Embedded Both Forms state
  const [formTab, setFormTab] = useState<'candidate' | 'employer'>('candidate');
  const [formNotice, setFormNotice] = useState<string | null>(null);

  // Candidate Form fields
  const [cfName, setCfName] = useState('');
  const [cfEmail, setCfEmail] = useState('');
  const [cfMobile, setCfMobile] = useState('');
  const [cfCity, setCfCity] = useState('Jaipur, Rajasthan');
  const [cfQualification, setCfQualification] = useState('B.Pharm');
  const [cfDomain, setCfDomain] = useState<DomainName>('Quality Assurance');
  const [cfExperience, setCfExperience] = useState('2 - 4 Years');
  const [cfCurrentCtc, setCfCurrentCtc] = useState('');
  const [cfNoticePeriod, setCfNoticePeriod] = useState('30 Days');
  const [cfJobTitle, setCfJobTitle] = useState('');
  const [cfJobCode, setCfJobCode] = useState('');
  const [cfResumeName, setCfResumeName] = useState('');
  const [cfCoverNote, setCfCoverNote] = useState('');

  // Employer Form fields
  const [efCompanyName, setEfCompanyName] = useState('');
  const [efCompanyType, setEfCompanyType] = useState<CompanyType>('Leading Indian Pharma Company');
  const [efContactPerson, setEfContactPerson] = useState('');
  const [efEmail, setEfEmail] = useState('');
  const [efMobile, setEfMobile] = useState('');
  const [efJobTitle, setEfJobTitle] = useState('');
  const [efDomain, setEfDomain] = useState<DomainName>('Quality Assurance');
  const [efLocation, setEfLocation] = useState('Jaipur, Rajasthan');
  const [efExperience, setEfExperience] = useState('2 - 5 Years');
  const [efSalary, setEfSalary] = useState('₹4.5 - ₹8.5 LPA');
  const [efVacancies, setEfVacancies] = useState('2');
  const [efQualification, setEfQualification] = useState('B.Pharm / M.Pharm');
  const [efJobType, setEfJobType] = useState('Full-Time · On-Site');
  const [efDescription, setEfDescription] = useState('');

  const flashNotice = (msg: string) => {
    setFormNotice(msg);
    window.setTimeout(() => setFormNotice(null), 4000);
  };

  const candStats = useMemo(() => {
    return {
      total: candidateSubmissions.length,
      pending: candidateSubmissions.filter((c) => c.reviewStatus === 'Pending').length,
      approved: candidateSubmissions.filter((c) => c.reviewStatus === 'Approved').length,
      correction: candidateSubmissions.filter((c) => c.reviewStatus === 'Needs Correction').length,
      rejected: candidateSubmissions.filter((c) => c.reviewStatus === 'Rejected').length,
    };
  }, [candidateSubmissions]);

  const empStats = useMemo(() => {
    return {
      total: employerRequirements.length,
      pending: employerRequirements.filter((e) => e.reviewStatus === 'Pending').length,
      approved: employerRequirements.filter((e) => e.reviewStatus === 'Approved').length,
      correction: employerRequirements.filter((e) => e.reviewStatus === 'Needs Correction').length,
      rejected: employerRequirements.filter((e) => e.reviewStatus === 'Rejected').length,
    };
  }, [employerRequirements]);

  const filteredCandidates = useMemo(() => {
    const q = candSearch.trim().toLowerCase();
    return candidateSubmissions.filter((c) => {
      if (candStatusFilter !== 'All' && c.reviewStatus !== candStatusFilter) return false;
      if (!q) return true;
      return (
        c.fullName.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.mobile.toLowerCase().includes(q) ||
        c.jobTitle.toLowerCase().includes(q) ||
        c.domain.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q) ||
        c.resumeFileName.toLowerCase().includes(q)
      );
    });
  }, [candidateSubmissions, candSearch, candStatusFilter]);

  const filteredEmployers = useMemo(() => {
    const q = empSearch.trim().toLowerCase();
    return employerRequirements.filter((e) => {
      if (empStatusFilter !== 'All' && e.reviewStatus !== empStatusFilter) return false;
      if (!q) return true;
      return (
        e.companyName.toLowerCase().includes(q) ||
        e.contactPerson.toLowerCase().includes(q) ||
        e.jobTitle.toLowerCase().includes(q) ||
        e.domain.toLowerCase().includes(q) ||
        e.location.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q)
      );
    });
  }, [employerRequirements, empSearch, empStatusFilter]);

  const openCandidateReview = (item: CloudCandidateSubmission) => {
    setReviewingCand(item);
    setCandStatusDraft(item.reviewStatus);
    setCandCommentDraft(item.adminComment || '');
  };

  const openEmployerReview = (item: CloudEmployerRequirement) => {
    setReviewingEmp(item);
    setEmpStatusDraft(item.reviewStatus);
    setEmpCommentDraft(item.adminComment || '');
  };

  const handleSaveCandidateReview = (statusOverride?: ReviewStatus) => {
    if (!reviewingCand) return;
    const nextStatus = statusOverride ?? candStatusDraft;
    onReviewCandidate(reviewingCand.id, nextStatus, candCommentDraft.trim());
    setReviewingCand({
      ...reviewingCand,
      reviewStatus: nextStatus,
      adminComment: candCommentDraft.trim(),
      reviewedBy: reviewerEmail,
      reviewedAtLabel: 'Just updated',
    });
    setCandStatusDraft(nextStatus);
    flashNotice(`Candidate "${reviewingCand.fullName}" marked as ${nextStatus}.`);
  };

  const handleSaveEmployerReview = (statusOverride?: ReviewStatus, publishToJobs?: boolean) => {
    if (!reviewingEmp) return;
    const nextStatus = statusOverride ?? empStatusDraft;
    onReviewEmployer(reviewingEmp.id, nextStatus, empCommentDraft.trim(), publishToJobs);
    setReviewingEmp({
      ...reviewingEmp,
      reviewStatus: nextStatus,
      adminComment: empCommentDraft.trim(),
      reviewedBy: reviewerEmail,
      reviewedAtLabel: 'Just updated',
    });
    setEmpStatusDraft(nextStatus);
    flashNotice(
      publishToJobs
        ? `Requirement "${reviewingEmp.jobTitle}" approved & published to Live Jobs!`
        : `Requirement "${reviewingEmp.jobTitle}" marked as ${nextStatus}.`
    );
  };

  const handleResumeFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setCfResumeName(file.name);
  };

  const handleCandidateFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!cfName.trim() || !cfEmail.trim() || !cfMobile.trim()) return;
    onSubmitCandidateForm({
      id: `cand_sub_${Date.now()}`,
      fullName: cfName.trim(),
      email: cfEmail.trim(),
      mobile: cfMobile.trim(),
      city: cfCity,
      qualification: cfQualification.trim() || 'B.Pharm',
      domain: cfDomain,
      experience: cfExperience.trim() || 'Fresher',
      currentCtc: cfCurrentCtc.trim() || 'As per industry',
      noticePeriod: cfNoticePeriod.trim() || 'Immediate',
      jobCode: cfJobCode.trim() || 'DIRECT',
      jobTitle: cfJobTitle.trim() || `${cfDomain} Opening`,
      resumeFileName: cfResumeName.trim() || `${cfName.trim().replace(/\s+/g, '_')}_Resume.pdf`,
      coverNote: cfCoverNote.trim(),
    });
    setCfName('');
    setCfEmail('');
    setCfMobile('');
    setCfCurrentCtc('');
    setCfJobTitle('');
    setCfJobCode('');
    setCfResumeName('');
    setCfCoverNote('');
    flashNotice('Candidate Application Form saved to Review Queue & Cloud!');
    onSwitchMode('candidates');
  };

  const handleEmployerFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!efCompanyName.trim() || !efJobTitle.trim() || !efEmail.trim()) return;
    onSubmitEmployerForm({
      id: `emp_req_${Date.now()}`,
      companyName: efCompanyName.trim(),
      companyType: efCompanyType,
      contactPerson: efContactPerson.trim() || 'HR Team',
      email: efEmail.trim(),
      mobile: efMobile.trim() || BRAND.phone,
      jobTitle: efJobTitle.trim(),
      domain: efDomain,
      location: efLocation,
      experience: efExperience.trim() || '2 - 5 Years',
      salary: efSalary.trim() || 'Best in Industry',
      vacancies: efVacancies.trim() || '1',
      qualification: efQualification.trim() || 'B.Pharm / M.Pharm',
      jobType: efJobType,
      jobDescription: efDescription.trim() || 'Corporate pharmaceutical hiring requirement.',
    });
    setEfCompanyName('');
    setEfContactPerson('');
    setEfEmail('');
    setEfMobile('');
    setEfJobTitle('');
    setEfDescription('');
    flashNotice('Employer Requirement Form saved to Review Queue & Cloud!');
    onSwitchMode('employers');
  };

  const downloadCandidateSummary = (c: CloudCandidateSubmission) => {
    triggerTextDownload(
      `${c.fullName.replace(/\s+/g, '_')}_Application_Review.txt`,
      [
        `${BRAND.name} — Candidate Application Review Record`,
        `Applicant: ${c.fullName}`,
        `Email: ${c.email} | Mobile: ${c.mobile}`,
        `City: ${c.city} | Qualification: ${c.qualification}`,
        `Department / Domain: ${c.domain}`,
        `Experience: ${c.experience} | Current CTC: ${c.currentCtc || '—'} | Notice: ${c.noticePeriod || '—'}`,
        `Applied Role: ${c.jobTitle} (${c.jobCode || 'DIRECT'})`,
        `Resume File Attached: ${c.resumeFileName}`,
        `Cover Note: ${c.coverNote || '—'}`,
        `--- ADMIN REVIEW ---`,
        `Status: ${c.reviewStatus}`,
        `Admin Comment: ${c.adminComment || 'No comments yet'}`,
        `Reviewed By: ${c.reviewedBy || reviewerEmail}`,
        `Updated: ${c.reviewedAtLabel || c.createdAtLabel || 'Recent'}`,
      ].join('\n')
    );
  };

  const downloadEmployerSlip = (e: CloudEmployerRequirement) => {
    triggerTextDownload(
      `${e.companyName.replace(/\s+/g, '_')}_Requirement_Slip.txt`,
      [
        `${BRAND.name} — Employer Requirement Review Slip`,
        `Company: ${e.companyName} (${e.companyType})`,
        `Contact Person: ${e.contactPerson}`,
        `Email: ${e.email} | Mobile: ${e.mobile}`,
        `Job Title: ${e.jobTitle}`,
        `Domain: ${e.domain} | Location: ${e.location}`,
        `Experience: ${e.experience} | Salary: ${e.salary} | Vacancies: ${e.vacancies}`,
        `Qualification: ${e.qualification} | Job Type: ${e.jobType}`,
        `Description: ${e.jobDescription}`,
        `--- ADMIN REVIEW ---`,
        `Status: ${e.reviewStatus}`,
        `Admin Comment: ${e.adminComment || 'No comments yet'}`,
        `Reviewed By: ${e.reviewedBy || reviewerEmail}`,
        `Updated: ${e.reviewedAtLabel || e.createdAtLabel || 'Recent'}`,
      ].join('\n')
    );
  };

  const inputCls =
    'w-full h-10 px-3 rounded-xl border border-[#DCE4EE] bg-white text-[13px] text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1D6FD8]/30 focus:border-[#1D6FD8]';

  return (
    <div className="space-y-6">
      {formNotice && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-[13px] font-medium text-emerald-800 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
            {formNotice}
          </span>
          <button
            type="button"
            onClick={() => setFormNotice(null)}
            className="text-emerald-700 hover:text-emerald-900 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* OVERVIEW MODE */}
      {mode === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl border border-blue-200 p-5 shadow-sm">
              <div className="text-[12px] font-medium text-slate-500">Live Active Jobs</div>
              <div className="mt-1.5 font-display text-3xl font-bold text-[#1D6FD8] tabular-nums">
                {liveJobsCount}
              </div>
              {onOpenJobsManager && (
                <button
                  type="button"
                  onClick={onOpenJobsManager}
                  className="mt-2 text-[12px] font-semibold text-[#1D6FD8] hover:underline cursor-pointer"
                >
                  Manage / Post Jobs →
                </button>
              )}
            </div>
            <div className="bg-white rounded-2xl border border-amber-200 p-5 shadow-sm">
              <div className="text-[12px] font-medium text-slate-500">Pending Candidate Forms</div>
              <div className="mt-1.5 font-display text-3xl font-bold text-amber-600 tabular-nums">
                {candStats.pending}
              </div>
              <button
                type="button"
                onClick={() => onSwitchMode('candidates')}
                className="mt-2 text-[12px] font-semibold text-amber-700 hover:underline cursor-pointer"
              >
                Review {candStats.total} Forms →
              </button>
            </div>
            <div className="bg-white rounded-2xl border border-purple-200 p-5 shadow-sm">
              <div className="text-[12px] font-medium text-slate-500">Pending Employer Req.</div>
              <div className="mt-1.5 font-display text-3xl font-bold text-purple-700 tabular-nums">
                {empStats.pending}
              </div>
              <button
                type="button"
                onClick={() => onSwitchMode('employers')}
                className="mt-2 text-[12px] font-semibold text-purple-700 hover:underline cursor-pointer"
              >
                Review {empStats.total} Mandates →
              </button>
            </div>
            <div className="bg-white rounded-2xl border border-emerald-200 p-5 shadow-sm">
              <div className="text-[12px] font-medium text-slate-500">Approved &amp; Verified</div>
              <div className="mt-1.5 font-display text-3xl font-bold text-emerald-700 tabular-nums">
                {candStats.approved + empStats.approved}
              </div>
              <div className="mt-2 text-[12px] text-slate-500 tabular-nums">
                {resumeBankCount} CVs in Resume Bank
              </div>
            </div>
          </div>

          {/* Quick Actions Bar */}
          <div className="bg-white rounded-2xl border border-[#DCE4EE] p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-[17px] font-bold text-[#0F2A56]">
                External Admin Quick Controls
              </h2>
              <p className="text-[13px] text-slate-500">
                {cloudConnected
                  ? 'Connected live to Cloud Firestore — portal submissions sync automatically here.'
                  : 'Working with local portal data. Sign in with verified Google account for live cross-device sync.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {onOpenJobsManager && (
                <button
                  type="button"
                  onClick={onOpenJobsManager}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1D6FD8] text-white text-[13px] font-semibold hover:bg-[#1558B0] cursor-pointer"
                >
                  <Briefcase className="h-4 w-4" aria-hidden="true" />
                  <span>Post / Manage Jobs</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onSwitchMode('candidates')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-[13px] font-semibold hover:bg-emerald-700 cursor-pointer"
              >
                <UserCheck className="h-4 w-4" aria-hidden="true" />
                <span>Check Candidate Resumes</span>
              </button>
              <button
                type="button"
                onClick={() => onSwitchMode('forms')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 text-white text-[13px] font-semibold hover:bg-purple-700 cursor-pointer"
              >
                <FilePlus2 className="h-4 w-4" aria-hidden="true" />
                <span>Open Both Forms</span>
              </button>
            </div>
          </div>

          {/* Latest Pending Snapshots */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-[#DCE4EE] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-[16px] font-bold text-[#0F2A56]">
                  Latest Candidate Applications
                </h3>
                <button
                  type="button"
                  onClick={() => onSwitchMode('candidates')}
                  className="text-[12px] font-semibold text-[#1D6FD8] hover:underline cursor-pointer"
                >
                  View All ({candidateSubmissions.length})
                </button>
              </div>
              {candidateSubmissions.slice(0, 4).map((c) => (
                <div
                  key={c.id}
                  className="rounded-xl border border-slate-200 p-3.5 flex items-center justify-between gap-3 hover:bg-slate-50"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[14px] text-slate-900 truncate">
                        {c.fullName}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-semibold ${getStatusBadgeClasses(
                          c.reviewStatus
                        )}`}
                      >
                        {c.reviewStatus}
                      </span>
                    </div>
                    <div className="text-[12px] text-slate-500 truncate mt-0.5">
                      {c.jobTitle} · {c.resumeFileName}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => openCandidateReview(c)}
                    className="px-3 py-1.5 rounded-lg bg-[#EFF6FF] text-[#1D6FD8] text-[12px] font-semibold shrink-0 cursor-pointer"
                  >
                    Check
                  </button>
                </div>
              ))}
              {candidateSubmissions.length === 0 && (
                <div className="text-center py-6 text-[13px] text-slate-500">
                  No candidate submissions yet.
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl border border-[#DCE4EE] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-[16px] font-bold text-[#0F2A56]">
                  Latest Employer Requirements
                </h3>
                <button
                  type="button"
                  onClick={() => onSwitchMode('employers')}
                  className="text-[12px] font-semibold text-[#1D6FD8] hover:underline cursor-pointer"
                >
                  View All ({employerRequirements.length})
                </button>
              </div>
              {employerRequirements.slice(0, 4).map((e) => (
                <div
                  key={e.id}
                  className="rounded-xl border border-slate-200 p-3.5 flex items-center justify-between gap-3 hover:bg-slate-50"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[14px] text-slate-900 truncate">
                        {e.jobTitle}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-semibold ${getStatusBadgeClasses(
                          e.reviewStatus
                        )}`}
                      >
                        {e.reviewStatus}
                      </span>
                    </div>
                    <div className="text-[12px] text-slate-500 truncate mt-0.5">
                      {e.companyName} · {e.location} · {e.vacancies} Vacancies
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => openEmployerReview(e)}
                    className="px-3 py-1.5 rounded-lg bg-purple-50 text-purple-700 text-[12px] font-semibold shrink-0 cursor-pointer"
                  >
                    Check
                  </button>
                </div>
              ))}
              {employerRequirements.length === 0 && (
                <div className="text-center py-6 text-[13px] text-slate-500">
                  No employer requirement forms yet.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* CANDIDATE APPLICATIONS & RESUMES QUEUE */}
      {mode === 'candidates' && (
        <div className="bg-white rounded-2xl border border-[#DCE4EE] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-[#0F2A56]">
                Candidate Applications &amp; Resumes ({filteredCandidates.length})
              </h2>
              <p className="text-[13px] text-slate-500">
                Inspect candidate application forms &amp; resumes, approve verified profiles, or add mistake/correction comments.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setFormTab('candidate');
                onSwitchMode('forms');
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1D6FD8] text-white text-[13px] font-semibold cursor-pointer"
            >
              <FilePlus2 className="h-4 w-4" aria-hidden="true" />
              <span>Add Candidate Form</span>
            </button>
          </div>

          <div className="flex flex-col lg:flex-row gap-3 lg:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                value={candSearch}
                onChange={(e) => setCandSearch(e.target.value)}
                placeholder="Search name, mobile, email, role, city, resume..."
                className="w-full h-10 pl-9 pr-3 rounded-xl border border-[#DCE4EE] text-[13px]"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {REVIEW_STATUS_OPTIONS.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setCandStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold border cursor-pointer transition-colors ${
                    candStatusFilter === st
                      ? 'bg-[#0F2A56] text-white border-[#0F2A56]'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {st}
                  {st === 'Pending' && ` (${candStats.pending})`}
                  {st === 'Needs Correction' && ` (${candStats.correction})`}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {filteredCandidates.map((c) => (
              <div
                key={c.id}
                className="rounded-xl border border-[#DCE4EE] p-4 space-y-3 hover:border-blue-300 transition-colors"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-[15px] text-[#0F2A56]">{c.fullName}</span>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-semibold ${getStatusBadgeClasses(
                          c.reviewStatus
                        )}`}
                      >
                        {getStatusIcon(c.reviewStatus)}
                        {c.reviewStatus}
                      </span>
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                        {c.domain}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-slate-600">
                      <span className="inline-flex items-center gap-1">
                        <Briefcase className="h-3.5 w-3.5 text-slate-400" /> {c.jobTitle}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" /> {c.city}
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Phone className="h-3.5 w-3.5 text-slate-400" /> {c.mobile}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Mail className="h-3.5 w-3.5 text-slate-400" /> {c.email}
                      </span>
                    </div>
                    <div className="text-[12px] text-slate-500">
                      {c.qualification} · {c.experience} · Resume:{' '}
                      <span className="font-semibold text-slate-800">{c.resumeFileName}</span>
                      {c.createdAtLabel ? ` · Submitted: ${c.createdAtLabel}` : ''}
                    </div>
                    {c.adminComment && (
                      <div className="mt-1.5 rounded-lg bg-amber-50 border border-amber-200 px-3 py-1.5 text-[12px] text-amber-900 inline-flex items-start gap-1.5">
                        <MessageSquare className="h-3.5 w-3.5 text-amber-600 shrink-0 mt-0.5" />
                        <span>
                          <strong>Admin Note:</strong> {c.adminComment}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => openCandidateReview(c)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1D6FD8] text-white text-[12px] font-semibold hover:bg-[#1558B0] cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" /> Check / Comment
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onReviewCandidate(c.id, 'Approved', c.adminComment || 'Verified and approved.');
                        flashNotice(`Approved ${c.fullName}.`);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-[12px] font-semibold hover:bg-emerald-100 cursor-pointer"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadCandidateSummary(c)}
                      className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
                      title="Download Form & Resume Summary"
                    >
                      <Download className="h-4 w-4" />
                    </button>
                    {confirmDeleteCandId === c.id ? (
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteCandidate(c.id);
                            setConfirmDeleteCandId(null);
                            flashNotice('Candidate submission deleted.');
                          }}
                          className="px-2.5 py-1 rounded-lg bg-red-600 text-white text-[11px] font-semibold cursor-pointer"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteCandId(null)}
                          className="px-2 py-1 rounded-lg border border-slate-200 text-[11px] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteCandId(c.id)}
                        className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 cursor-pointer"
                        title="Delete Submission"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
            {filteredCandidates.length === 0 && (
              <div className="text-center py-10 text-[14px] text-slate-500">
                No matching candidate submissions found.
              </div>
            )}
          </div>
        </div>
      )}

      {/* EMPLOYER REQUIREMENTS QUEUE */}
      {mode === 'employers' && (
        <div className="bg-white rounded-2xl border border-[#DCE4EE] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-[#0F2A56]">
                Employer Requirements Queue ({filteredEmployers.length})
              </h2>
              <p className="text-[13px] text-slate-500">
                Verify employer hiring mandates, add mistake/feedback comments, approve, or publish directly to Live Jobs.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setFormTab('employer');
                onSwitchMode('forms');
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 text-white text-[13px] font-semibold cursor-pointer"
            >
              <FilePlus2 className="h-4 w-4" aria-hidden="true" />
              <span>Add Employer Requirement</span>
            </button>
          </div>

          <div className="flex flex-col lg:flex-row gap-3 lg:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                value={empSearch}
                onChange={(e) => setEmpSearch(e.target.value)}
                placeholder="Search company, HR contact, job title, city, domain..."
                className="w-full h-10 pl-9 pr-3 rounded-xl border border-[#DCE4EE] text-[13px]"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {REVIEW_STATUS_OPTIONS.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setEmpStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold border cursor-pointer transition-colors ${
                    empStatusFilter === st
                      ? 'bg-[#0F2A56] text-white border-[#0F2A56]'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {st}
                  {st === 'Pending' && ` (${empStats.pending})`}
                  {st === 'Needs Correction' && ` (${empStats.correction})`}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {filteredEmployers.map((req) => (
              <div
                key={req.id}
                className="rounded-xl border border-[#DCE4EE] p-4 space-y-3 hover:border-purple-300 transition-colors"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-[15px] text-[#0F2A56]">{req.jobTitle}</span>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-semibold ${getStatusBadgeClasses(
                          req.reviewStatus
                        )}`}
                      >
                        {getStatusIcon(req.reviewStatus)}
                        {req.reviewStatus}
                      </span>
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-purple-50 text-purple-700">
                        {req.domain}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-slate-600">
                      <span className="inline-flex items-center gap-1 font-medium text-slate-800">
                        <Building2 className="h-3.5 w-3.5 text-slate-400" /> {req.companyName}
                      </span>
                      <span>HR: {req.contactPerson}</span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" /> {req.location}
                      </span>
                      <span className="tabular-nums">{req.salary}</span>
                      <span className="tabular-nums">{req.vacancies} Vacancies</span>
                    </div>
                    <div className="text-[12px] text-slate-500">
                      {req.email} · {req.mobile} · {req.experience} · {req.qualification}
                    </div>
                    {req.adminComment && (
                      <div className="mt-1.5 rounded-lg bg-amber-50 border border-amber-200 px-3 py-1.5 text-[12px] text-amber-900 inline-flex items-start gap-1.5">
                        <MessageSquare className="h-3.5 w-3.5 text-amber-600 shrink-0 mt-0.5" />
                        <span>
                          <strong>Admin Note:</strong> {req.adminComment}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEmployerReview(req)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-purple-600 text-white text-[12px] font-semibold hover:bg-purple-700 cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" /> Check / Comment
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onReviewEmployer(req.id, 'Approved', req.adminComment || 'Approved & published.', true);
                        flashNotice(`Approved & published "${req.jobTitle}" to Live Jobs!`);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-[12px] font-semibold hover:bg-emerald-100 cursor-pointer"
                    >
                      Approve &amp; Publish
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadEmployerSlip(req)}
                      className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
                      title="Download Requirement Slip"
                    >
                      <Download className="h-4 w-4" />
                    </button>
                    {confirmDeleteEmpId === req.id ? (
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteEmployer(req.id);
                            setConfirmDeleteEmpId(null);
                            flashNotice('Employer requirement deleted.');
                          }}
                          className="px-2.5 py-1 rounded-lg bg-red-600 text-white text-[11px] font-semibold cursor-pointer"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteEmpId(null)}
                          className="px-2 py-1 rounded-lg border border-slate-200 text-[11px] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteEmpId(req.id)}
                        className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 cursor-pointer"
                        title="Delete Requirement"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
            {filteredEmployers.length === 0 && (
              <div className="text-center py-10 text-[14px] text-slate-500">
                No matching employer requirements found.
              </div>
            )}
          </div>
        </div>
      )}

      {/* BOTH FORMS EMBEDDED IN ADMIN DASHBOARD */}
      {mode === 'forms' && (
        <div className="bg-white rounded-2xl border border-[#DCE4EE] p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <h2 className="font-display text-xl font-bold text-[#0F2A56]">
                Both Forms — Candidate &amp; Employer Entry
              </h2>
              <p className="text-[13px] text-slate-500">
                Fill Candidate Application Form or Employer Requirement Form directly from Admin Dashboard. Entries go live in the review queues &amp; Cloud Firestore.
              </p>
            </div>
            <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200">
              <button
                type="button"
                onClick={() => setFormTab('candidate')}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-[13px] font-semibold cursor-pointer transition-colors ${
                  formTab === 'candidate'
                    ? 'bg-white text-[#1D6FD8] shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <FileText className="h-4 w-4" />
                <span>Candidate Form</span>
              </button>
              <button
                type="button"
                onClick={() => setFormTab('employer')}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-[13px] font-semibold cursor-pointer transition-colors ${
                  formTab === 'employer'
                    ? 'bg-white text-purple-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Building2 className="h-4 w-4" />
                <span>Employer Form</span>
              </button>
            </div>
          </div>

          {formTab === 'candidate' && (
            <form onSubmit={handleCandidateFormSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[12px] font-semibold text-slate-700 mb-1">Full Name *</label>
                  <input required value={cfName} onChange={(e) => setCfName(e.target.value)} placeholder="e.g. Rohit Sharma" className={inputCls} />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-slate-700 mb-1">Email *</label>
                  <input required type="email" value={cfEmail} onChange={(e) => setCfEmail(e.target.value)} placeholder="candidate@example.com" className={inputCls} />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-slate-700 mb-1">Mobile *</label>
                  <input required value={cfMobile} onChange={(e) => setCfMobile(e.target.value)} placeholder="98XXXXXXXX" className={inputCls} />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-slate-700 mb-1">City (India)</label>
                  <select value={cfCity} onChange={(e) => setCfCity(e.target.value)} className={inputCls}>
                    {INDIA_CITIES.map((city) => (
                      <option key={city} value={city}>{city}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-slate-700 mb-1">Qualification</label>
                  <input value={cfQualification} onChange={(e) => setCfQualification(e.target.value)} placeholder="B.Pharm / M.Pharm" className={inputCls} />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-slate-700 mb-1">Department / Domain</label>
                  <select value={cfDomain} onChange={(e) => setCfDomain(e.target.value as DomainName)} className={inputCls}>
                    {PHARMA_DOMAINS.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-slate-700 mb-1">Experience</label>
                  <input value={cfExperience} onChange={(e) => setCfExperience(e.target.value)} placeholder="e.g. 2 - 4 Years" className={inputCls} />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-slate-700 mb-1">Current CTC</label>
                  <input value={cfCurrentCtc} onChange={(e) => setCfCurrentCtc(e.target.value)} placeholder="e.g. ₹4.5 LPA" className={inputCls} />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-slate-700 mb-1">Notice Period</label>
                  <input value={cfNoticePeriod} onChange={(e) => setCfNoticePeriod(e.target.value)} placeholder="Immediate / 30 Days" className={inputCls} />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-slate-700 mb-1">Applying For Role</label>
                  <input value={cfJobTitle} onChange={(e) => setCfJobTitle(e.target.value)} placeholder="e.g. QA Executive — IPQA" className={inputCls} />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-slate-700 mb-1">Job Code (Optional)</label>
                  <input value={cfJobCode} onChange={(e) => setCfJobCode(e.target.value)} placeholder="e.g. VCS-QA-101" className={inputCls} />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-slate-700 mb-1">Resume File (PDF / DOC)</label>
                  <label className="flex items-center gap-2 h-10 px-3 rounded-xl border border-dashed border-blue-300 bg-blue-50/50 text-[12px] text-[#1D6FD8] font-medium cursor-pointer hover:bg-blue-50">
                    <Upload className="h-4 w-4 shrink-0" />
                    <span className="truncate">{cfResumeName || 'Choose Resume PDF/DOC...'}</span>
                    <input type="file" accept=".pdf,.doc,.docx" onChange={handleResumeFileChange} className="sr-only" />
                  </label>
                </div>
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-slate-700 mb-1">Candidate Summary / Cover Note</label>
                <textarea rows={3} value={cfCoverNote} onChange={(e) => setCfCoverNote(e.target.value)} placeholder="Key skills, plant exposure, preferred shift or comments..." className="w-full p-3 rounded-xl border border-[#DCE4EE] text-[13px]" />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#1D6FD8] text-white text-[13px] font-semibold hover:bg-[#1558B0] cursor-pointer"
              >
                <Send className="h-4 w-4" />
                <span>Save Candidate Application Form</span>
              </button>
            </form>
          )}

          {formTab === 'employer' && (
            <form onSubmit={handleEmployerFormSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[12px] font-semibold text-slate-700 mb-1">Company Name *</label>
                  <input required value={efCompanyName} onChange={(e) => setEfCompanyName(e.target.value)} placeholder="e.g. Leading Formulation Plant" className={inputCls} />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-slate-700 mb-1">Company Type</label>
                  <select value={efCompanyType} onChange={(e) => setEfCompanyType(e.target.value as CompanyType)} className={inputCls}>
                    <option value="Leading Indian Pharma Company">Leading Indian Pharma Company</option>
                    <option value="Leading MNC Pharma Company">Leading MNC Pharma Company</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-slate-700 mb-1">HR Contact Person *</label>
                  <input required value={efContactPerson} onChange={(e) => setEfContactPerson(e.target.value)} placeholder="e.g. Neha Gupta" className={inputCls} />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-slate-700 mb-1">HR Email *</label>
                  <input required type="email" value={efEmail} onChange={(e) => setEfEmail(e.target.value)} placeholder="hr@company.com" className={inputCls} />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-slate-700 mb-1">HR Mobile *</label>
                  <input required value={efMobile} onChange={(e) => setEfMobile(e.target.value)} placeholder="98XXXXXXXX" className={inputCls} />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-slate-700 mb-1">Job Title *</label>
                  <input required value={efJobTitle} onChange={(e) => setEfJobTitle(e.target.value)} placeholder="e.g. QC Officer — HPLC" className={inputCls} />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-slate-700 mb-1">Department / Domain</label>
                  <select value={efDomain} onChange={(e) => setEfDomain(e.target.value as DomainName)} className={inputCls}>
                    {PHARMA_DOMAINS.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-slate-700 mb-1">Location (India)</label>
                  <select value={efLocation} onChange={(e) => setEfLocation(e.target.value)} className={inputCls}>
                    {INDIA_CITIES.map((city) => (
                      <option key={city} value={city}>{city}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-slate-700 mb-1">Experience</label>
                  <input value={efExperience} onChange={(e) => setEfExperience(e.target.value)} placeholder="e.g. 2 - 5 Years" className={inputCls} />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-slate-700 mb-1">Salary Range</label>
                  <input value={efSalary} onChange={(e) => setEfSalary(e.target.value)} placeholder="₹4.5 - ₹8.5 LPA" className={inputCls} />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-slate-700 mb-1">Vacancies</label>
                  <input value={efVacancies} onChange={(e) => setEfVacancies(e.target.value)} placeholder="e.g. 3" className={inputCls} />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-slate-700 mb-1">Qualification</label>
                  <input value={efQualification} onChange={(e) => setEfQualification(e.target.value)} placeholder="B.Pharm / M.Pharm" className={inputCls} />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-semibold text-slate-700 mb-1">Job Type</label>
                  <select value={efJobType} onChange={(e) => setEfJobType(e.target.value)} className={inputCls}>
                    <option value="Full-Time · On-Site">Full-Time · On-Site</option>
                    <option value="Full-Time · Hybrid">Full-Time · Hybrid</option>
                    <option value="Full-Time · Field Corporate">Full-Time · Field Corporate</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-slate-700 mb-1">Job Description / Mandate Details</label>
                <textarea rows={3} value={efDescription} onChange={(e) => setEfDescription(e.target.value)} placeholder="Responsibilities, plant approvals (USFDA/WHO-GMP), interview mode..." className="w-full p-3 rounded-xl border border-[#DCE4EE] text-[13px]" />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-purple-600 text-white text-[13px] font-semibold hover:bg-purple-700 cursor-pointer"
              >
                <Send className="h-4 w-4" />
                <span>Save Employer Requirement Form</span>
              </button>
            </form>
          )}
        </div>
      )}

      {/* CANDIDATE REVIEW MODAL */}
      {reviewingCand && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/45 flex items-center justify-center p-4"
          onClick={() => setReviewingCand(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-white rounded-2xl border border-[#DCE4EE] shadow-2xl p-6 space-y-5 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-xl font-bold text-[#0F2A56]">
                    {reviewingCand.fullName}
                  </h3>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md border text-[11px] font-semibold ${getStatusBadgeClasses(
                      reviewingCand.reviewStatus
                    )}`}
                  >
                    {getStatusIcon(reviewingCand.reviewStatus)}
                    {reviewingCand.reviewStatus}
                  </span>
                </div>
                <p className="text-[13px] text-slate-500 mt-0.5">
                  Applied for: <strong>{reviewingCand.jobTitle}</strong> ({reviewingCand.jobCode || 'DIRECT'})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReviewingCand(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px] bg-slate-50 rounded-xl p-4 border border-slate-200">
              <div><span className="text-slate-500">Email:</span> <strong>{reviewingCand.email}</strong></div>
              <div><span className="text-slate-500">Mobile:</span> <strong className="tabular-nums">{reviewingCand.mobile}</strong></div>
              <div><span className="text-slate-500">City:</span> <strong>{reviewingCand.city}</strong></div>
              <div><span className="text-slate-500">Department:</span> <strong>{reviewingCand.domain}</strong></div>
              <div><span className="text-slate-500">Qualification:</span> <strong>{reviewingCand.qualification}</strong></div>
              <div><span className="text-slate-500">Experience:</span> <strong>{reviewingCand.experience}</strong></div>
              <div><span className="text-slate-500">Current CTC:</span> <strong>{reviewingCand.currentCtc || '—'}</strong></div>
              <div><span className="text-slate-500">Notice Period:</span> <strong>{reviewingCand.noticePeriod || '—'}</strong></div>
              <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200">
                <div className="inline-flex items-center gap-2 text-[#1D6FD8] font-semibold">
                  <FileText className="h-4 w-4" />
                  <span>Resume: {reviewingCand.resumeFileName}</span>
                </div>
                <button
                  type="button"
                  onClick={() => downloadCandidateSummary(reviewingCand)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-blue-200 text-[#1D6FD8] text-[12px] font-semibold hover:bg-blue-50 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" /> Download Summary
                </button>
              </div>
              {reviewingCand.coverNote && (
                <div className="sm:col-span-2 pt-2 border-t border-slate-200 text-slate-700">
                  <span className="text-slate-500 block text-[12px] mb-0.5">Candidate Note:</span>
                  {reviewingCand.coverNote}
                </div>
              )}
            </div>

            <div className="space-y-3">
              <label className="block text-[13px] font-bold text-[#0F2A56]">
                Admin Comment / Mistake Feedback
              </label>
              <textarea
                rows={3}
                value={candCommentDraft}
                onChange={(e) => setCandCommentDraft(e.target.value)}
                placeholder="Write any mistake found in application/resume, verification note, or next step..."
                className="w-full p-3 rounded-xl border border-[#DCE4EE] text-[13px] focus:outline-none focus:ring-2 focus:ring-[#1D6FD8]/30"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleSaveCandidateReview('Approved')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-[13px] font-semibold hover:bg-emerald-700 cursor-pointer"
                >
                  <CheckCircle2 className="h-4 w-4" /> Approve
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveCandidateReview('Needs Correction')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 text-white text-[13px] font-semibold hover:bg-amber-600 cursor-pointer"
                >
                  <AlertTriangle className="h-4 w-4" /> Mark Mistake / Needs Correction
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveCandidateReview('Rejected')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 text-white text-[13px] font-semibold hover:bg-red-700 cursor-pointer"
                >
                  <XCircle className="h-4 w-4" /> Reject
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveCandidateReview(candStatusDraft)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F2A56] text-white text-[13px] font-semibold hover:bg-slate-800 cursor-pointer ml-auto"
                >
                  Save Comment
                </button>
              </div>
              {reviewingCand.reviewedAtLabel && (
                <p className="text-[11px] text-slate-500">
                  Last reviewed by {reviewingCand.reviewedBy || reviewerEmail} · {reviewingCand.reviewedAtLabel}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* EMPLOYER REQUIREMENT REVIEW MODAL */}
      {reviewingEmp && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/45 flex items-center justify-center p-4"
          onClick={() => setReviewingEmp(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-white rounded-2xl border border-[#DCE4EE] shadow-2xl p-6 space-y-5 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-xl font-bold text-[#0F2A56]">
                    {reviewingEmp.jobTitle}
                  </h3>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md border text-[11px] font-semibold ${getStatusBadgeClasses(
                      reviewingEmp.reviewStatus
                    )}`}
                  >
                    {getStatusIcon(reviewingEmp.reviewStatus)}
                    {reviewingEmp.reviewStatus}
                  </span>
                </div>
                <p className="text-[13px] text-slate-500 mt-0.5">
                  {reviewingEmp.companyName} · {reviewingEmp.companyType}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReviewingEmp(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px] bg-slate-50 rounded-xl p-4 border border-slate-200">
              <div><span className="text-slate-500">HR Contact:</span> <strong>{reviewingEmp.contactPerson}</strong></div>
              <div><span className="text-slate-500">Email:</span> <strong>{reviewingEmp.email}</strong></div>
              <div><span className="text-slate-500">Mobile:</span> <strong className="tabular-nums">{reviewingEmp.mobile}</strong></div>
              <div><span className="text-slate-500">Location:</span> <strong>{reviewingEmp.location}</strong></div>
              <div><span className="text-slate-500">Department:</span> <strong>{reviewingEmp.domain}</strong></div>
              <div><span className="text-slate-500">Experience:</span> <strong>{reviewingEmp.experience}</strong></div>
              <div><span className="text-slate-500">Salary:</span> <strong className="text-emerald-700">{reviewingEmp.salary}</strong></div>
              <div><span className="text-slate-500">Vacancies:</span> <strong className="tabular-nums">{reviewingEmp.vacancies}</strong></div>
              <div><span className="text-slate-500">Qualification:</span> <strong>{reviewingEmp.qualification}</strong></div>
              <div><span className="text-slate-500">Job Type:</span> <strong>{reviewingEmp.jobType}</strong></div>
              <div className="sm:col-span-2 pt-2 border-t border-slate-200 text-slate-700">
                <span className="text-slate-500 block text-[12px] mb-0.5">Job Description / Mandate:</span>
                {reviewingEmp.jobDescription}
              </div>
              <div className="sm:col-span-2 pt-2 border-t border-slate-200 flex justify-end">
                <button
                  type="button"
                  onClick={() => downloadEmployerSlip(reviewingEmp)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-purple-200 text-purple-700 text-[12px] font-semibold hover:bg-purple-50 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" /> Download Requirement Slip
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <label className="block text-[13px] font-bold text-[#0F2A56]">
                Admin Comment / Mistake Feedback
              </label>
              <textarea
                rows={3}
                value={empCommentDraft}
                onChange={(e) => setEmpCommentDraft(e.target.value)}
                placeholder="Note salary/location mistake, clarification needed from HR, or approval remark..."
                className="w-full p-3 rounded-xl border border-[#DCE4EE] text-[13px] focus:outline-none focus:ring-2 focus:ring-purple-500/30"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleSaveEmployerReview('Approved', true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-[13px] font-semibold hover:bg-emerald-700 cursor-pointer"
                >
                  <CheckCircle2 className="h-4 w-4" /> Approve &amp; Publish Job
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveEmployerReview('Approved', false)}
                  className="px-4 py-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-[13px] font-semibold hover:bg-emerald-100 cursor-pointer"
                >
                  Approve Only
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveEmployerReview('Needs Correction', false)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 text-white text-[13px] font-semibold hover:bg-amber-600 cursor-pointer"
                >
                  <AlertTriangle className="h-4 w-4" /> Mark Mistake
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveEmployerReview('Rejected', false)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 text-white text-[13px] font-semibold hover:bg-red-700 cursor-pointer"
                >
                  <XCircle className="h-4 w-4" /> Reject
                </button>
              </div>
              {reviewingEmp.reviewedAtLabel && (
                <p className="text-[11px] text-slate-500">
                  Last reviewed by {reviewingEmp.reviewedBy || reviewerEmail} · {reviewingEmp.reviewedAtLabel}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
