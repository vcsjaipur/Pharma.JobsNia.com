import { useMemo, useState, type FormEvent } from 'react';
import {
  BadgeCheck,
  Ban,
  CheckCircle2,
  Download,
  Edit3,
  Eye,
  MapPin,
  PauseCircle,
  PlayCircle,
  Plus,
  Search,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import {
  BRAND,
  PHARMA_DOMAINS,
  type CompanyType,
  type DesignationLevel,
  type DomainName,
  type ExperienceBucket,
  type JobType,
  type PharmaJob,
  type SalaryBucket,
} from '../data/jobs';
import { triggerTextDownload } from '../types/portal';

export type ManagedJobStatus = 'Active' | 'Paused' | 'Closed' | 'Pending' | 'Cancelled';

export interface AdminJobRecord extends PharmaJob {
  status: ManagedJobStatus;
  verified: boolean;
  vacancies?: string;
  adminNote?: string;
}

interface AdminJobManagerProps {
  jobs: AdminJobRecord[];
  cloudConnected: boolean;
  onSaveJob: (job: AdminJobRecord) => void;
  onDeleteJob: (jobId: string) => void;
  onUpdateJobStatus: (
    jobId: string,
    status: ManagedJobStatus,
    verified?: boolean,
    adminNote?: string
  ) => void;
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

const EXP_BUCKETS: ExperienceBucket[] = [
  '0-1 Years',
  '1-3 Years',
  '3-6 Years',
  '6-10 Years',
  '10-15 Years',
  '15+ Years',
];

const SALARY_BUCKETS: SalaryBucket[] = [
  'Up to ₹5 LPA',
  '₹5 - ₹12 LPA',
  '₹12 - ₹25 LPA',
  '₹25 - ₹50 LPA',
  '₹50+ LPA',
];

const DESIGNATION_LEVELS: DesignationLevel[] = [
  'Fresher / Trainee',
  'Officer / Executive',
  'Manager / Senior Manager',
  'Head / DGM / GM',
  'VP / Director / CEO',
];

const EDU_GROUPS: PharmaJob['educationGroup'][] = [
  'B.Pharm',
  'M.Pharm',
  'B.Sc / M.Sc',
  'Ph.D',
  'MBBS / MD',
  'B.Tech / BE',
  'MBA Pharma',
  'D.Pharm',
];

const STATUS_TABS: Array<'All' | ManagedJobStatus> = [
  'All',
  'Active',
  'Pending',
  'Paused',
  'Cancelled',
  'Closed',
];

const EMPTY_JOB_DRAFT: Omit<AdminJobRecord, 'id'> = {
  code: '',
  title: '',
  domain: 'Quality Assurance',
  companyType: 'Leading Indian Pharma Company',
  location: 'Jaipur, Rajasthan',
  regionGroup: 'Jaipur',
  experience: '2 - 5 Years',
  experienceBucket: '1-3 Years',
  isFresher: false,
  salary: '₹4.5 - ₹8.5 LPA',
  salaryBucket: '₹5 - ₹12 LPA',
  jobType: 'Full-Time · On-Site',
  education: 'B.Pharm / M.Pharm',
  educationGroup: 'B.Pharm',
  designationLevel: 'Officer / Executive',
  skills: ['cGMP', 'QMS', 'Documentation'],
  postedLabel: 'Verified Today',
  summary: 'Verified corporate pharmaceutical opening curated by Vardhman Consultancy Services.',
  responsibilities: [
    'Ensure cGMP and regulatory compliance across assigned pharmaceutical operations.',
    'Maintain accurate documentation, audit readiness, and SOP adherence.',
  ],
  requirements: [
    'Relevant pharmaceutical qualification and hands-on corporate experience.',
    'Strong commitment to quality integrity and cross-functional teamwork.',
  ],
  vacancies: '1',
  adminNote: '',
  status: 'Active',
  verified: true,
};

function getJobStatusClasses(status: ManagedJobStatus): string {
  if (status === 'Active') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (status === 'Pending') return 'bg-blue-50 text-[#1D6FD8] border-blue-200';
  if (status === 'Paused') return 'bg-amber-50 text-amber-800 border-amber-200';
  if (status === 'Cancelled') return 'bg-red-50 text-red-700 border-red-200';
  return 'bg-slate-100 text-slate-600 border-slate-200';
}

export function AdminJobManager({
  jobs,
  cloudConnected,
  onSaveJob,
  onDeleteJob,
  onUpdateJobStatus,
}: AdminJobManagerProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | ManagedJobStatus>('All');
  const [domainFilter, setDomainFilter] = useState('All Domains');
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  // Add / Edit modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingJobId, setEditingJobId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Omit<AdminJobRecord, 'id'>>(EMPTY_JOB_DRAFT);
  const [skillsText, setSkillsText] = useState('cGMP, QMS, Documentation');
  const [respText, setRespText] = useState('');
  const [reqText, setReqText] = useState('');

  // Check / Preview modal
  const [checkingJob, setCheckingJob] = useState<AdminJobRecord | null>(null);

  // Cancel reason modal
  const [cancellingJob, setCancellingJob] = useState<AdminJobRecord | null>(null);
  const [cancelReason, setCancelReason] = useState('');

  // Delete confirm modal
  const [deletingJob, setDeletingJob] = useState<AdminJobRecord | null>(null);

  const [notice, setNotice] = useState<string | null>(null);

  const flash = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 3500);
  };

  const counts = useMemo(() => {
    return {
      total: jobs.length,
      active: jobs.filter((j) => j.status === 'Active').length,
      pending: jobs.filter((j) => j.status === 'Pending').length,
      paused: jobs.filter((j) => j.status === 'Paused').length,
      cancelled: jobs.filter((j) => j.status === 'Cancelled').length,
      closed: jobs.filter((j) => j.status === 'Closed').length,
    };
  }, [jobs]);

  const filteredJobs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return jobs.filter((j) => {
      if (statusFilter !== 'All' && j.status !== statusFilter) return false;
      if (domainFilter !== 'All Domains' && j.domain !== domainFilter) return false;
      if (verifiedOnly && !j.verified) return false;
      if (!q) return true;
      return (
        j.title.toLowerCase().includes(q) ||
        j.code.toLowerCase().includes(q) ||
        j.domain.toLowerCase().includes(q) ||
        j.location.toLowerCase().includes(q) ||
        j.skills.join(' ').toLowerCase().includes(q)
      );
    });
  }, [jobs, search, statusFilter, domainFilter, verifiedOnly]);

  const openNewModal = () => {
    setEditingJobId(null);
    const nextCode = `VCS-ADM-${Math.floor(100 + Math.random() * 900)}`;
    setDraft({ ...EMPTY_JOB_DRAFT, code: nextCode });
    setSkillsText(EMPTY_JOB_DRAFT.skills.join(', '));
    setRespText(EMPTY_JOB_DRAFT.responsibilities.join('\n'));
    setReqText(EMPTY_JOB_DRAFT.requirements.join('\n'));
    setModalOpen(true);
  };

  const openEditModal = (job: AdminJobRecord) => {
    setEditingJobId(job.id);
    const { id: _id, ...rest } = job;
    void _id;
    setDraft({
      ...EMPTY_JOB_DRAFT,
      ...rest,
      vacancies: job.vacancies || '1',
      adminNote: job.adminNote || '',
    });
    setSkillsText(job.skills.join(', '));
    setRespText(job.responsibilities.join('\n'));
    setReqText(job.requirements.join('\n'));
    setModalOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!draft.title.trim()) return;
    const skills = skillsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 20);
    const responsibilities = respText
      .split('\n')
      .map((r) => r.trim())
      .filter(Boolean)
      .slice(0, 15);
    const requirements = reqText
      .split('\n')
      .map((r) => r.trim())
      .filter(Boolean)
      .slice(0, 15);

    const record: AdminJobRecord = {
      ...draft,
      id: editingJobId ?? `adm_job_${Date.now()}`,
      code: draft.code.trim() || `VCS-ADM-${Math.floor(100 + Math.random() * 900)}`,
      title: draft.title.trim(),
      skills: skills.length > 0 ? skills : ['cGMP'],
      responsibilities:
        responsibilities.length > 0 ? responsibilities : EMPTY_JOB_DRAFT.responsibilities,
      requirements: requirements.length > 0 ? requirements : EMPTY_JOB_DRAFT.requirements,
      regionGroup: draft.location.toLowerCase().includes('jaipur') ? 'Jaipur' : 'Pan India',
      postedLabel: editingJobId ? draft.postedLabel || 'Updated Today' : 'Verified Today',
    };

    onSaveJob(record);
    setModalOpen(false);
    flash(editingJobId ? `Updated "${record.title}" successfully.` : `Posted new job "${record.title}"!`);
  };

  const handleExportCsv = () => {
    const header = ['Code', 'Title', 'Domain', 'Company Type', 'Location', 'Experience', 'Salary', 'Vacancies', 'Status', 'Verified'];
    const rows = filteredJobs.map((j) => [
      j.code,
      j.title,
      j.domain,
      j.companyType,
      j.location,
      j.experience,
      j.salary,
      j.vacancies || '1',
      j.status,
      j.verified ? 'Yes' : 'No',
    ]);
    const csv = [header, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    triggerTextDownload(`VCS_Pharma_Jobs_${new Date().toISOString().slice(0, 10)}.csv`, csv);
  };

  const inputCls =
    'w-full h-10 px-3 rounded-xl border border-[#DCE4EE] bg-white text-[13px] text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1D6FD8]/30 focus:border-[#1D6FD8]';

  return (
    <div className="space-y-5">
      {notice && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-[13px] font-medium text-emerald-800 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            {notice}
          </span>
          <button type="button" onClick={() => setNotice(null)} className="cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Job KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
        {[
          { label: 'Total Jobs', value: counts.total, color: 'text-[#0F2A56]', border: 'border-slate-200' },
          { label: 'Active / Live', value: counts.active, color: 'text-emerald-700', border: 'border-emerald-200' },
          { label: 'Pending', value: counts.pending, color: 'text-[#1D6FD8]', border: 'border-blue-200' },
          { label: 'Paused', value: counts.paused, color: 'text-amber-700', border: 'border-amber-200' },
          { label: 'Cancelled', value: counts.cancelled, color: 'text-red-600', border: 'border-red-200' },
          { label: 'Closed', value: counts.closed, color: 'text-slate-600', border: 'border-slate-200' },
        ].map((kpi) => (
          <div key={kpi.label} className={`bg-white rounded-xl border ${kpi.border} p-4 shadow-sm`}>
            <div className="text-[11px] font-semibold text-slate-500">{kpi.label}</div>
            <div className={`mt-1 font-display text-2xl font-bold tabular-nums ${kpi.color}`}>
              {kpi.value}
            </div>
          </div>
        ))}
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-2xl border border-[#DCE4EE] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-[#0F2A56]">
              Job Posting Management ({filteredJobs.length} of {jobs.length})
            </h2>
            <p className="text-[13px] text-slate-500">
              Post new jobs, check details, edit/modify fields, pause, cancel with reason, close, reopen, or delete.
              {cloudConnected ? ' Changes sync live to Firestore & portal.' : ' Changes update portal state live.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#DCE4EE] bg-white text-slate-700 text-[13px] font-semibold hover:bg-slate-50 cursor-pointer"
            >
              <Download className="h-4 w-4" /> Export CSV
            </button>
            <button
              type="button"
              onClick={openNewModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#1D6FD8] to-purple-600 text-white text-[13px] font-semibold hover:opacity-95 shadow-sm cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Post New Job
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-[1fr_220px_auto] gap-3 items-center">
            <div className="relative">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search job title, code, department, city, or skill..."
                className="w-full h-10 pl-9 pr-3 rounded-xl border border-[#DCE4EE] text-[13px]"
              />
            </div>
            <select
              value={domainFilter}
              onChange={(e) => setDomainFilter(e.target.value)}
              className="h-10 px-3 rounded-xl border border-[#DCE4EE] bg-white text-[13px]"
            >
              <option value="All Domains">All 10 Departments</option>
              {PHARMA_DOMAINS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
            <label className="inline-flex items-center gap-2 text-[13px] font-medium text-slate-700 cursor-pointer px-2">
              <input
                type="checkbox"
                checked={verifiedOnly}
                onChange={(e) => setVerifiedOnly(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-[#1D6FD8]"
              />
              <span>Verified Only</span>
            </label>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {STATUS_TABS.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold border cursor-pointer transition-colors ${
                  statusFilter === st
                    ? 'bg-[#0F2A56] text-white border-[#0F2A56]'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px] border-collapse min-w-[920px]">
            <thead>
              <tr className="border-b border-[#DCE4EE] text-slate-500 text-[12px]">
                <th className="py-2.5 pr-3 font-semibold">Job Title &amp; Code</th>
                <th className="py-2.5 px-3 font-semibold">Department</th>
                <th className="py-2.5 px-3 font-semibold">Location (India)</th>
                <th className="py-2.5 px-3 font-semibold">Salary / Exp.</th>
                <th className="py-2.5 px-3 font-semibold">Status</th>
                <th className="py-2.5 pl-3 font-semibold text-right">Actions (Check / Edit / Cancel / Delete)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredJobs.map((job) => (
                <tr key={job.id} className="hover:bg-slate-50/80">
                  <td className="py-3 pr-3">
                    <div className="font-bold text-[#0F2A56]">{job.title}</div>
                    <div className="text-[12px] text-slate-500 tabular-nums">
                      {job.code} · {job.companyType}
                      {job.vacancies ? ` · ${job.vacancies} Vacancies` : ''}
                    </div>
                    {job.adminNote && (
                      <div className="text-[11px] text-amber-700 mt-0.5 truncate max-w-xs">
                        Note: {job.adminNote}
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-3 text-slate-700">{job.domain}</td>
                  <td className="py-3 px-3 text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      {job.location}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <div className="font-semibold text-emerald-700 tabular-nums">{job.salary}</div>
                    <div className="text-[11px] text-slate-500">{job.experience}</div>
                  </td>
                  <td className="py-3 px-3">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-semibold ${getJobStatusClasses(
                        job.status
                      )}`}
                    >
                      {job.verified && <BadgeCheck className="h-3 w-3" />}
                      {job.status}
                    </span>
                  </td>
                  <td className="py-3 pl-3">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        title="Check / Preview Job"
                        onClick={() => setCheckingJob(job)}
                        className="p-1.5 rounded-lg text-slate-700 hover:bg-slate-200 cursor-pointer"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        title="Edit / Modify Job"
                        onClick={() => openEditModal(job)}
                        className="p-1.5 rounded-lg text-[#1D6FD8] hover:bg-blue-50 cursor-pointer"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      {job.status !== 'Active' && (
                        <button
                          type="button"
                          title="Activate & Publish"
                          onClick={() => {
                            onUpdateJobStatus(job.id, 'Active', true, job.adminNote || '');
                            flash(`Activated & published "${job.title}".`);
                          }}
                          className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 cursor-pointer"
                        >
                          <PlayCircle className="h-4 w-4" />
                        </button>
                      )}
                      {job.status === 'Active' && (
                        <button
                          type="button"
                          title="Pause Job"
                          onClick={() => {
                            onUpdateJobStatus(job.id, 'Paused', job.verified, job.adminNote || '');
                            flash(`Paused "${job.title}".`);
                          }}
                          className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-50 cursor-pointer"
                        >
                          <PauseCircle className="h-4 w-4" />
                        </button>
                      )}
                      {job.status !== 'Cancelled' && (
                        <button
                          type="button"
                          title="Cancel Job"
                          onClick={() => {
                            setCancellingJob(job);
                            setCancelReason(job.adminNote || '');
                          }}
                          className="p-1.5 rounded-lg text-orange-600 hover:bg-orange-50 cursor-pointer"
                        >
                          <Ban className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        title="Delete Job"
                        onClick={() => setDeletingJob(job)}
                        className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredJobs.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-slate-500">
                    No jobs match your filters. Click <strong>Post New Job</strong> to add one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADD / EDIT / MODIFY JOB MODAL */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/45 flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl bg-white rounded-2xl border border-[#DCE4EE] shadow-2xl p-6 space-y-5 max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="font-display text-xl font-bold text-[#0F2A56]">
                  {editingJobId ? 'Edit / Modify Job Posting' : 'Post a New Verified Pharma Job'}
                </h3>
                <p className="text-[12px] text-slate-500">
                  {BRAND.name} · India-only verified corporate openings
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-[13px]">
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Job Title *</label>
                <input
                  required
                  value={draft.title}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  placeholder="e.g. Executive — QA Validation & QMS"
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Job Code *</label>
                <input
                  required
                  value={draft.code}
                  onChange={(e) => setDraft({ ...draft, code: e.target.value })}
                  placeholder="VCS-QA-205"
                  className={inputCls}
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Department / Domain</label>
                <select
                  value={draft.domain}
                  onChange={(e) => setDraft({ ...draft, domain: e.target.value as DomainName })}
                  className={inputCls}
                >
                  {PHARMA_DOMAINS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Company Type</label>
                <select
                  value={draft.companyType}
                  onChange={(e) => setDraft({ ...draft, companyType: e.target.value as CompanyType })}
                  className={inputCls}
                >
                  <option value="Leading Indian Pharma Company">Leading Indian Pharma Company</option>
                  <option value="Leading MNC Pharma Company">Leading MNC Pharma Company</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">India Location</label>
                <select
                  value={INDIA_CITIES.includes(draft.location) ? draft.location : INDIA_CITIES[0]}
                  onChange={(e) => setDraft({ ...draft, location: e.target.value })}
                  className={inputCls}
                >
                  {INDIA_CITIES.map((city) => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Experience</label>
                <input
                  value={draft.experience}
                  onChange={(e) => setDraft({ ...draft, experience: e.target.value })}
                  placeholder="2 - 5 Years"
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Experience Bucket</label>
                <select
                  value={draft.experienceBucket}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      experienceBucket: e.target.value as ExperienceBucket,
                      isFresher: e.target.value === '0-1 Years',
                    })
                  }
                  className={inputCls}
                >
                  {EXP_BUCKETS.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Salary Range</label>
                <input
                  value={draft.salary}
                  onChange={(e) => setDraft({ ...draft, salary: e.target.value })}
                  placeholder="₹4.5 - ₹8.5 LPA"
                  className={inputCls}
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Salary Bucket</label>
                <select
                  value={draft.salaryBucket}
                  onChange={(e) => setDraft({ ...draft, salaryBucket: e.target.value as SalaryBucket })}
                  className={inputCls}
                >
                  {SALARY_BUCKETS.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Job Type</label>
                <select
                  value={draft.jobType}
                  onChange={(e) => setDraft({ ...draft, jobType: e.target.value as JobType })}
                  className={inputCls}
                >
                  <option value="Full-Time · On-Site">Full-Time · On-Site</option>
                  <option value="Full-Time · Hybrid">Full-Time · Hybrid</option>
                  <option value="Full-Time · Field Corporate">Full-Time · Field Corporate</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Designation Level</label>
                <select
                  value={draft.designationLevel}
                  onChange={(e) =>
                    setDraft({ ...draft, designationLevel: e.target.value as DesignationLevel })
                  }
                  className={inputCls}
                >
                  {DESIGNATION_LEVELS.map((l) => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Qualification</label>
                <input
                  value={draft.education}
                  onChange={(e) => setDraft({ ...draft, education: e.target.value })}
                  placeholder="B.Pharm / M.Pharm"
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Education Group</label>
                <select
                  value={draft.educationGroup}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      educationGroup: e.target.value as PharmaJob['educationGroup'],
                    })
                  }
                  className={inputCls}
                >
                  {EDU_GROUPS.map((g) => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Vacancies</label>
                <input
                  value={draft.vacancies || '1'}
                  onChange={(e) => setDraft({ ...draft, vacancies: e.target.value })}
                  placeholder="e.g. 3"
                  className={`${inputCls} tabular-nums`}
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Posting Status</label>
                <select
                  value={draft.status}
                  onChange={(e) => setDraft({ ...draft, status: e.target.value as ManagedJobStatus })}
                  className={inputCls}
                >
                  <option value="Active">Active (Live on Portal)</option>
                  <option value="Pending">Pending Verification</option>
                  <option value="Paused">Paused (Hidden temporarily)</option>
                  <option value="Cancelled">Cancelled</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>
              <div className="flex items-end gap-5 pb-2">
                <label className="inline-flex items-center gap-2 cursor-pointer font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={draft.verified}
                    onChange={(e) => setDraft({ ...draft, verified: e.target.checked })}
                    className="h-4 w-4 rounded text-[#1D6FD8]"
                  />
                  <span>Verified by VCS</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={draft.isFresher}
                    onChange={(e) => setDraft({ ...draft, isFresher: e.target.checked })}
                    className="h-4 w-4 rounded text-emerald-600"
                  />
                  <span>Fresher Friendly</span>
                </label>
              </div>

              <div className="sm:col-span-2 lg:col-span-3">
                <label className="block font-semibold text-slate-700 mb-1">Skills (comma separated)</label>
                <input
                  value={skillsText}
                  onChange={(e) => setSkillsText(e.target.value)}
                  placeholder="cGMP, HPLC, QMS, CAPA, Audit Readiness"
                  className={inputCls}
                />
              </div>
              <div className="sm:col-span-2 lg:col-span-3">
                <label className="block font-semibold text-slate-700 mb-1">Job Summary / Description</label>
                <textarea
                  rows={3}
                  value={draft.summary}
                  onChange={(e) => setDraft({ ...draft, summary: e.target.value })}
                  className="w-full p-3 rounded-xl border border-[#DCE4EE] text-[13px]"
                />
              </div>
              <div className="sm:col-span-2 lg:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Key Responsibilities (one per line)
                  </label>
                  <textarea
                    rows={3}
                    value={respText}
                    onChange={(e) => setRespText(e.target.value)}
                    className="w-full p-3 rounded-xl border border-[#DCE4EE] text-[13px]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Candidate Requirements (one per line)
                  </label>
                  <textarea
                    rows={3}
                    value={reqText}
                    onChange={(e) => setReqText(e.target.value)}
                    className="w-full p-3 rounded-xl border border-[#DCE4EE] text-[13px]"
                  />
                </div>
              </div>
              <div className="sm:col-span-2 lg:col-span-3">
                <label className="block font-semibold text-slate-700 mb-1">
                  Internal Admin Note / Cancel or Modification Comment
                </label>
                <input
                  value={draft.adminNote || ''}
                  onChange={(e) => setDraft({ ...draft, adminNote: e.target.value })}
                  placeholder="Optional remark, employer confirmation note, or reason for update/cancel..."
                  className={inputCls}
                />
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-[#DCE4EE] text-[13px] font-semibold text-slate-700 cursor-pointer"
              >
                Close
              </button>
              <button
                type="submit"
                className="px-6 py-2 rounded-xl bg-gradient-to-r from-[#1D6FD8] to-purple-600 text-white text-[13px] font-semibold hover:opacity-95 cursor-pointer"
              >
                {editingJobId ? 'Update Job Posting' : 'Publish / Save Job'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* CHECK / PREVIEW JOB MODAL */}
      {checkingJob && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/45 flex items-center justify-center p-4"
          onClick={() => setCheckingJob(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-white rounded-2xl border border-[#DCE4EE] shadow-2xl p-6 space-y-4 max-h-[88vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[12px] font-semibold text-[#1D6FD8] tabular-nums">
                    {checkingJob.code}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-semibold ${getJobStatusClasses(
                      checkingJob.status
                    )}`}
                  >
                    {checkingJob.verified && <BadgeCheck className="h-3 w-3" />}
                    {checkingJob.status}
                  </span>
                </div>
                <h3 className="font-display text-xl font-bold text-[#0F2A56] mt-1">
                  {checkingJob.title}
                </h3>
                <p className="text-[13px] text-slate-600">
                  {checkingJob.companyType} · {checkingJob.domain} · {checkingJob.location}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCheckingJob(null)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-[12px] bg-slate-50 rounded-xl p-4 border border-slate-200">
              <div><span className="text-slate-500 block">Salary</span><strong className="text-emerald-700">{checkingJob.salary}</strong></div>
              <div><span className="text-slate-500 block">Experience</span><strong>{checkingJob.experience}</strong></div>
              <div><span className="text-slate-500 block">Vacancies</span><strong className="tabular-nums">{checkingJob.vacancies || '1'}</strong></div>
              <div><span className="text-slate-500 block">Qualification</span><strong>{checkingJob.education}</strong></div>
              <div><span className="text-slate-500 block">Job Type</span><strong>{checkingJob.jobType}</strong></div>
              <div><span className="text-slate-500 block">Level</span><strong>{checkingJob.designationLevel}</strong></div>
            </div>

            <div className="space-y-3 text-[13px] text-slate-700">
              <div>
                <div className="font-bold text-[#0F2A56] mb-1">Summary</div>
                <p>{checkingJob.summary}</p>
              </div>
              <div>
                <div className="font-bold text-[#0F2A56] mb-1">Skills</div>
                <div className="flex flex-wrap gap-1.5">
                  {checkingJob.skills.map((s) => (
                    <span key={s} className="px-2.5 py-0.5 rounded-lg bg-blue-50 text-[#1D6FD8] text-[12px] font-medium">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <div className="font-bold text-[#0F2A56] mb-1">Responsibilities</div>
                <ul className="list-disc pl-5 space-y-1">
                  {checkingJob.responsibilities.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="font-bold text-[#0F2A56] mb-1">Requirements</div>
                <ul className="list-disc pl-5 space-y-1">
                  {checkingJob.requirements.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>
              {checkingJob.adminNote && (
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-amber-900">
                  <strong>Admin Note:</strong> {checkingJob.adminNote}
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => {
                  const job = checkingJob;
                  setCheckingJob(null);
                  openEditModal(job);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1D6FD8] text-white text-[13px] font-semibold cursor-pointer"
              >
                <Edit3 className="h-4 w-4" /> Edit / Modify
              </button>
              {checkingJob.status !== 'Active' && (
                <button
                  type="button"
                  onClick={() => {
                    onUpdateJobStatus(checkingJob.id, 'Active', true, checkingJob.adminNote || '');
                    setCheckingJob({ ...checkingJob, status: 'Active', verified: true });
                    flash('Job activated & published!');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-[13px] font-semibold cursor-pointer"
                >
                  <CheckCircle2 className="h-4 w-4" /> Publish Live
                </button>
              )}
              {checkingJob.status !== 'Cancelled' && (
                <button
                  type="button"
                  onClick={() => {
                    const job = checkingJob;
                    setCheckingJob(null);
                    setCancellingJob(job);
                    setCancelReason(job.adminNote || '');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-orange-600 text-white text-[13px] font-semibold cursor-pointer"
                >
                  <Ban className="h-4 w-4" /> Cancel Job
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  onUpdateJobStatus(checkingJob.id, 'Closed', checkingJob.verified, checkingJob.adminNote || '');
                  setCheckingJob({ ...checkingJob, status: 'Closed' });
                  flash('Job marked Closed.');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-[13px] font-semibold cursor-pointer"
              >
                <XCircle className="h-4 w-4" /> Mark Closed
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CANCEL JOB WITH REASON MODAL */}
      {cancellingJob && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/45 flex items-center justify-center p-4"
          onClick={() => setCancellingJob(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-2xl border border-[#DCE4EE] shadow-2xl p-6 space-y-4"
          >
            <h3 className="font-display text-lg font-bold text-[#0F2A56]">
              Cancel Job Posting
            </h3>
            <p className="text-[13px] text-slate-600">
              Cancel <strong>{cancellingJob.title}</strong> ({cancellingJob.code}) and hide it from public live listings?
            </p>
            <div>
              <label className="block text-[12px] font-semibold text-slate-700 mb-1">
                Cancellation Reason (Optional)
              </label>
              <textarea
                rows={3}
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="e.g. Position put on hold by employer, filled internally..."
                className="w-full p-3 rounded-xl border border-[#DCE4EE] text-[13px]"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCancellingJob(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-[13px] font-semibold cursor-pointer"
              >
                Keep Active
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdateJobStatus(
                    cancellingJob.id,
                    'Cancelled',
                    cancellingJob.verified,
                    cancelReason.trim() || 'Cancelled by Admin'
                  );
                  flash(`Cancelled "${cancellingJob.title}".`);
                  setCancellingJob(null);
                }}
                className="px-4 py-2 rounded-xl bg-orange-600 text-white text-[13px] font-semibold hover:bg-orange-700 cursor-pointer"
              >
                Confirm Cancel Job
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deletingJob && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/45 flex items-center justify-center p-4"
          onClick={() => setDeletingJob(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-2xl border border-[#DCE4EE] shadow-2xl p-6 space-y-4"
          >
            <h3 className="font-display text-lg font-bold text-red-700">
              Delete Job Permanently?
            </h3>
            <p className="text-[13px] text-slate-600">
              Are you sure you want to permanently delete <strong>{deletingJob.title}</strong> ({deletingJob.code})? You can use Pause or Cancel if you only want to hide it temporarily.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeletingJob(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-[13px] font-semibold cursor-pointer"
              >
                Keep Job
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteJob(deletingJob.id);
                  flash(`Deleted "${deletingJob.title}".`);
                  setDeletingJob(null);
                }}
                className="px-4 py-2 rounded-xl bg-red-600 text-white text-[13px] font-semibold hover:bg-red-700 cursor-pointer"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
