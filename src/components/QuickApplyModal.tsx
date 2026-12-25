import { useEffect, useState, type FormEvent } from 'react';
import {
  BadgeCheck,
  Building2,
  CheckCircle2,
  FileText,
  MapPin,
  MessageCircle,
  Send,
  Upload,
  X,
} from 'lucide-react';
import { BRAND, buildWhatsAppApplyUrl, formatSalaryDisplay, getCompanyDisplayLabel, type PharmaJob } from '../data/jobs';
import { DOMAIN_COLOR_THEMES } from '../data/domainColors';

export interface GuestApplicationPayload {
  fullName: string;
  mobile: string;
  email: string;
  city: string;
  qualification: string;
  experienceYears: string;
  currentCtc: string;
  noticePeriod: string;
  resumeFileName: string;
  coverNote: string;
}

interface QuickApplyModalProps {
  job: PharmaJob | null;
  defaultName?: string;
  defaultEmail?: string;
  defaultMobile?: string;
  onClose: () => void;
  onSubmitApplication: (job: PharmaJob, payload: GuestApplicationPayload) => void;
  onSwitchToCreateProfile: () => void;
}

export function QuickApplyModal({
  job,
  defaultName = '',
  defaultEmail = '',
  defaultMobile = '',
  onClose,
  onSubmitApplication,
  onSwitchToCreateProfile,
}: QuickApplyModalProps) {
  const [fullName, setFullName] = useState(defaultName);
  const [mobile, setMobile] = useState(defaultMobile);
  const [email, setEmail] = useState(defaultEmail);
  const [city, setCity] = useState('');
  const [qualification, setQualification] = useState('B.Pharm');
  const [experienceYears, setExperienceYears] = useState('0 - 1 Years (Fresher)');
  const [currentCtc, setCurrentCtc] = useState('');
  const [noticePeriod, setNoticePeriod] = useState('Immediate Joiner');
  const [resumeFileName, setResumeFileName] = useState('');
  const [coverNote, setCoverNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!job) return;
    setFullName(defaultName);
    setEmail(defaultEmail);
    setMobile(defaultMobile);
    setError(null);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [job, defaultName, defaultEmail, defaultMobile, onClose]);

  if (!job) return null;

  const theme = DOMAIN_COLOR_THEMES[job.domain];

  const handleFileChange = (fileList: FileList | null) => {
    const file = fileList?.[0];
    if (!file) return;
    const lower = file.name.toLowerCase();
    if (!lower.endsWith('.pdf') && !lower.endsWith('.doc') && !lower.endsWith('.docx')) {
      setError('Please upload your resume in PDF, DOC, or DOCX format.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Resume file must be under 5 MB.');
      return;
    }
    setError(null);
    setResumeFileName(file.name);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (mobile.replace(/\D/g, '').length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    setError(null);
    onSubmitApplication(job, {
      fullName: fullName.trim(),
      mobile: mobile.replace(/\D/g, '').slice(0, 10),
      email: email.trim(),
      city: city.trim() || 'India',
      qualification,
      experienceYears,
      currentCtc: currentCtc.trim() || 'As per industry',
      noticePeriod,
      resumeFileName: resumeFileName || `${fullName.trim().replace(/\s+/g, '_')}_Resume.pdf`,
      coverNote: coverNote.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-apply-title"
    >
      <div
        className="w-full max-w-xl max-h-[92vh] overflow-y-auto bg-white rounded-2xl border border-[#E6ECF2] shadow-2xl animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className={`px-6 py-5 border-b border-[#E6ECF2] ${theme.leftBorder} bg-slate-50/60 flex items-start justify-between gap-4`}>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[12px] font-semibold">
              <span className="inline-flex items-center gap-1 text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                No Login Required
              </span>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <span className={theme.badgeText}>{job.domain}</span>
            </div>
            <h2 id="quick-apply-title" className="mt-1 font-display text-xl font-bold text-[#0F2A56] leading-snug">
              Quick Apply — {job.title}
            </h2>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-slate-600">
              <span className="inline-flex items-center gap-1">
                <Building2 className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                {getCompanyDisplayLabel(job)}
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                {job.location}
              </span>
              <span className="font-semibold text-emerald-700">{formatSalaryDisplay(job.salary)}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-white cursor-pointer"
            aria-label="Close quick apply dialog"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-[13px] font-medium text-rose-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="qa-name" className="block text-[12px] font-semibold text-slate-700 mb-1">
                Full Name *
              </label>
              <input
                id="qa-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g., Priya Sharma"
                className="w-full h-10 px-3 rounded-lg border border-slate-200 text-[14px] focus:outline-none focus:ring-2 focus:ring-[#1D6FD8]/30 focus:border-[#1D6FD8]"
              />
            </div>

            <div>
              <label htmlFor="qa-mobile" className="block text-[12px] font-semibold text-slate-700 mb-1">
                Mobile Number *
              </label>
              <input
                id="qa-mobile"
                type="tel"
                required
                value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="10-digit mobile number"
                className="w-full h-10 px-3 rounded-lg border border-slate-200 text-[14px] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1D6FD8]/30 focus:border-[#1D6FD8]"
              />
            </div>

            <div>
              <label htmlFor="qa-email" className="block text-[12px] font-semibold text-slate-700 mb-1">
                Email Address *
              </label>
              <input
                id="qa-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full h-10 px-3 rounded-lg border border-slate-200 text-[14px] focus:outline-none focus:ring-2 focus:ring-[#1D6FD8]/30 focus:border-[#1D6FD8]"
              />
            </div>

            <div>
              <label htmlFor="qa-city" className="block text-[12px] font-semibold text-slate-700 mb-1">
                Current City
              </label>
              <input
                id="qa-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g., Jaipur, Baddi, Hyderabad"
                className="w-full h-10 px-3 rounded-lg border border-slate-200 text-[14px] focus:outline-none focus:ring-2 focus:ring-[#1D6FD8]/30 focus:border-[#1D6FD8]"
              />
            </div>

            <div>
              <label htmlFor="qa-qual" className="block text-[12px] font-semibold text-slate-700 mb-1">
                Qualification
              </label>
              <select
                id="qa-qual"
                value={qualification}
                onChange={(e) => setQualification(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-[13px] focus:outline-none focus:ring-2 focus:ring-[#1D6FD8]/30 cursor-pointer"
              >
                <option value="B.Pharm">B.Pharm</option>
                <option value="M.Pharm">M.Pharm</option>
                <option value="D.Pharm">D.Pharm</option>
                <option value="Pharm.D">Pharm.D</option>
                <option value="B.Sc / M.Sc">B.Sc / M.Sc</option>
                <option value="B.Tech / BE">B.Tech / BE</option>
                <option value="MBA Pharma">MBA Pharma</option>
                <option value="Ph.D">Ph.D</option>
                <option value="MBBS / MD">MBBS / MD</option>
              </select>
            </div>

            <div>
              <label htmlFor="qa-exp" className="block text-[12px] font-semibold text-slate-700 mb-1">
                Total Pharma Experience
              </label>
              <select
                id="qa-exp"
                value={experienceYears}
                onChange={(e) => setExperienceYears(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-[13px] focus:outline-none focus:ring-2 focus:ring-[#1D6FD8]/30 cursor-pointer"
              >
                <option value="0 - 1 Years (Fresher)">0 - 1 Years (Fresher)</option>
                <option value="1 - 3 Years">1 - 3 Years</option>
                <option value="3 - 6 Years">3 - 6 Years</option>
                <option value="6 - 10 Years">6 - 10 Years</option>
                <option value="10 - 15 Years">10 - 15 Years</option>
                <option value="15+ Years">15+ Years</option>
              </select>
            </div>

            <div>
              <label htmlFor="qa-ctc" className="block text-[12px] font-semibold text-slate-700 mb-1">
                Expected CTC (₹)
              </label>
              <input
                id="qa-ctc"
                type="text"
                value={currentCtc}
                onChange={(e) => setCurrentCtc(e.target.value)}
                placeholder="e.g., ₹4.5 LPA"
                className="w-full h-10 px-3 rounded-lg border border-slate-200 text-[14px] focus:outline-none focus:ring-2 focus:ring-[#1D6FD8]/30 focus:border-[#1D6FD8]"
              />
            </div>

            <div>
              <label htmlFor="qa-notice" className="block text-[12px] font-semibold text-slate-700 mb-1">
                Notice Period
              </label>
              <select
                id="qa-notice"
                value={noticePeriod}
                onChange={(e) => setNoticePeriod(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-[13px] focus:outline-none focus:ring-2 focus:ring-[#1D6FD8]/30 cursor-pointer"
              >
                <option value="Immediate Joiner">Immediate Joiner</option>
                <option value="15 Days">15 Days</option>
                <option value="30 Days">30 Days</option>
                <option value="60 Days">60 Days</option>
                <option value="90 Days">90 Days</option>
              </select>
            </div>
          </div>

          {/* Resume PDF Upload */}
          <div>
            <span className="block text-[12px] font-semibold text-slate-700 mb-1">
              Upload Resume (PDF / DOC / DOCX, max 5 MB)
            </span>
            <label className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl border-2 border-dashed border-blue-200 bg-blue-50/40 hover:bg-blue-50/80 transition-colors cursor-pointer">
              <div className="flex items-center gap-3 min-w-0">
                <span className="h-9 w-9 rounded-lg bg-white text-[#1D6FD8] border border-blue-100 inline-flex items-center justify-center shrink-0">
                  {resumeFileName ? <FileText className="h-4 w-4 text-emerald-600" /> : <Upload className="h-4 w-4" />}
                </span>
                <div className="min-w-0">
                  <div className="text-[13px] font-semibold text-slate-800 truncate">
                    {resumeFileName || 'Click to upload Resume PDF'}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Saved securely in VCS Resume Bank · 100% Free
                  </div>
                </div>
              </div>
              <span className="text-[12px] font-semibold text-[#1D6FD8] whitespace-nowrap shrink-0">
                {resumeFileName ? 'Change' : 'Browse'}
              </span>
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={(e) => handleFileChange(e.target.files)}
                className="sr-only"
              />
            </label>
          </div>

          <div>
            <label htmlFor="qa-note" className="block text-[12px] font-semibold text-slate-700 mb-1">
              Short Note (Optional)
            </label>
            <textarea
              id="qa-note"
              rows={2}
              value={coverNote}
              onChange={(e) => setCoverNote(e.target.value)}
              placeholder="Briefly mention key skills (e.g., HPLC, IPQA, eCTD, USFDA audit experience)..."
              className="w-full p-3 rounded-lg border border-slate-200 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#1D6FD8]/30 focus:border-[#1D6FD8]"
            />
          </div>

          {/* Actions */}
          <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
            <button
              type="submit"
              className="flex-1 inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-[#1D6FD8] text-white text-[14px] font-semibold hover:bg-[#1558B0] transition-colors cursor-pointer"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>Submit Application (Free)</span>
            </button>
            <a
              href={buildWhatsAppApplyUrl(job)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-[#16A34A] text-white text-[14px] font-semibold hover:bg-[#15803D] transition-colors whitespace-nowrap"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>WhatsApp Apply</span>
            </a>
          </div>

          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[12px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <BadgeCheck className="h-3.5 w-3.5 text-[#1D6FD8]" aria-hidden="true" />
              100% Free for Job Seekers · {BRAND.name}
            </span>
            <button
              type="button"
              onClick={() => {
                onClose();
                onSwitchToCreateProfile();
              }}
              className="font-semibold text-[#1D6FD8] hover:underline cursor-pointer"
            >
              Want a full profile &amp; tracking? Create Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
