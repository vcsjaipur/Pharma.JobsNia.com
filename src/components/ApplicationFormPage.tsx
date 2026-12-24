import { useState, type ChangeEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  FileText,
  Mail,
  Phone,
  Plus,
  Save,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { BRAND, PHARMA_DOMAINS, PHARMA_JOBS, type DomainName, type PharmaJob } from '../data/jobs';
import {
  CERTIFICATION_OPTIONS,
  createDemoPreFilledFormData,
  EMPLOYMENT_TYPE_OPTIONS,
  formatFileSize,
  generateApplicationId,
  HEAR_ABOUT_OPTIONS,
  NOTICE_PERIOD_OPTIONS,
  PREFERRED_JOB_TYPES,
  PREFERRED_LOCATION_OPTIONS,
  PREFERRED_SHIFTS,
  QUALIFICATION_OPTIONS,
  SKILL_SUGGESTIONS,
  SPECIALIZATION_OPTIONS,
  WORK_ENV_OPTIONS,
  type AdditionalEducation,
  type ApplicationFormData,
  type CandidateAccount,
  type UploadedFileMeta,
} from '../types/candidate';

interface ApplicationFormPageProps {
  account: CandidateAccount;
  pendingJob: PharmaJob | null;
  onUpdateAccount: (updated: CandidateAccount) => void;
  onBrowseJobs: () => void;
  onOneClickApplyJob: (job: PharmaJob) => void;
  onBackHome: () => void;
}

const STEP_LABELS = [
  'Personal',
  'Education',
  'Professional',
  'Preferences',
  'Documents',
  'Declaration',
] as const;

const MAX_RESUME_BYTES = 5 * 1024 * 1024;

function readFileMeta(file: File, includePreview = false): Promise<UploadedFileMeta> {
  return new Promise((resolve) => {
    const base: UploadedFileMeta = {
      name: file.name,
      sizeBytes: file.size,
      type: file.type || 'application/octet-stream',
      uploadedAt: new Date().toISOString(),
    };
    if (includePreview && file.type.startsWith('image/') && file.size <= 1.5 * 1024 * 1024) {
      const reader = new FileReader();
      reader.onload = () => {
        resolve({ ...base, previewDataUrl: typeof reader.result === 'string' ? reader.result : undefined });
      };
      reader.onerror = () => resolve(base);
      reader.readAsDataURL(file);
    } else {
      resolve(base);
    }
  });
}

function YesNoField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: '' | 'Yes' | 'No';
  onChange: (val: 'Yes' | 'No') => void;
}) {
  return (
    <div>
      <span className="block text-[13px] font-medium text-slate-700 mb-1.5">{label}</span>
      <div className="inline-flex rounded-lg bg-[#F7F9FC] p-1 border border-[#E6ECF2]">
        {(['Yes', 'No'] as const).map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => onChange(option)}
            className={`px-4 py-1.5 rounded-md text-[13px] font-medium transition-colors cursor-pointer ${
              value === option
                ? 'bg-white text-[#1D6FD8] shadow-sm font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}

const inputCls =
  'w-full h-10 px-3.5 rounded-lg border border-[#E6ECF2] bg-white text-[14px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1D6FD8]/30 focus:border-[#1D6FD8] transition-colors';
const labelCls = 'block text-[13px] font-medium text-slate-700 mb-1.5';

export function ApplicationFormPage({
  account,
  pendingJob,
  onUpdateAccount,
  onBrowseJobs,
  onOneClickApplyJob,
  onBackHome,
}: ApplicationFormPageProps) {
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState<ApplicationFormData>(() => {
    const initial = account.formData;
    if (pendingJob && !initial.preference.applyingForTitle) {
      return {
        ...initial,
        preference: {
          ...initial.preference,
          applyingForTitle: pendingJob.title,
          applyingForDomain: pendingJob.domain,
        },
      };
    }
    return initial;
  });
  const [customSkill, setCustomSkill] = useState('');
  const [draftNotice, setDraftNotice] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [showSuccess, setShowSuccess] = useState(
    account.formStatus === 'submitted' || account.formStatus === 'verified'
  );

  const progressPct = Math.round(((step + 1) / STEP_LABELS.length) * 100);

  const flashDraft = (msg: string) => {
    setDraftNotice(msg);
    window.setTimeout(() => setDraftNotice(''), 3200);
  };

  const handleSaveDraft = () => {
    onUpdateAccount({
      ...account,
      formData,
      formStatus: account.formStatus === 'verified' ? 'verified' : 'draft',
    });
    flashDraft('Draft saved locally. You can resume anytime.');
  };

  const handleLoadDemo = () => {
    const demo = createDemoPreFilledFormData({
      fullName: account.fullName,
      mobile: account.mobile,
      email: account.email,
      jobTitle: pendingJob?.title,
      domain: pendingJob?.domain,
    });
    setFormData(demo);
    setErrorMessage('');
    onUpdateAccount({
      ...account,
      formData: demo,
      formStatus: account.formStatus === 'verified' ? 'verified' : 'draft',
    });
    flashDraft('Demo pre-filled application loaded across all 6 sections.');
  };

  const toggleMulti = (list: string[], value: string): string[] =>
    list.includes(value) ? list.filter((item) => item !== value) : [...list, value];

  const handleAddSkill = () => {
    const clean = customSkill.trim();
    if (!clean) return;
    if (!formData.professional.skills.includes(clean)) {
      setFormData((prev) => ({
        ...prev,
        professional: {
          ...prev.professional,
          skills: [...prev.professional.skills, clean],
        },
      }));
    }
    setCustomSkill('');
  };

  const handleAddEducationRow = () => {
    const newRow: AdditionalEducation = {
      id: `edu_${Date.now()}`,
      level: 'Diploma',
      boardOrUniversity: '',
      year: '',
      percentage: '',
    };
    setFormData((prev) => ({
      ...prev,
      education: {
        ...prev.education,
        additionalEducation: [...prev.education.additionalEducation, newRow],
      },
    }));
  };

  const handleSingleUpload = async (
    event: ChangeEvent<HTMLInputElement>,
    onDone: (meta: UploadedFileMeta) => void,
    options?: { maxBytes?: number; includePreview?: boolean; allowedExts?: string[] }
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setErrorMessage('');
    if (options?.allowedExts) {
      const lower = file.name.toLowerCase();
      if (!options.allowedExts.some((ext) => lower.endsWith(ext))) {
        setErrorMessage(`Invalid file type. Allowed: ${options.allowedExts.join(', ').toUpperCase()}.`);
        return;
      }
    }
    if (options?.maxBytes && file.size > options.maxBytes) {
      setErrorMessage(`File exceeds maximum allowed size (${formatFileSize(options.maxBytes)}).`);
      return;
    }
    const meta = await readFileMeta(file, options?.includePreview);
    onDone(meta);
    event.target.value = '';
  };

  const handleMultiUpload = async (
    event: ChangeEvent<HTMLInputElement>,
    onDone: (metas: UploadedFileMeta[]) => void
  ) => {
    const files = Array.from(event.target.files ?? []);
    if (files.length === 0) return;
    const metas = await Promise.all(files.map((f) => readFileMeta(f)));
    onDone(metas);
    event.target.value = '';
  };

  const handleNext = () => {
    setErrorMessage('');
    onUpdateAccount({
      ...account,
      formData,
      formStatus: account.formStatus === 'verified' ? 'verified' : 'draft',
    });
    if (step < STEP_LABELS.length - 1) {
      setStep((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBack = () => {
    setErrorMessage('');
    if (step > 0) {
      setStep((prev) => prev - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSubmit = () => {
    setErrorMessage('');
    if (!formData.documents.resume) {
      setStep(4);
      setErrorMessage('Please Upload Your Resume To Complete Verified Registration.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (!formData.personal.fullName.trim() || !formData.personal.mobile.trim() || !formData.personal.email.trim()) {
      setStep(0);
      setErrorMessage('Please complete required Personal Details (Full Name, Mobile, Email).');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (!formData.education.highestQualification) {
      setStep(1);
      setErrorMessage('Please select your Highest Qualification in Section 2.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (!formData.declaration.confirmTruth || !formData.declaration.consentShare || !formData.declaration.agreePrivacy) {
      setErrorMessage('Please tick all three Declaration, Consent, and Privacy Policy checkboxes.');
      return;
    }

    const appId = account.applicationId || generateApplicationId();
    const updated: CandidateAccount = {
      ...account,
      fullName: formData.personal.fullName.trim(),
      mobile: formData.personal.mobile.trim(),
      email: formData.personal.email.trim(),
      formData,
      applicationId: appId,
      submittedAt: new Date().toISOString(),
      formStatus: account.isVerifiedCandidate ? 'verified' : 'submitted',
    };
    onUpdateAccount(updated);
    setShowSuccess(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDemoVerifyNow = () => {
    onUpdateAccount({
      ...account,
      formData,
      isVerifiedCandidate: true,
      formStatus: 'verified',
    });
  };

  const buildApplicationMailUrl = () => {
    const appId = account.applicationId || 'VCS-PENDING';
    const subject = encodeURIComponent(
      `Verified Application Submitted — ${appId} — ${formData.personal.fullName}`
    );
    const body = encodeURIComponent(
      `Dear Vardhman Consultancy Services Team,\n\nApplication ID: ${appId}\nName: ${formData.personal.fullName}\nMobile: ${formData.personal.mobile}\nEmail: ${formData.personal.email}\nCurrent Location: ${formData.personal.currentLocation}\nQualification: ${formData.education.highestQualification} (${formData.education.specialization})\nCandidate Type: ${formData.professional.candidateType} (${formData.professional.experienceYears}y ${formData.professional.experienceMonths}m)\nCurrent/Last Title: ${formData.professional.currentTitle}\nDomain: ${formData.preference.applyingForDomain || formData.professional.currentDomain}\nApplying For: ${formData.preference.applyingForTitle}\nExpected CTC: ${formData.professional.expectedCtc}\nNotice Period: ${formData.professional.noticePeriod}\nResume File: ${formData.documents.resume?.name || 'Attached'}\nSkills: ${formData.professional.skills.join(', ')}\n\nPlease attach your resume file before sending.\n\nVia ${BRAND.websitePrimary}`
    );
    return `mailto:${BRAND.email}?subject=${subject}&body=${body}`;
  };


  // STEP 3: SUCCESS PAGE
  if (showSuccess) {
    return (
      <main className="bg-[#F7F9FC] min-h-[calc(100vh-140px)] py-12">
        <div className="max-w-2xl mx-auto px-4 sm:px-6">
          <div className="bg-white rounded-2xl border border-[#E6ECF2] shadow-card p-7 sm:p-10 text-center space-y-6">
            <div className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#F0FDF4] text-[#16A34A] mx-auto">
              <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
            </div>

            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1D6FD8]">
                <BadgeCheck className="h-4 w-4" aria-hidden="true" />
                <span>
                  {account.isVerifiedCandidate
                    ? 'Verified Candidate Badge Active'
                    : 'Profile Under Verification By VCS Team'}
                </span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900">
                {account.isVerifiedCandidate
                  ? 'You Are a Verified Candidate'
                  : 'Application Submitted Successfully'}
              </h1>
              <p className="text-[14px] text-slate-600 max-w-lg mx-auto">
                {account.isVerifiedCandidate
                  ? 'Your profile and resume are verified. You can now apply to any Verified Corporate Pharma Job in One Click.'
                  : 'Profile Under Verification By VCS Team — You Will Get Verified Badge Soon.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-5 border-y border-[#E6ECF2] text-left">
              <div>
                <div className="text-[12px] text-slate-500">Application ID</div>
                <div className="mt-1 text-[14px] font-semibold text-slate-900 tabular-nums">
                  {account.applicationId}
                </div>
              </div>
              <div>
                <div className="text-[12px] text-slate-500">Profile Status</div>
                <div className="mt-1 text-[14px] font-semibold text-[#15803D]">
                  100% Complete
                </div>
              </div>
              <div>
                <div className="text-[12px] text-slate-500">Resume Status</div>
                <div className="mt-1 text-[14px] font-semibold text-[#15803D] truncate">
                  {account.isVerifiedCandidate ? 'Resume Verified' : 'Submitted Successfully'}
                </div>
              </div>
            </div>

            {/* Portal Email & Resume Bank Confirmation */}
            <div className="rounded-xl bg-[#F7F9FC] p-5 text-left space-y-3 text-[13px] text-slate-700">
              <div className="font-semibold text-slate-900">
                Portal Confirmation &amp; Resume Bank Status
              </div>
              <ul className="space-y-1.5 text-slate-600">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#16A34A] shrink-0" aria-hidden="true" />
                  <span>Confirmation sent to candidate email ({formData.personal.email})</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#16A34A] shrink-0" aria-hidden="true" />
                  <span>Resume ({formData.documents.resume?.name || 'Uploaded'}) saved in VCS Resume Bank &amp; queued for {BRAND.email}</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#16A34A] shrink-0" aria-hidden="true" />
                  <span>Need help? Call Now {BRAND.phone} (Vaishali Nagar, Jaipur)</span>
                </li>
              </ul>

              <div className="pt-2 flex flex-wrap gap-2.5">
                <a
                  href={buildApplicationMailUrl()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1D6FD8] text-white text-[13px] font-semibold hover:bg-[#1558B0] transition-colors"
                >
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Email Copy to {BRAND.email}</span>
                </a>
                <a
                  href={`tel:${BRAND.phoneIntl}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#16A34A] text-white text-[13px] font-semibold hover:bg-[#15803D] transition-colors tabular-nums"
                >
                  <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Call Now {BRAND.phone}</span>
                </a>
              </div>
            </div>

            {!account.isVerifiedCandidate && (
              <div className="rounded-xl bg-[#EFF6FF] border border-blue-200/70 p-4 text-[13px] text-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left">
                <div>
                  <div className="font-semibold text-[#1D6FD8]">Preview Verified Candidate Mode</div>
                  <p className="text-slate-600">Simulate VCS team approval to unlock One-Click Apply immediately.</p>
                </div>
                <button
                  type="button"
                  onClick={handleDemoVerifyNow}
                  className="px-4 py-2 rounded-lg bg-[#1D6FD8] text-white text-[13px] font-semibold hover:bg-[#1558B0] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Verify Badge (Demo)
                </button>
              </div>
            )}

            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              {pendingJob && account.isVerifiedCandidate && (
                <button
                  type="button"
                  onClick={() => onOneClickApplyJob(pendingJob)}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#16A34A] text-white text-[14px] font-semibold hover:bg-[#15803D] transition-colors cursor-pointer"
                >
                  <BadgeCheck className="h-4 w-4" aria-hidden="true" />
                  <span>One-Click Apply: {pendingJob.code}</span>
                </button>
              )}
              <button
                type="button"
                onClick={onBrowseJobs}
                className="px-5 py-2.5 rounded-xl bg-[#1D6FD8] text-white text-[14px] font-semibold hover:bg-[#1558B0] transition-colors cursor-pointer"
              >
                Browse Verified Jobs
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowSuccess(false);
                  setStep(0);
                }}
                className="px-5 py-2.5 rounded-xl border border-[#E6ECF2] bg-white text-slate-700 text-[14px] font-medium hover:bg-[#F7F9FC] transition-colors cursor-pointer"
              >
                Edit Form / Update Resume
              </button>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="bg-[#F7F9FC] min-h-[calc(100vh-140px)] py-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-500 hover:text-[#1D6FD8] transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Home</span>
          </button>

          <button
            type="button"
            onClick={handleLoadDemo}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white border border-[#E6ECF2] text-[12px] font-semibold text-[#15803D] hover:bg-[#F0FDF4] hover:border-green-200 transition-colors cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Load Demo Pre-Filled Example</span>
          </button>
        </div>

        {/* Heading + Progress Bar */}
        <div className="bg-white rounded-2xl border border-[#E6ECF2] shadow-card p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <div className="inline-flex items-center gap-2 text-[12px] font-medium text-[#1D6FD8]">
                <BadgeCheck className="h-4 w-4" aria-hidden="true" />
                <span>Step 2 — Complete Verified Application Form</span>
              </div>
              <h1 className="mt-1 font-display text-2xl font-semibold text-slate-900">
                Section {step + 1} of 6: {STEP_LABELS[step]} Details
              </h1>
            </div>
            <div className="text-[13px] font-semibold text-[#1D6FD8] tabular-nums shrink-0">
              {progressPct}% Progress
            </div>
          </div>

          <div className="w-full h-2 rounded-full bg-[#EFF6FF] overflow-hidden mb-5">
            <div
              className="h-full rounded-full bg-[#1D6FD8] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {/* Step Tabs */}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 pb-6 border-b border-[#E6ECF2]">
            {STEP_LABELS.map((label, idx) => (
              <button
                key={label}
                type="button"
                onClick={() => {
                  setErrorMessage('');
                  setStep(idx);
                }}
                className={`py-2 px-2 rounded-lg text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap truncate ${
                  step === idx
                    ? 'bg-[#EFF6FF] text-[#1D6FD8] font-semibold'
                    : idx < step
                    ? 'bg-[#F0FDF4] text-[#15803D]'
                    : 'text-slate-500 hover:bg-[#F7F9FC]'
                }`}
              >
                {idx + 1}. {label}
              </button>
            ))}
          </div>

          {errorMessage && (
            <div className="mt-5 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-[13px] text-red-700 font-medium">
              {errorMessage}
            </div>
          )}
          {draftNotice && (
            <div className="mt-5 rounded-xl bg-[#F0FDF4] border border-green-200 px-4 py-3 text-[13px] text-[#15803D] font-medium">
              {draftNotice}
            </div>
          )}

          {/* Section Content */}
          <div className="py-7 space-y-6">
            {/* SECTION 1: PERSONAL DETAILS */}
            {step === 0 && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>Full Name *</label>
                    <input
                      type="text"
                      value={formData.personal.fullName}
                      onChange={(e) =>
                        setFormData((p) => ({ ...p, personal: { ...p.personal, fullName: e.target.value } }))
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Father Name</label>
                    <input
                      type="text"
                      value={formData.personal.fatherName}
                      onChange={(e) =>
                        setFormData((p) => ({ ...p, personal: { ...p.personal, fatherName: e.target.value } }))
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Mobile Number *</label>
                    <input
                      type="tel"
                      value={formData.personal.mobile}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          personal: { ...p.personal, mobile: e.target.value.replace(/\D/g, '').slice(0, 10) },
                        }))
                      }
                      className={`${inputCls} tabular-nums`}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Alternate Mobile</label>
                    <input
                      type="tel"
                      value={formData.personal.alternateMobile}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          personal: { ...p.personal, alternateMobile: e.target.value.replace(/\D/g, '').slice(0, 10) },
                        }))
                      }
                      className={`${inputCls} tabular-nums`}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Email ID *</label>
                    <input
                      type="email"
                      value={formData.personal.email}
                      onChange={(e) =>
                        setFormData((p) => ({ ...p, personal: { ...p.personal, email: e.target.value } }))
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Date Of Birth</label>
                    <input
                      type="date"
                      value={formData.personal.dob}
                      onChange={(e) =>
                        setFormData((p) => ({ ...p, personal: { ...p.personal, dob: e.target.value } }))
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Gender</label>
                    <select
                      value={formData.personal.gender}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          personal: { ...p.personal, gender: e.target.value as '' | 'Male' | 'Female' | 'Other' },
                        }))
                      }
                      className={inputCls}
                    >
                      <option value="">Select Gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Marital Status</label>
                    <select
                      value={formData.personal.maritalStatus}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          personal: { ...p.personal, maritalStatus: e.target.value as '' | 'Single' | 'Married' },
                        }))
                      }
                      className={inputCls}
                    >
                      <option value="">Select Status</option>
                      <option value="Single">Single</option>
                      <option value="Married">Married</option>
                    </select>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#E6ECF2]">
                  <h2 className="font-display text-[15px] font-semibold text-slate-900 mb-3">
                    Full Address
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className={labelCls}>House No</label>
                      <input
                        type="text"
                        value={formData.personal.houseNo}
                        onChange={(e) =>
                          setFormData((p) => ({ ...p, personal: { ...p.personal, houseNo: e.target.value } }))
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Street</label>
                      <input
                        type="text"
                        value={formData.personal.street}
                        onChange={(e) =>
                          setFormData((p) => ({ ...p, personal: { ...p.personal, street: e.target.value } }))
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Area</label>
                      <input
                        type="text"
                        value={formData.personal.area}
                        onChange={(e) =>
                          setFormData((p) => ({ ...p, personal: { ...p.personal, area: e.target.value } }))
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>City</label>
                      <input
                        type="text"
                        value={formData.personal.city}
                        onChange={(e) =>
                          setFormData((p) => ({ ...p, personal: { ...p.personal, city: e.target.value } }))
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>State</label>
                      <input
                        type="text"
                        value={formData.personal.state}
                        onChange={(e) =>
                          setFormData((p) => ({ ...p, personal: { ...p.personal, state: e.target.value } }))
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Pincode</label>
                      <input
                        type="text"
                        maxLength={6}
                        value={formData.personal.pincode}
                        onChange={(e) =>
                          setFormData((p) => ({
                            ...p,
                            personal: { ...p.personal, pincode: e.target.value.replace(/\D/g, '') },
                          }))
                        }
                        className={`${inputCls} tabular-nums`}
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>Current Location</label>
                    <input
                      type="text"
                      value={formData.personal.currentLocation}
                      onChange={(e) =>
                        setFormData((p) => ({ ...p, personal: { ...p.personal, currentLocation: e.target.value } }))
                      }
                      placeholder="e.g. Jaipur, Rajasthan"
                      className={inputCls}
                    />
                  </div>
                  <YesNoField
                    label="Willing To Relocate"
                    value={formData.personal.willingToRelocate}
                    onChange={(val) =>
                      setFormData((p) => ({ ...p, personal: { ...p.personal, willingToRelocate: val } }))
                    }
                  />
                </div>

                <div>
                  <span className={labelCls}>Preferred Locations (Select Multiple)</span>
                  <div className="flex flex-wrap gap-2">
                    {PREFERRED_LOCATION_OPTIONS.map((loc) => {
                      const active = formData.personal.preferredLocations.includes(loc);
                      return (
                        <button
                          key={loc}
                          type="button"
                          onClick={() =>
                            setFormData((p) => ({
                              ...p,
                              personal: {
                                ...p.personal,
                                preferredLocations: toggleMulti(p.personal.preferredLocations, loc),
                              },
                            }))
                          }
                          className={`px-3 py-1.5 rounded-lg text-[12px] font-medium border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#EFF6FF] border-blue-200 text-[#1D6FD8]'
                              : 'bg-white border-[#E6ECF2] text-slate-600 hover:bg-[#F7F9FC]'
                          }`}
                        >
                          {loc}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className={labelCls}>Profile Photo Upload (JPG / PNG)</span>
                  <label className="flex items-center justify-between gap-4 px-4 py-3 rounded-xl border border-dashed border-slate-300 bg-[#F7F9FC] hover:border-[#1D6FD8] cursor-pointer transition-colors">
                    <span className="inline-flex items-center gap-2 text-[13px] text-slate-600">
                      <Upload className="h-4 w-4 text-[#1D6FD8]" aria-hidden="true" />
                      {formData.personal.profilePhoto
                        ? `${formData.personal.profilePhoto.name} (${formatFileSize(formData.personal.profilePhoto.sizeBytes)})`
                        : 'Choose JPG or PNG photo'}
                    </span>
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png"
                      className="hidden"
                      onChange={(e) =>
                        handleSingleUpload(
                          e,
                          (meta) =>
                            setFormData((p) => ({
                              ...p,
                              personal: { ...p.personal, profilePhoto: meta },
                              documents: { ...p.documents, photo: meta },
                            })),
                          { allowedExts: ['.jpg', '.jpeg', '.png'], includePreview: true }
                        )
                      }
                    />
                  </label>
                </div>
              </div>
            )}

            {/* SECTION 2: EDUCATIONAL DETAILS */}
            {step === 1 && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>Highest Qualification *</label>
                    <select
                      value={formData.education.highestQualification}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          education: { ...p.education, highestQualification: e.target.value },
                        }))
                      }
                      className={inputCls}
                    >
                      <option value="">Select Qualification</option>
                      {QUALIFICATION_OPTIONS.map((q) => (
                        <option key={q} value={q}>
                          {q}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Specialization</label>
                    <select
                      value={formData.education.specialization}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          education: { ...p.education, specialization: e.target.value },
                        }))
                      }
                      className={inputCls}
                    >
                      <option value="">Select Specialization</option>
                      {SPECIALIZATION_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelCls}>University / College Name</label>
                    <input
                      type="text"
                      value={formData.education.university}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          education: { ...p.education, university: e.target.value },
                        }))
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Year Of Passing</label>
                    <input
                      type="text"
                      maxLength={4}
                      placeholder="e.g. 2024"
                      value={formData.education.yearOfPassing}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          education: { ...p.education, yearOfPassing: e.target.value.replace(/\D/g, '') },
                        }))
                      }
                      className={`${inputCls} tabular-nums`}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Percentage / CGPA</label>
                    <input
                      type="text"
                      placeholder="e.g. 78% or 8.2 CGPA"
                      value={formData.education.percentageOrCgpa}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          education: { ...p.education, percentageOrCgpa: e.target.value },
                        }))
                      }
                      className={inputCls}
                    />
                  </div>
                </div>

                {/* Add More Education */}
                <div className="pt-4 border-t border-[#E6ECF2] space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-[15px] font-semibold text-slate-900">
                      Additional Education (10th, 12th, Diploma, Graduation, PG)
                    </h2>
                    <button
                      type="button"
                      onClick={handleAddEducationRow}
                      className="inline-flex items-center gap-1 text-[13px] font-medium text-[#1D6FD8] hover:underline cursor-pointer"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>Add More</span>
                    </button>
                  </div>

                  {formData.education.additionalEducation.map((row, idx) => (
                    <div
                      key={row.id}
                      className="grid grid-cols-1 sm:grid-cols-[150px_1fr_90px_100px_auto] gap-2.5 items-center bg-[#F7F9FC] p-3 rounded-xl"
                    >
                      <select
                        value={row.level}
                        onChange={(e) => {
                          const next = [...formData.education.additionalEducation];
                          next[idx] = { ...row, level: e.target.value as AdditionalEducation['level'] };
                          setFormData((p) => ({ ...p, education: { ...p.education, additionalEducation: next } }));
                        }}
                        className="h-9 px-2.5 rounded-lg border border-[#E6ECF2] bg-white text-[13px]"
                      >
                        <option value="10th">10th</option>
                        <option value="12th">12th</option>
                        <option value="Diploma">Diploma</option>
                        <option value="Graduation">Graduation</option>
                        <option value="Post Graduation">Post Graduation</option>
                      </select>
                      <input
                        type="text"
                        placeholder="Board / University"
                        value={row.boardOrUniversity}
                        onChange={(e) => {
                          const next = [...formData.education.additionalEducation];
                          next[idx] = { ...row, boardOrUniversity: e.target.value };
                          setFormData((p) => ({ ...p, education: { ...p.education, additionalEducation: next } }));
                        }}
                        className="h-9 px-3 rounded-lg border border-[#E6ECF2] bg-white text-[13px]"
                      />
                      <input
                        type="text"
                        placeholder="Year"
                        value={row.year}
                        onChange={(e) => {
                          const next = [...formData.education.additionalEducation];
                          next[idx] = { ...row, year: e.target.value.replace(/\D/g, '').slice(0, 4) };
                          setFormData((p) => ({ ...p, education: { ...p.education, additionalEducation: next } }));
                        }}
                        className="h-9 px-2.5 rounded-lg border border-[#E6ECF2] bg-white text-[13px] tabular-nums"
                      />
                      <input
                        type="text"
                        placeholder="%"
                        value={row.percentage}
                        onChange={(e) => {
                          const next = [...formData.education.additionalEducation];
                          next[idx] = { ...row, percentage: e.target.value };
                          setFormData((p) => ({ ...p, education: { ...p.education, additionalEducation: next } }));
                        }}
                        className="h-9 px-2.5 rounded-lg border border-[#E6ECF2] bg-white text-[13px]"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setFormData((p) => ({
                            ...p,
                            education: {
                              ...p.education,
                              additionalEducation: p.education.additionalEducation.filter((r) => r.id !== row.id),
                            },
                          }))
                        }
                        aria-label="Remove education row"
                        className="p-2 text-slate-400 hover:text-red-500 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Certifications */}
                <div className="pt-4 border-t border-[#E6ECF2] space-y-3">
                  <span className={labelCls}>Certifications</span>
                  <div className="flex flex-wrap gap-2">
                    {CERTIFICATION_OPTIONS.map((cert) => {
                      const active = formData.education.certifications.includes(cert);
                      return (
                        <button
                          key={cert}
                          type="button"
                          onClick={() =>
                            setFormData((p) => ({
                              ...p,
                              education: {
                                ...p.education,
                                certifications: toggleMulti(p.education.certifications, cert),
                              },
                            }))
                          }
                          className={`px-3 py-1.5 rounded-lg text-[12px] font-medium border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#F0FDF4] border-green-200 text-[#15803D]'
                              : 'bg-white border-[#E6ECF2] text-slate-600 hover:bg-[#F7F9FC]'
                          }`}
                        >
                          {cert}
                        </button>
                      );
                    })}
                  </div>
                  <label className="flex items-center gap-2 px-4 py-3 rounded-xl border border-dashed border-slate-300 bg-[#F7F9FC] hover:border-[#1D6FD8] cursor-pointer text-[13px] text-slate-600">
                    <Upload className="h-4 w-4 text-[#1D6FD8]" aria-hidden="true" />
                    <span>
                      {formData.education.certificateFile
                        ? `Certificate Uploaded: ${formData.education.certificateFile.name}`
                        : 'Upload Certificate (Optional — PDF / JPG / PNG)'}
                    </span>
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      className="hidden"
                      onChange={(e) =>
                        handleSingleUpload(e, (meta) =>
                          setFormData((p) => ({
                            ...p,
                            education: { ...p.education, certificateFile: meta },
                          }))
                        )
                      }
                    />
                  </label>
                </div>
              </div>
            )}

            {/* SECTION 3: PROFESSIONAL DETAILS */}
            {step === 2 && (
              <div className="space-y-5">
                <div>
                  <span className={labelCls}>Candidate Type</span>
                  <div className="inline-flex rounded-lg bg-[#F7F9FC] p-1 border border-[#E6ECF2]">
                    {(['Fresher', 'Experienced'] as const).map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() =>
                          setFormData((p) => ({
                            ...p,
                            professional: { ...p.professional, candidateType: type },
                          }))
                        }
                        className={`px-5 py-1.5 rounded-md text-[13px] font-medium transition-colors cursor-pointer ${
                          formData.professional.candidateType === type
                            ? 'bg-white text-[#1D6FD8] shadow-sm font-semibold'
                            : 'text-slate-600'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>Total Experience — Years (0–30)</label>
                    <select
                      value={formData.professional.experienceYears}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          professional: { ...p.professional, experienceYears: e.target.value },
                        }))
                      }
                      className={`${inputCls} tabular-nums`}
                    >
                      {Array.from({ length: 31 }, (_, i) => String(i)).map((y) => (
                        <option key={y} value={y}>
                          {y} {y === '1' ? 'Year' : 'Years'}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Total Experience — Months</label>
                    <select
                      value={formData.professional.experienceMonths}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          professional: { ...p.professional, experienceMonths: e.target.value },
                        }))
                      }
                      className={`${inputCls} tabular-nums`}
                    >
                      {Array.from({ length: 12 }, (_, i) => String(i)).map((m) => (
                        <option key={m} value={m}>
                          {m} {m === '1' ? 'Month' : 'Months'}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Current / Last Job Title / Designation</label>
                    <input
                      type="text"
                      value={formData.professional.currentTitle}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          professional: { ...p.professional, currentTitle: e.target.value },
                        }))
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Current / Last Domain</label>
                    <select
                      value={formData.professional.currentDomain}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          professional: { ...p.professional, currentDomain: e.target.value },
                        }))
                      }
                      className={inputCls}
                    >
                      <option value="">Select from 10 Domains</option>
                      {PHARMA_DOMAINS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Current / Last Company Type</label>
                    <select
                      value={formData.professional.currentCompanyType}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          professional: {
                            ...p.professional,
                            currentCompanyType: e.target.value as '' | 'MNC' | 'Indian Pharma',
                          },
                        }))
                      }
                      className={inputCls}
                    >
                      <option value="">Select Company Type</option>
                      <option value="MNC">MNC Pharma</option>
                      <option value="Indian Pharma">Indian Pharma</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Company Name (Optional)</label>
                    <input
                      type="text"
                      placeholder="Optional / Confidential"
                      value={formData.professional.currentCompanyName}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          professional: { ...p.professional, currentCompanyName: e.target.value },
                        }))
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Current / Last Department</label>
                    <input
                      type="text"
                      value={formData.professional.currentDepartment}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          professional: { ...p.professional, currentDepartment: e.target.value },
                        }))
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Notice Period</label>
                    <select
                      value={formData.professional.noticePeriod}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          professional: { ...p.professional, noticePeriod: e.target.value },
                        }))
                      }
                      className={inputCls}
                    >
                      {NOTICE_PERIOD_OPTIONS.map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Current CTC</label>
                    <input
                      type="text"
                      placeholder="e.g. ₹6.5 LPA"
                      value={formData.professional.currentCtc}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          professional: { ...p.professional, currentCtc: e.target.value },
                        }))
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Expected CTC</label>
                    <input
                      type="text"
                      placeholder="e.g. ₹9.0 LPA"
                      value={formData.professional.expectedCtc}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          professional: { ...p.professional, expectedCtc: e.target.value },
                        }))
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Employment Type</label>
                    <select
                      value={formData.professional.employmentType}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          professional: { ...p.professional, employmentType: e.target.value },
                        }))
                      }
                      className={inputCls}
                    >
                      {EMPLOYMENT_TYPE_OPTIONS.map((et) => (
                        <option key={et} value={et}>
                          {et}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Work Environment</label>
                    <select
                      value={formData.professional.workEnvironment}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          professional: { ...p.professional, workEnvironment: e.target.value },
                        }))
                      }
                      className={inputCls}
                    >
                      {WORK_ENV_OPTIONS.map((we) => (
                        <option key={we} value={we}>
                          {we}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Skills multi-select + Add Custom Skill */}
                <div className="space-y-3 pt-2 border-t border-[#E6ECF2]">
                  <span className={labelCls}>Skills (Select or Add Custom Skill)</span>
                  <div className="flex flex-wrap gap-1.5">
                    {SKILL_SUGGESTIONS.map((skill) => {
                      const active = formData.professional.skills.includes(skill);
                      return (
                        <button
                          key={skill}
                          type="button"
                          onClick={() =>
                            setFormData((p) => ({
                              ...p,
                              professional: {
                                ...p.professional,
                                skills: toggleMulti(p.professional.skills, skill),
                              },
                            }))
                          }
                          className={`px-2.5 py-1 rounded-md text-[12px] font-medium border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#EFF6FF] border-blue-200 text-[#1D6FD8]'
                              : 'bg-white border-[#E6ECF2] text-slate-600 hover:bg-[#F7F9FC]'
                          }`}
                        >
                          {skill}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex gap-2 max-w-md">
                    <input
                      type="text"
                      value={customSkill}
                      onChange={(e) => setCustomSkill(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddSkill();
                        }
                      }}
                      placeholder="Add custom skill (e.g. TrackWise)"
                      className={inputCls}
                    />
                    <button
                      type="button"
                      onClick={handleAddSkill}
                      className="px-4 rounded-lg bg-[#EFF6FF] text-[#1D6FD8] text-[13px] font-semibold hover:bg-blue-100 cursor-pointer shrink-0"
                    >
                      Add
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#E6ECF2]">
                  <div>
                    <span className={labelCls}>Languages Known</span>
                    <div className="flex flex-wrap gap-2">
                      {['Hindi', 'English', 'Other'].map((lang) => {
                        const active = formData.professional.languages.includes(lang);
                        return (
                          <button
                            key={lang}
                            type="button"
                            onClick={() =>
                              setFormData((p) => ({
                                ...p,
                                professional: {
                                  ...p.professional,
                                  languages: toggleMulti(p.professional.languages, lang),
                                },
                              }))
                            }
                            className={`px-3.5 py-1.5 rounded-lg text-[13px] font-medium border cursor-pointer ${
                              active
                                ? 'bg-[#EFF6FF] border-blue-200 text-[#1D6FD8]'
                                : 'bg-white border-[#E6ECF2] text-slate-600'
                            }`}
                          >
                            {lang}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <YesNoField
                    label="Computer Knowledge"
                    value={formData.professional.computerKnowledge}
                    onChange={(val) =>
                      setFormData((p) => ({
                        ...p,
                        professional: { ...p.professional, computerKnowledge: val },
                      }))
                    }
                  />
                </div>
              </div>
            )}

            {/* SECTION 4: JOB PREFERENCE */}
            {step === 3 && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>Applying For Job Title (Auto-filled / Manual)</label>
                    <input
                      type="text"
                      list="vcs-job-titles"
                      value={formData.preference.applyingForTitle}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          preference: { ...p.preference, applyingForTitle: e.target.value },
                        }))
                      }
                      placeholder="Type or select verified job title"
                      className={inputCls}
                    />
                    <datalist id="vcs-job-titles">
                      {PHARMA_JOBS.map((j) => (
                        <option key={j.id} value={j.title} />
                      ))}
                    </datalist>
                  </div>
                  <div>
                    <label className={labelCls}>Applying For Domain</label>
                    <select
                      value={formData.preference.applyingForDomain}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          preference: { ...p.preference, applyingForDomain: e.target.value as DomainName | '' },
                        }))
                      }
                      className={inputCls}
                    >
                      <option value="">Select from 10 Domains</option>
                      {PHARMA_DOMAINS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Preferred Job Type</label>
                    <select
                      value={formData.preference.preferredJobType}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          preference: { ...p.preference, preferredJobType: e.target.value },
                        }))
                      }
                      className={inputCls}
                    >
                      {PREFERRED_JOB_TYPES.map((jt) => (
                        <option key={jt} value={jt}>
                          {jt}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Preferred Shift</label>
                    <select
                      value={formData.preference.preferredShift}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          preference: { ...p.preference, preferredShift: e.target.value },
                        }))
                      }
                      className={inputCls}
                    >
                      {PREFERRED_SHIFTS.map((sh) => (
                        <option key={sh} value={sh}>
                          {sh}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <span className={labelCls}>Preferred Job Location (Select Multiple)</span>
                  <div className="flex flex-wrap gap-2">
                    {PREFERRED_LOCATION_OPTIONS.map((loc) => {
                      const active = formData.preference.preferredJobLocations.includes(loc);
                      return (
                        <button
                          key={loc}
                          type="button"
                          onClick={() =>
                            setFormData((p) => ({
                              ...p,
                              preference: {
                                ...p.preference,
                                preferredJobLocations: toggleMulti(p.preference.preferredJobLocations, loc),
                              },
                            }))
                          }
                          className={`px-3 py-1.5 rounded-lg text-[12px] font-medium border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#EFF6FF] border-blue-200 text-[#1D6FD8]'
                              : 'bg-white border-[#E6ECF2] text-slate-600 hover:bg-[#F7F9FC]'
                          }`}
                        >
                          {loc}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 pt-3 border-t border-[#E6ECF2]">
                  <YesNoField
                    label="Ready For Walk-in Interview"
                    value={formData.preference.readyWalkIn}
                    onChange={(v) => setFormData((p) => ({ ...p, preference: { ...p.preference, readyWalkIn: v } }))}
                  />
                  <YesNoField
                    label="Ready For Work From Home"
                    value={formData.preference.readyWfh}
                    onChange={(v) => setFormData((p) => ({ ...p, preference: { ...p.preference, readyWfh: v } }))}
                  />
                  <YesNoField
                    label="Ready For Field Work"
                    value={formData.preference.readyFieldWork}
                    onChange={(v) => setFormData((p) => ({ ...p, preference: { ...p.preference, readyFieldWork: v } }))}
                  />
                  <YesNoField
                    label="Driving License + Bike"
                    value={formData.preference.drivingLicenseBike}
                    onChange={(v) =>
                      setFormData((p) => ({ ...p, preference: { ...p.preference, drivingLicenseBike: v } }))
                    }
                  />
                  <YesNoField
                    label="Passport Available"
                    value={formData.preference.passport}
                    onChange={(v) => setFormData((p) => ({ ...p, preference: { ...p.preference, passport: v } }))}
                  />
                </div>
              </div>
            )}

            {/* SECTION 5: DOCUMENTS UPLOAD */}
            {step === 4 && (
              <div className="space-y-4">
                {/* Mandatory Resume */}
                <div
                  className={`rounded-xl border p-5 ${
                    formData.documents.resume
                      ? 'bg-[#F0FDF4] border-green-200'
                      : 'bg-[#EFF6FF] border-blue-200'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="inline-flex items-center gap-2 font-semibold text-[14px] text-slate-900">
                      <FileText className="h-4 w-4 text-[#1D6FD8]" aria-hidden="true" />
                      <span>Upload Resume (PDF / DOC / DOCX · Max 5 MB) *</span>
                    </div>
                    {formData.documents.resume && (
                      <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#15803D]">
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        Resume Ready
                      </span>
                    )}
                  </div>
                  <label className="flex items-center justify-between gap-3 px-4 py-3 rounded-lg bg-white border border-dashed border-slate-300 hover:border-[#1D6FD8] cursor-pointer">
                    <span className="text-[13px] text-slate-700 truncate">
                      {formData.documents.resume
                        ? `${formData.documents.resume.name} (${formatFileSize(formData.documents.resume.sizeBytes)})`
                        : 'Click to upload your updated Pharma Resume'}
                    </span>
                    <span className="px-3 py-1 rounded-md bg-[#1D6FD8] text-white text-[12px] font-semibold shrink-0">
                      {formData.documents.resume ? 'Replace' : 'Browse'}
                    </span>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      className="hidden"
                      onChange={(e) =>
                        handleSingleUpload(
                          e,
                          (meta) =>
                            setFormData((p) => ({
                              ...p,
                              documents: { ...p.documents, resume: meta },
                            })),
                          { maxBytes: MAX_RESUME_BYTES, allowedExts: ['.pdf', '.doc', '.docx'] }
                        )
                      }
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { key: 'photo', label: 'Photo (JPG / PNG)', accept: '.jpg,.jpeg,.png' },
                    { key: 'aadhaar', label: 'Aadhaar (Optional)', accept: '.pdf,.jpg,.jpeg,.png' },
                    { key: 'pan', label: 'PAN (Optional)', accept: '.pdf,.jpg,.jpeg,.png' },
                    { key: 'experienceLetter', label: 'Experience / Relieving Letter (Experienced)', accept: '.pdf,.jpg,.jpeg,.png' },
                    { key: 'salarySlip', label: 'Salary Slip (Optional)', accept: '.pdf,.jpg,.jpeg,.png' },
                  ].map((item) => {
                    const currentFile = formData.documents[item.key as keyof typeof formData.documents] as UploadedFileMeta | null;
                    return (
                      <label
                        key={item.key}
                        className="flex flex-col gap-1.5 p-4 rounded-xl border border-[#E6ECF2] bg-[#F7F9FC] hover:border-[#1D6FD8] cursor-pointer transition-colors"
                      >
                        <span className="text-[13px] font-medium text-slate-700">{item.label}</span>
                        <span className="inline-flex items-center gap-1.5 text-[12px] text-slate-500 truncate">
                          <Upload className="h-3.5 w-3.5 text-[#1D6FD8] shrink-0" aria-hidden="true" />
                          {currentFile ? `${currentFile.name} (${formatFileSize(currentFile.sizeBytes)})` : 'Select file'}
                        </span>
                        <input
                          type="file"
                          accept={item.accept}
                          className="hidden"
                          onChange={(e) =>
                            handleSingleUpload(e, (meta) =>
                              setFormData((p) => ({
                                ...p,
                                documents: { ...p.documents, [item.key]: meta },
                              }))
                            )
                          }
                        />
                      </label>
                    );
                  })}

                  <label className="flex flex-col gap-1.5 p-4 rounded-xl border border-[#E6ECF2] bg-[#F7F9FC] hover:border-[#1D6FD8] cursor-pointer transition-colors">
                    <span className="text-[13px] font-medium text-slate-700">Educational Certificates (Multiple)</span>
                    <span className="inline-flex items-center gap-1.5 text-[12px] text-slate-500">
                      <Upload className="h-3.5 w-3.5 text-[#1D6FD8] shrink-0" aria-hidden="true" />
                      {formData.documents.educationalCertificates.length > 0
                        ? `${formData.documents.educationalCertificates.length} file(s) selected`
                        : 'Select multiple files'}
                    </span>
                    <input
                      type="file"
                      multiple
                      accept=".pdf,.jpg,.jpeg,.png"
                      className="hidden"
                      onChange={(e) =>
                        handleMultiUpload(e, (metas) =>
                          setFormData((p) => ({
                            ...p,
                            documents: {
                              ...p.documents,
                              educationalCertificates: [...p.documents.educationalCertificates, ...metas],
                            },
                          }))
                        )
                      }
                    />
                  </label>

                  <label className="flex flex-col gap-1.5 p-4 rounded-xl border border-[#E6ECF2] bg-[#F7F9FC] hover:border-[#1D6FD8] cursor-pointer transition-colors sm:col-span-2">
                    <span className="text-[13px] font-medium text-slate-700">Certification Certificates (Optional)</span>
                    <span className="inline-flex items-center gap-1.5 text-[12px] text-slate-500">
                      <Upload className="h-3.5 w-3.5 text-[#1D6FD8] shrink-0" aria-hidden="true" />
                      {formData.documents.certificationCertificates.length > 0
                        ? `${formData.documents.certificationCertificates.length} file(s) selected`
                        : 'Select certificate files'}
                    </span>
                    <input
                      type="file"
                      multiple
                      accept=".pdf,.jpg,.jpeg,.png"
                      className="hidden"
                      onChange={(e) =>
                        handleMultiUpload(e, (metas) =>
                          setFormData((p) => ({
                            ...p,
                            documents: {
                              ...p.documents,
                              certificationCertificates: [...p.documents.certificationCertificates, ...metas],
                            },
                          }))
                        )
                      }
                    />
                  </label>
                </div>
              </div>
            )}

            {/* SECTION 6: DECLARATION + SUBMIT */}
            {step === 5 && (
              <div className="space-y-5">
                <div>
                  <label className={labelCls}>How Did You Hear About Us</label>
                  <select
                    value={formData.declaration.hearAboutUs}
                    onChange={(e) =>
                      setFormData((p) => ({
                        ...p,
                        declaration: { ...p.declaration, hearAboutUs: e.target.value },
                      }))
                    }
                    className={inputCls}
                  >
                    <option value="">Select source</option>
                    {HEAR_ABOUT_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelCls}>Cover Note To Recruiter (Optional)</label>
                  <textarea
                    rows={4}
                    value={formData.declaration.coverNote}
                    onChange={(e) =>
                      setFormData((p) => ({
                        ...p,
                        declaration: { ...p.declaration, coverNote: e.target.value },
                      }))
                    }
                    placeholder="Briefly highlight your pharma domain strengths, regulatory exposure, or preferred roles..."
                    className="w-full p-3.5 rounded-xl border border-[#E6ECF2] bg-white text-[14px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1D6FD8]/30 focus:border-[#1D6FD8]"
                  />
                </div>

                <div className="space-y-3 pt-2 border-t border-[#E6ECF2]">
                  <label className="flex items-start gap-2.5 text-[13px] text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.declaration.confirmTruth}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          declaration: { ...p.declaration, confirmTruth: e.target.checked },
                        }))
                      }
                      className="mt-0.5 h-4 w-4 accent-[#1D6FD8] rounded shrink-0"
                    />
                    <span>I Confirm All Information Is True And Correct.</span>
                  </label>
                  <label className="flex items-start gap-2.5 text-[13px] text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.declaration.consentShare}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          declaration: { ...p.declaration, consentShare: e.target.checked },
                        }))
                      }
                      className="mt-0.5 h-4 w-4 accent-[#1D6FD8] rounded shrink-0"
                    />
                    <span>
                      I Agree To Share My Resume With Verified Pharma Companies Through{' '}
                      <span className="font-medium text-slate-900">{BRAND.name}</span>.
                    </span>
                  </label>
                  <label className="flex items-start gap-2.5 text-[13px] text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.declaration.agreePrivacy}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          declaration: { ...p.declaration, agreePrivacy: e.target.checked },
                        }))
                      }
                      className="mt-0.5 h-4 w-4 accent-[#1D6FD8] rounded shrink-0"
                    />
                    <span>I Agree To Privacy Policy ({BRAND.websitePrimaryLabel}).</span>
                  </label>
                </div>
              </div>
            )}
          </div>

          {/* Step Navigation Footer */}
          <div className="pt-6 border-t border-[#E6ECF2] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              {step > 0 && (
                <button
                  type="button"
                  onClick={handleBack}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#E6ECF2] bg-white text-slate-700 text-[13px] font-medium hover:bg-[#F7F9FC] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Back</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleSaveDraft}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#E6ECF2] bg-[#F7F9FC] text-slate-700 text-[13px] font-medium hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <Save className="h-4 w-4 text-slate-500" aria-hidden="true" />
                <span>Save As Draft</span>
              </button>
            </div>

            {step < STEP_LABELS.length - 1 ? (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-[#1D6FD8] text-white text-[14px] font-semibold hover:bg-[#1558B0] transition-colors cursor-pointer"
              >
                <span>Next</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#16A34A] text-white text-[14px] font-semibold hover:bg-[#15803D] transition-colors cursor-pointer"
              >
                <BadgeCheck className="h-4 w-4" aria-hidden="true" />
                <span>Submit For Verification</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
