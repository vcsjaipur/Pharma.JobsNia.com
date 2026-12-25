import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Bell,
  BellRing,
  Bookmark,
  Briefcase,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  GraduationCap,
  Heart,
  IndianRupee,
  MapPin,
  MessageCircle,
  Pause,
  Play,
  Plus,
  Printer,
  RotateCcw,
  Send,
  Sparkles,
  Trash2,
  UserCheck,
} from 'lucide-react';
import {
  BRAND,
  PHARMA_DOMAINS,
  buildWhatsAppApplyUrl,
  formatSalaryDisplay,
  getCompanyDisplayLabel,
  type DomainName,
  type ExperienceBucket,
  type PharmaJob,
  type SalaryBucket,
} from '../data/jobs';
import { DOMAIN_COLOR_THEMES } from '../data/domainColors';
import type { CandidateAccount } from '../types/candidate';
import { triggerTextDownload, type PortalJobAlert } from '../types/portal';

export type CandidateToolTab =
  | 'resume-builder'
  | 'free-job-alerts'
  | 'job-follow'
  | 'job-suggest';

export interface JobFollowPrefs {
  domains: string[];
  locations: string[];
  companyTypes: string[];
}

interface CandidateToolsPageProps {
  initialTab: CandidateToolTab;
  jobs: PharmaJob[];
  savedIds: Set<string>;
  appliedIds: Set<string>;
  alerts: PortalJobAlert[];
  followPrefs: JobFollowPrefs;
  currentAccount: CandidateAccount | null;
  onTabChange: (tab: CandidateToolTab) => void;
  onBackHome: () => void;
  onToggleSave: (jobId: string) => void;
  onSelectJob: (job: PharmaJob) => void;
  onApplyJob: (job: PharmaJob) => void;
  onSaveAlert: (alert: PortalJobAlert) => void;
  onDeleteAlert: (alertId: string) => void;
  onToggleAlertActive: (alertId: string) => void;
  onUpdateFollowPrefs: (prefs: JobFollowPrefs) => void;
  onBrowseMatchingJobs: (params: { query?: string; domain?: string; location?: string; experience?: string }) => void;
}

interface ResumeExperience {
  id: string;
  role: string;
  company: string;
  duration: string;
  highlights: string;
}

interface ResumeDraft {
  template: 'navy' | 'teal' | 'indigo';
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  city: string;
  linkedinOrPortfolio: string;
  targetDomain: string;
  experienceLevel: string;
  summary: string;
  degree: string;
  college: string;
  gradYear: string;
  percentage: string;
  skills: string[];
  certifications: string;
  languages: string;
  experiences: ResumeExperience[];
}

const RESUME_DRAFT_KEY = 'vcs_resume_builder_draft_v1';

const PHARMA_LOCATIONS = [
  'Jaipur',
  'Baddi',
  'Hyderabad',
  'Mumbai',
  'Ahmedabad',
  'Bengaluru',
  'Pune',
  'Indore',
  'Vadodara',
  'Delhi NCR',
  'Pan India',
];

const EXPERIENCE_BUCKETS: ExperienceBucket[] = [
  '0-1 Years',
  '1-3 Years',
  '3-6 Years',
  '6-10 Years',
  '10-15 Years',
  '15+ Years',
];

const SALARY_BUCKETS: SalaryBucket[] = [
  'Up to ₹5 LPA',
  '₹5 - 12 LPA',
  '₹12 - 25 LPA',
  '₹25 - 50 LPA',
  '₹50+ LPA',
];

const EDUCATION_GROUPS = [
  'B.Pharm',
  'M.Pharm',
  'B.Sc / M.Sc',
  'D.Pharm',
  'MBA Pharma',
  'B.Tech / BE',
  'MBBS / MD',
  'Ph.D',
];

const COMPANY_TYPE_LABELS = [
  'Leading MNC Pharma Company',
  'Leading Indian Pharma Company',
  'Leading Formulation Company',
  'USFDA Approved Plant',
  'MNC Pharma - R&D Centre',
  'Leading API Manufacturer',
  'Leading Nutraceutical Company',
  'FSSAI & GMP Certified Plant',
];

const PHARMA_SKILL_PRESETS = [
  'cGMP / GMP',
  'HPLC',
  'GC',
  'QMS',
  'CAPA',
  'Change Control',
  'Validation',
  'eCTD / Dossier',
  'ANDA / CTD',
  'Argus Safety',
  'MedDRA',
  'ICSR Processing',
  'ICH-GCP',
  'OSD Manufacturing',
  'Injectables',
  'Aseptic Processing',
  'Microbiology',
  'Formulation R&D',
  'MR / Field Sales',
  'Product Management',
  'HVAC / Utility',
  'SAP / ERP',
  'FSSAI Compliance',
  'Nutraceutical Formulation',
  'Dietary Supplements',
  'Botanical Extracts',
];

const DEFAULT_RESUME_DRAFT: ResumeDraft = {
  template: 'navy',
  fullName: '',
  headline: 'B.Pharm Graduate | Quality Assurance & GMP Specialist',
  email: '',
  phone: '',
  city: 'Jaipur, Rajasthan',
  linkedinOrPortfolio: '',
  targetDomain: 'Quality Assurance',
  experienceLevel: '1-3 Years',
  summary:
    'Dedicated pharmaceutical professional with hands-on exposure to cGMP documentation, quality compliance, SOP handling, and audit readiness. Seeking a growth-oriented corporate role in a leading pharmaceutical organization.',
  degree: 'B.Pharm',
  college: '',
  gradYear: '2024',
  percentage: '',
  skills: ['cGMP / GMP', 'QMS', 'CAPA', 'Change Control'],
  certifications: 'cGMP & Good Documentation Practices (GDP) Workshop',
  languages: 'English, Hindi',
  experiences: [
    {
      id: 'exp-1',
      role: 'QA Officer / Trainee',
      company: 'Pharmaceutical Formulation Unit',
      duration: '2024 - Present',
      highlights: 'Reviewed Batch Manufacturing Records (BMR/BPR), supported line clearance, deviation logs, and internal GMP audit documentation.',
    },
  ],
};

function loadSavedDraft(): ResumeDraft {
  try {
    const raw = window.localStorage.getItem(RESUME_DRAFT_KEY);
    if (!raw) return DEFAULT_RESUME_DRAFT;
    const parsed = JSON.parse(raw) as Partial<ResumeDraft>;
    return {
      ...DEFAULT_RESUME_DRAFT,
      ...parsed,
      skills: Array.isArray(parsed.skills) ? parsed.skills : DEFAULT_RESUME_DRAFT.skills,
      experiences: Array.isArray(parsed.experiences) && parsed.experiences.length > 0
        ? parsed.experiences
        : DEFAULT_RESUME_DRAFT.experiences,
    };
  } catch {
    return DEFAULT_RESUME_DRAFT;
  }
}

function matchesLocation(jobLocation: string, target: string): boolean {
  if (!target || target === 'All Locations' || target === 'Pan India') return true;
  return jobLocation.toLowerCase().includes(target.toLowerCase());
}

const TAB_CONFIG: Array<{
  id: CandidateToolTab;
  label: string;
  shortDesc: string;
  icon: typeof FileText;
  accent: string;
  activeClass: string;
}> = [
  {
    id: 'resume-builder',
    label: 'Resume Builder',
    shortDesc: 'Free pharma CV + PDF export',
    icon: FileText,
    accent: 'from-blue-600 to-indigo-600',
    activeClass: 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-indigo-200/70',
  },
  {
    id: 'free-job-alerts',
    label: 'Free Job Alert',
    shortDesc: 'Email & WhatsApp alerts',
    icon: BellRing,
    accent: 'from-orange-500 to-rose-500',
    activeClass: 'bg-gradient-to-r from-orange-500 to-rose-500 text-white shadow-md shadow-rose-200/70',
  },
  {
    id: 'job-follow',
    label: 'Job Follow',
    shortDesc: 'Follow depts, cities & hubs',
    icon: Heart,
    accent: 'from-purple-600 to-pink-500',
    activeClass: 'bg-gradient-to-r from-purple-600 to-pink-500 text-white shadow-md shadow-purple-200/70',
  },
  {
    id: 'job-suggest',
    label: 'Job Suggest',
    shortDesc: 'Smart matches for your profile',
    icon: Sparkles,
    accent: 'from-emerald-600 to-teal-500',
    activeClass: 'bg-gradient-to-r from-emerald-600 to-teal-500 text-white shadow-md shadow-emerald-200/70',
  },
];

const TEMPLATE_STYLES = {
  navy: {
    headerBg: 'bg-gradient-to-r from-[#0F2A56] to-[#1D4ED8]',
    sectionTitle: 'text-[#0F2A56] border-[#1D6FD8]/40',
    chip: 'bg-blue-50 text-[#0F2A56] border-blue-200',
    label: 'Corporate Navy',
  },
  teal: {
    headerBg: 'bg-gradient-to-r from-[#0F5E61] to-[#0D9488]',
    sectionTitle: 'text-[#0F5E61] border-teal-400/50',
    chip: 'bg-teal-50 text-[#0F5E61] border-teal-200',
    label: 'Modern Teal Lab',
  },
  indigo: {
    headerBg: 'bg-gradient-to-r from-[#312E81] to-[#6D28D9]',
    sectionTitle: 'text-[#312E81] border-purple-400/50',
    chip: 'bg-purple-50 text-[#312E81] border-purple-200',
    label: 'Executive Indigo',
  },
} as const;

export function CandidateToolsPage({
  initialTab,
  jobs,
  savedIds,
  appliedIds,
  alerts,
  followPrefs,
  currentAccount,
  onTabChange,
  onBackHome,
  onToggleSave,
  onSelectJob,
  onApplyJob,
  onSaveAlert,
  onDeleteAlert,
  onToggleAlertActive,
  onUpdateFollowPrefs,
  onBrowseMatchingJobs,
}: CandidateToolsPageProps) {
  const [activeTab, setActiveTab] = useState<CandidateToolTab>(initialTab);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  };

  const switchTab = (tab: CandidateToolTab) => {
    setActiveTab(tab);
    onTabChange(tab);
  };

  // ---------------- RESUME BUILDER STATE ----------------
  const [draft, setDraft] = useState<ResumeDraft>(() => loadSavedDraft());
  const [customSkill, setCustomSkill] = useState('');

  useEffect(() => {
    try {
      window.localStorage.setItem(RESUME_DRAFT_KEY, JSON.stringify(draft));
    } catch {
      /* ignore quota */
    }
  }, [draft]);

  const updateDraft = <K extends keyof ResumeDraft>(key: K, value: ResumeDraft[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const toggleResumeSkill = (skill: string) => {
    setDraft((prev) => ({
      ...prev,
      skills: prev.skills.includes(skill)
        ? prev.skills.filter((s) => s !== skill)
        : [...prev.skills, skill],
    }));
  };

  const addCustomResumeSkill = () => {
    const cleaned = customSkill.trim();
    if (!cleaned) return;
    if (!draft.skills.includes(cleaned)) {
      updateDraft('skills', [...draft.skills, cleaned]);
    }
    setCustomSkill('');
  };

  const addExperienceRow = () => {
    updateDraft('experiences', [
      ...draft.experiences,
      {
        id: `exp-${Date.now()}`,
        role: '',
        company: '',
        duration: '',
        highlights: '',
      },
    ]);
  };

  const updateExperienceRow = (id: string, field: keyof ResumeExperience, value: string) => {
    updateDraft(
      'experiences',
      draft.experiences.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const removeExperienceRow = (id: string) => {
    updateDraft(
      'experiences',
      draft.experiences.length > 1 ? draft.experiences.filter((item) => item.id !== id) : draft.experiences
    );
  };

  const handleAutoFillProfile = () => {
    if (!currentAccount) {
      showToast('Sign in or create a free profile to auto-fill your saved details.');
      return;
    }
    const fd = currentAccount.formData;
    const expLabel =
      fd.professional.candidateType === 'Fresher'
        ? 'Fresher (0-1 Years)'
        : fd.professional.experienceYears
        ? `${fd.professional.experienceYears} Years`
        : '';
    setDraft((prev) => ({
      ...prev,
      fullName: currentAccount.fullName || prev.fullName,
      email: currentAccount.email || prev.email,
      phone: currentAccount.mobile || prev.phone,
      city: [fd.personal.city, fd.personal.state].filter(Boolean).join(', ') || prev.city,
      targetDomain: fd.preference.applyingForDomain || prev.targetDomain,
      experienceLevel: expLabel || prev.experienceLevel,
      degree: fd.education.highestQualification || prev.degree,
      college: fd.education.university || prev.college,
      gradYear: fd.education.yearOfPassing || prev.gradYear,
      percentage: fd.education.percentageOrCgpa || prev.percentage,
      skills: fd.professional.skills.length > 0 ? fd.professional.skills : prev.skills,
      certifications: fd.education.certifications.join(', ') || prev.certifications,
      languages: fd.professional.languages.length > 0 ? fd.professional.languages.join(', ') : prev.languages,
      summary: fd.declaration.coverNote.trim() || prev.summary,
    }));
    showToast('Profile details loaded into your pharma resume.');
  };

  const handleDownloadResumeTxt = () => {
    const lines = [
      (draft.fullName || 'YOUR NAME').toUpperCase(),
      draft.headline,
      [draft.phone, draft.email, draft.city, draft.linkedinOrPortfolio].filter(Boolean).join(' | '),
      '',
      'PROFILE SUMMARY',
      draft.summary,
      '',
      `TARGET DEPARTMENT: ${draft.targetDomain} (${draft.experienceLevel})`,
      '',
      'PHARMA SKILLS',
      draft.skills.join(', '),
      '',
      'EXPERIENCE',
      ...draft.experiences.flatMap((exp) => [
        `${exp.role || 'Role'} — ${exp.company || 'Company'} (${exp.duration || 'Duration'})`,
        exp.highlights,
        '',
      ]),
      'EDUCATION',
      `${draft.degree}${draft.college ? ` — ${draft.college}` : ''}${draft.gradYear ? ` (${draft.gradYear})` : ''}${draft.percentage ? ` | ${draft.percentage}` : ''}`,
      '',
      draft.certifications ? `CERTIFICATIONS: ${draft.certifications}` : '',
      draft.languages ? `LANGUAGES: ${draft.languages}` : '',
      '',
      `Created with ${BRAND.name} (${BRAND.brandSubtitle})`,
    ];
    const safeName = (draft.fullName || 'pharma-resume').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    triggerTextDownload(`${safeName}-vcs-cv.txt`, lines.filter(Boolean).join('\n'));
    showToast('Resume text file downloaded.');
  };

  const handlePrintPdf = () => {
    showToast('Choose "Save as PDF" in the print dialog for a clean A4 PDF.');
    window.setTimeout(() => window.print(), 250);
  };

  const activeTemplate = TEMPLATE_STYLES[draft.template];

  // ---------------- FREE JOB ALERT STATE ----------------
  const [alertName, setAlertName] = useState(currentAccount?.fullName ?? '');
  const [alertContact, setAlertContact] = useState(currentAccount?.email ?? '');
  const [alertChannel, setAlertChannel] = useState<'Email' | 'WhatsApp' | 'Both'>('WhatsApp');
  const [alertDomain, setAlertDomain] = useState<string>('Quality Assurance');
  const [alertLocation, setAlertLocation] = useState<string>('All Locations');
  const [alertExp, setAlertExp] = useState<string>('All Experience');
  const [alertSalary, setAlertSalary] = useState<string>('All Salaries');
  const [alertFrequency, setAlertFrequency] = useState<'Instant' | 'Daily' | 'Weekly'>('Instant');

  const countMatchingAlertJobs = (alert: Pick<PortalJobAlert, 'domain' | 'location' | 'experience' | 'salary'>) =>
    jobs.filter((job) => {
      if (alert.domain !== 'All Domains' && job.domain !== alert.domain) return false;
      if (!matchesLocation(job.location, alert.location)) return false;
      if (alert.experience !== 'All Experience' && job.experienceBucket !== alert.experience) return false;
      if (alert.salary !== 'All Salaries' && job.salaryBucket !== alert.salary) return false;
      return true;
    }).length;

  const previewAlertMatchCount = useMemo(
    () =>
      countMatchingAlertJobs({
        domain: alertDomain,
        location: alertLocation,
        experience: alertExp,
        salary: alertSalary,
      }),
    [jobs, alertDomain, alertLocation, alertExp, alertSalary]
  );

  const handleCreateFreeAlert = (event: FormEvent) => {
    event.preventDefault();
    if (!alertContact.trim()) {
      showToast('Please enter your Email ID or WhatsApp mobile number.');
      return;
    }
    const newAlert: PortalJobAlert = {
      id: `al-${Date.now()}`,
      domain: alertDomain,
      location: alertLocation,
      salary: alertSalary,
      experience: alertExp,
      active: true,
      createdAt: new Date().toISOString().slice(0, 10),
      contactName: alertName.trim() || 'Candidate',
      contactValue: alertContact.trim(),
      contactChannel: alertChannel,
      frequency: alertFrequency,
    };
    onSaveAlert(newAlert);
    showToast(`Free ${alertFrequency} job alert saved for ${alertDomain}!`);
    setAlertContact('');
  };

  const buildWhatsAppAlertUrl = () => {
    const msg = [
      `Namaste ${BRAND.name} Team,`,
      'Please activate my FREE Pharma Job Alert:',
      `Name: ${alertName.trim() || 'Candidate'}`,
      `Department: ${alertDomain}`,
      `Preferred Location: ${alertLocation}`,
      `Experience: ${alertExp}`,
      `Salary Expectation: ${alertSalary}`,
      `Frequency: ${alertFrequency}`,
      alertContact.trim() ? `Contact: ${alertContact.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');
    return `https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(msg)}`;
  };

  // ---------------- JOB FOLLOW LOGIC ----------------
  const toggleFollowItem = (key: keyof JobFollowPrefs, value: string) => {
    const current = followPrefs[key];
    const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
    onUpdateFollowPrefs({ ...followPrefs, [key]: next });
  };

  const totalFollowedCount =
    followPrefs.domains.length + followPrefs.locations.length + followPrefs.companyTypes.length;

  const followedFeedJobs = useMemo(() => {
    if (totalFollowedCount === 0) return [];
    return jobs.filter((job) => {
      const domainMatch = followPrefs.domains.includes(job.domain);
      const locMatch = followPrefs.locations.some((loc) => matchesLocation(job.location, loc));
      const companyMatch = followPrefs.companyTypes.includes(getCompanyDisplayLabel(job))
        || followPrefs.companyTypes.includes(job.companyType);
      return domainMatch || locMatch || companyMatch;
    });
  }, [jobs, followPrefs, totalFollowedCount]);

  // ---------------- JOB SUGGEST MATCHER ----------------
  const [suggestDomain, setSuggestDomain] = useState<string>(
    currentAccount?.formData.preference.applyingForDomain || 'All Domains'
  );
  const [suggestLocation, setSuggestLocation] = useState<string>('All Locations');
  const [suggestExp, setSuggestExp] = useState<string>('All Experience');
  const [suggestEdu, setSuggestEdu] = useState<string>('All Education');
  const [suggestSkills, setSuggestSkills] = useState<string[]>(['cGMP / GMP', 'QMS']);

  const toggleSuggestSkill = (skill: string) => {
    setSuggestSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const suggestedJobs = useMemo(() => {
    return jobs
      .map((job) => {
        let score = 0;
        const reasons: string[] = [];

        if (suggestDomain !== 'All Domains' && job.domain === suggestDomain) {
          score += 3;
          reasons.push(`Dept: ${DOMAIN_COLOR_THEMES[job.domain].label}`);
        }
        if (suggestLocation !== 'All Locations' && matchesLocation(job.location, suggestLocation)) {
          score += 2;
          reasons.push(`City: ${suggestLocation}`);
        }
        if (suggestExp !== 'All Experience') {
          if (job.experienceBucket === suggestExp) {
            score += 2;
            reasons.push(`Exp: ${suggestExp}`);
          } else if (suggestExp === '0-1 Years' && job.isFresher) {
            score += 2;
            reasons.push('Fresher Friendly');
          }
        }
        if (suggestEdu !== 'All Education') {
          const eduBlob = `${job.education} ${job.educationGroup}`.toLowerCase();
          if (eduBlob.includes(suggestEdu.split(' ')[0].toLowerCase())) {
            score += 2;
            reasons.push(`Qual: ${suggestEdu}`);
          }
        }
        const jobSkillsBlob = `${job.title} ${job.summary} ${job.skills.join(' ')}`.toLowerCase();
        const matchedSkills = suggestSkills.filter((sk) =>
          sk
            .toLowerCase()
            .split(/[\s/]+/)
            .filter((t) => t.length >= 2)
            .some((token) => jobSkillsBlob.includes(token))
        );
        if (matchedSkills.length > 0) {
          score += matchedSkills.length;
          reasons.push(...matchedSkills.slice(0, 2).map((s) => `Skill: ${s}`));
        }

        return { job, score, reasons };
      })
      .filter((entry) => entry.score > 0 || (
        suggestDomain === 'All Domains' &&
        suggestLocation === 'All Locations' &&
        suggestExp === 'All Experience' &&
        suggestEdu === 'All Education' &&
        suggestSkills.length === 0
      ))
      .sort((a, b) => b.score - a.score)
      .slice(0, 12);
  }, [jobs, suggestDomain, suggestLocation, suggestExp, suggestEdu, suggestSkills]);

  const renderJobCard = (job: PharmaJob, matchReasons?: string[]) => {
    const theme = DOMAIN_COLOR_THEMES[job.domain];
    const isSaved = savedIds.has(job.id);
    const isApplied = appliedIds.has(job.id);
    return (
      <article
        key={job.id}
        onClick={() => onSelectJob(job)}
        className={`${theme.jobCardBg} panorama-card rounded-2xl border ${theme.cardBorder} p-5 flex flex-col justify-between gap-3 cursor-pointer shadow-card`}
      >
        <div>
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold ${theme.badgeBg} ${theme.badgeText}`}>
                {theme.label}
              </span>
              {matchReasons && matchReasons.length > 0 && matchReasons.slice(0, 2).map((reason) => (
                <span
                  key={reason}
                  className="px-2 py-0.5 rounded-md bg-white/90 border border-emerald-200 text-[10.5px] font-semibold text-emerald-700"
                >
                  {reason}
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleSave(job.id);
              }}
              aria-label={isSaved ? 'Remove from saved jobs' : 'Save job'}
              className={`p-1.5 -m-1.5 rounded-lg transition-colors cursor-pointer ${
                isSaved ? 'text-[#1D6FD8] bg-white/95' : 'text-slate-500 hover:text-[#1D6FD8] hover:bg-white/80'
              }`}
            >
              <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-[#1D6FD8]' : ''}`} aria-hidden="true" />
            </button>
          </div>

          <h3 className="mt-2.5 font-display text-[16px] font-bold text-[#0F2A56] leading-snug line-clamp-2">
            {job.title}
          </h3>
          <p className="mt-1 text-[12.5px] font-medium text-slate-700 flex items-center gap-1.5">
            <Building2 className="h-3.5 w-3.5 text-slate-500 shrink-0" aria-hidden="true" />
            <span className="truncate">{getCompanyDisplayLabel(job)}</span>
          </p>

          <div className="mt-3 pt-2.5 border-t border-slate-900/10 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[12px] text-slate-700 tabular-nums">
            <span className="inline-flex items-center gap-1 font-medium">
              <MapPin className="h-3.5 w-3.5 text-slate-500 shrink-0" aria-hidden="true" />
              {job.location}
            </span>
            <span className="inline-flex items-center gap-1 font-medium">
              <Clock className="h-3.5 w-3.5 text-slate-500 shrink-0" aria-hidden="true" />
              {job.experience}
            </span>
            <span className="inline-flex items-center gap-0.5 font-bold text-emerald-800">
              <IndianRupee className="h-3.5 w-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
              {formatSalaryDisplay(job.salary).replace(/^₹\s*/, '')}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-900/10">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onApplyJob(job);
            }}
            className={`inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-xl text-[12.5px] font-semibold cursor-pointer whitespace-nowrap ${
              isApplied
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-gradient-to-r from-[#1D6FD8] to-indigo-600 text-white hover:brightness-105'
            }`}
          >
            {isApplied ? <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> : <Send className="h-3.5 w-3.5" aria-hidden="true" />}
            <span>{isApplied ? 'Applied' : 'Apply Now'}</span>
          </button>
          <a
            href={buildWhatsAppApplyUrl(job)}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-xl bg-gradient-to-r from-[#16A34A] to-teal-600 text-white text-[12.5px] font-semibold hover:brightness-105 whitespace-nowrap"
          >
            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>WhatsApp</span>
          </a>
        </div>
      </article>
    );
  };

  const inputCls =
    'w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-[13.5px] text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1D6FD8]/25 focus:border-[#1D6FD8]';

  return (
    <main className="bg-panorama-band min-h-[calc(100vh-140px)] pb-14">
      {/* Top Panoramic Header & Tab Switcher */}
      <section className="bg-panorama-hero border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-600 hover:text-[#1D6FD8] transition-colors mb-4 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Home</span>
          </button>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <p className="text-[12px] font-bold uppercase tracking-wider text-[#1D6FD8] mb-1">
                FREE CANDIDATE TOOLS · {BRAND.name}
              </p>
              <h1 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#0F2A56]">
                Smart Career Suite for Pharma Candidates
              </h1>
              <p className="mt-1.5 text-[14.5px] text-slate-600 max-w-2xl">
                100% Free tools — build an ATS-ready pharma CV, subscribe to free job alerts, follow departments &amp; cities, and get tailored job suggestions. No login required.
              </p>
            </div>
            <div className="text-[12.5px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-4 py-1.5 self-start lg:self-auto whitespace-nowrap">
              {jobs.length} Live Jobs in India · 100% Free
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3">
            {TAB_CONFIG.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => switchTab(tab.id)}
                  className={`rounded-2xl p-4 text-left transition-all cursor-pointer flex items-center gap-3 border ${
                    isActive
                      ? `${tab.activeClass} border-transparent`
                      : 'bg-white/90 border-slate-200/90 text-[#0F2A56] hover:border-[#1D6FD8]/40 hover:bg-white shadow-2xs'
                  }`}
                >
                  <span
                    className={`h-10 w-10 rounded-xl inline-flex items-center justify-center shrink-0 ${
                      isActive ? 'bg-white/20 text-white' : `bg-gradient-to-br ${tab.accent} text-white shadow-xs`
                    }`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-display text-[14.5px] font-bold leading-tight truncate">
                      {tab.label}
                    </span>
                    <span className={`block text-[11.5px] mt-0.5 truncate ${isActive ? 'text-white/90' : 'text-slate-500'}`}>
                      {tab.shortDesc}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8">
        {/* ================= TAB 1: FREE RESUME BUILDER ================= */}
        {activeTab === 'resume-builder' && (
          <div className="grid grid-cols-1 xl:grid-cols-[1.05fr_0.95fr] gap-6 items-start">
            {/* Editor Form */}
            <section className="bg-white rounded-3xl border border-slate-200/90 shadow-card p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#0F2A56]">
                    Pharma Resume Builder
                  </h2>
                  <p className="text-[12.5px] text-slate-500 mt-0.5">
                    Auto-saved locally on your device. Edit on the left, see your live CV on the right.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleAutoFillProfile}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 text-[#1D6FD8] border border-blue-200 text-[12px] font-semibold hover:bg-blue-100 cursor-pointer"
                  >
                    <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Fill From Profile</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDraft(DEFAULT_RESUME_DRAFT);
                      showToast('Resume reset to starter template.');
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-600 text-[12px] font-medium hover:bg-slate-200 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                </div>
              </div>

              {/* Template Picker */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[12px] font-semibold text-slate-600 mr-1">Color Theme:</span>
                {(['navy', 'teal', 'indigo'] as const).map((tpl) => (
                  <button
                    key={tpl}
                    type="button"
                    onClick={() => updateDraft('template', tpl)}
                    className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold border cursor-pointer transition-all ${
                      draft.template === tpl
                        ? 'bg-[#0F2A56] text-white border-[#0F2A56]'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {TEMPLATE_STYLES[tpl].label}
                  </button>
                ))}
              </div>

              {/* Personal Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <label className="space-y-1">
                  <span className="text-[12px] font-semibold text-slate-700">Full Name</span>
                  <input type="text" value={draft.fullName} onChange={(e) => updateDraft('fullName', e.target.value)} placeholder="e.g., Priya Sharma" className={inputCls} />
                </label>
                <label className="space-y-1">
                  <span className="text-[12px] font-semibold text-slate-700">Professional Headline</span>
                  <input type="text" value={draft.headline} onChange={(e) => updateDraft('headline', e.target.value)} placeholder="M.Pharm | QA Executive" className={inputCls} />
                </label>
                <label className="space-y-1">
                  <span className="text-[12px] font-semibold text-slate-700">Email ID</span>
                  <input type="email" value={draft.email} onChange={(e) => updateDraft('email', e.target.value)} placeholder="you@example.com" className={inputCls} />
                </label>
                <label className="space-y-1">
                  <span className="text-[12px] font-semibold text-slate-700">Mobile / WhatsApp</span>
                  <input type="tel" value={draft.phone} onChange={(e) => updateDraft('phone', e.target.value)} placeholder="+91 98XXXXXXXX" className={inputCls} />
                </label>
                <label className="space-y-1">
                  <span className="text-[12px] font-semibold text-slate-700">City &amp; State</span>
                  <input type="text" value={draft.city} onChange={(e) => updateDraft('city', e.target.value)} placeholder="Jaipur, Rajasthan" className={inputCls} />
                </label>
                <label className="space-y-1">
                  <span className="text-[12px] font-semibold text-slate-700">LinkedIn / Portfolio (Optional)</span>
                  <input type="text" value={draft.linkedinOrPortfolio} onChange={(e) => updateDraft('linkedinOrPortfolio', e.target.value)} placeholder="linkedin.com/in/yourname" className={inputCls} />
                </label>
                <label className="space-y-1">
                  <span className="text-[12px] font-semibold text-slate-700">Target Department</span>
                  <select value={draft.targetDomain} onChange={(e) => updateDraft('targetDomain', e.target.value)} className={inputCls}>
                    {PHARMA_DOMAINS.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-[12px] font-semibold text-slate-700">Experience Level</span>
                  <select value={draft.experienceLevel} onChange={(e) => updateDraft('experienceLevel', e.target.value)} className={inputCls}>
                    <option value="Fresher (0-1 Years)">Fresher (0-1 Years)</option>
                    {EXPERIENCE_BUCKETS.map((exp) => (
                      <option key={exp} value={exp}>{exp}</option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="block space-y-1">
                <span className="text-[12px] font-semibold text-slate-700">Career Objective / Summary</span>
                <textarea
                  rows={3}
                  value={draft.summary}
                  onChange={(e) => updateDraft('summary', e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-200 bg-white text-[13.5px] text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1D6FD8]/25 focus:border-[#1D6FD8]"
                />
              </label>

              {/* Education */}
              <div className="pt-2 border-t border-slate-100 space-y-3">
                <h3 className="font-display text-[14.5px] font-bold text-[#0F2A56] flex items-center gap-1.5">
                  <GraduationCap className="h-4 w-4 text-[#1D6FD8]" aria-hidden="true" /> Education
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="space-y-1">
                    <span className="text-[12px] font-semibold text-slate-700">Degree</span>
                    <input type="text" value={draft.degree} onChange={(e) => updateDraft('degree', e.target.value)} placeholder="B.Pharm / M.Pharm" className={inputCls} />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[12px] font-semibold text-slate-700">College / University</span>
                    <input type="text" value={draft.college} onChange={(e) => updateDraft('college', e.target.value)} placeholder="College Name, City" className={inputCls} />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[12px] font-semibold text-slate-700">Passing Year</span>
                    <input type="text" value={draft.gradYear} onChange={(e) => updateDraft('gradYear', e.target.value)} placeholder="2024" className={inputCls} />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[12px] font-semibold text-slate-700">Percentage / CGPA</span>
                    <input type="text" value={draft.percentage} onChange={(e) => updateDraft('percentage', e.target.value)} placeholder="e.g., 78% / 8.2 CGPA" className={inputCls} />
                  </label>
                </div>
              </div>

              {/* Experience */}
              <div className="pt-2 border-t border-slate-100 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-[14.5px] font-bold text-[#0F2A56] flex items-center gap-1.5">
                    <Briefcase className="h-4 w-4 text-orange-500" aria-hidden="true" /> Experience / Training
                  </h3>
                  <button
                    type="button"
                    onClick={addExperienceRow}
                    className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#1D6FD8] hover:underline cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add Role
                  </button>
                </div>
                {draft.experiences.map((exp, idx) => (
                  <div key={exp.id} className="rounded-xl bg-slate-50/90 border border-slate-200/80 p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11.5px] font-bold text-slate-500 uppercase">Role #{idx + 1}</span>
                      {draft.experiences.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeExperienceRow(exp.id)}
                          className="text-rose-600 hover:text-rose-700 cursor-pointer"
                          aria-label="Remove experience entry"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <input type="text" value={exp.role} onChange={(e) => updateExperienceRow(exp.id, 'role', e.target.value)} placeholder="Job Title" className={inputCls} />
                      <input type="text" value={exp.company} onChange={(e) => updateExperienceRow(exp.id, 'company', e.target.value)} placeholder="Company Type / Name" className={inputCls} />
                      <input type="text" value={exp.duration} onChange={(e) => updateExperienceRow(exp.id, 'duration', e.target.value)} placeholder="2023 - Present" className={inputCls} />
                    </div>
                    <textarea
                      rows={2}
                      value={exp.highlights}
                      onChange={(e) => updateExperienceRow(exp.id, 'highlights', e.target.value)}
                      placeholder="Key duties: BMR review, HPLC analysis, audit compliance, territory growth..."
                      className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-[13px] text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1D6FD8]/25"
                    />
                  </div>
                ))}
              </div>

              {/* Pharma Skills */}
              <div className="pt-2 border-t border-slate-100 space-y-2.5">
                <h3 className="font-display text-[14.5px] font-bold text-[#0F2A56]">
                  Key Pharma Skills
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {PHARMA_SKILL_PRESETS.map((skill) => {
                    const selected = draft.skills.includes(skill);
                    return (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => toggleResumeSkill(skill)}
                        className={`px-2.5 py-1 rounded-lg text-[11.5px] font-semibold border transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#1D6FD8] text-white border-[#1D6FD8]'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-blue-300'
                        }`}
                      >
                        {selected && <Check className="h-3 w-3 inline mr-1" aria-hidden="true" />}
                        {skill}
                      </button>
                    );
                  })}
                </div>
                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={customSkill}
                    onChange={(e) => setCustomSkill(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addCustomResumeSkill();
                      }
                    }}
                    placeholder="Add custom skill (e.g., Empower 3, TrackWise)..."
                    className={inputCls}
                  />
                  <button
                    type="button"
                    onClick={addCustomResumeSkill}
                    className="px-4 rounded-xl bg-slate-900 text-white text-[13px] font-semibold hover:bg-slate-800 cursor-pointer shrink-0"
                  >
                    Add
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2 border-t border-slate-100">
                <label className="space-y-1">
                  <span className="text-[12px] font-semibold text-slate-700">Certifications</span>
                  <input type="text" value={draft.certifications} onChange={(e) => updateDraft('certifications', e.target.value)} placeholder="GDP, cGMP, ICH-GCP..." className={inputCls} />
                </label>
                <label className="space-y-1">
                  <span className="text-[12px] font-semibold text-slate-700">Languages Known</span>
                  <input type="text" value={draft.languages} onChange={(e) => updateDraft('languages', e.target.value)} placeholder="English, Hindi" className={inputCls} />
                </label>
              </div>
            </section>

            {/* Live A4 Preview */}
            <section className="space-y-3 xl:sticky xl:top-24">
              <div className="flex flex-wrap items-center justify-between gap-2 bg-white rounded-2xl border border-slate-200 p-3 shadow-xs">
                <span className="text-[12.5px] font-bold text-[#0F2A56] px-2">
                  Live A4 Resume Preview
                </span>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadResumeTxt}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-[12.5px] font-semibold cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Download .TXT</span>
                  </button>
                  <button
                    type="button"
                    onClick={handlePrintPdf}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#1D6FD8] to-indigo-600 text-white text-[12.5px] font-semibold hover:brightness-105 cursor-pointer shadow-sm"
                  >
                    <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Download PDF / Print</span>
                  </button>
                </div>
              </div>

              <div className="resume-print-sheet bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden">
                <div className={`${activeTemplate.headerBg} text-white px-7 py-6`}>
                  <h2 className="font-display text-2xl sm:text-[26px] font-extrabold tracking-tight leading-tight">
                    {draft.fullName || 'Your Full Name'}
                  </h2>
                  <p className="mt-1 text-[13.5px] text-white/90 font-medium">
                    {draft.headline || `${draft.targetDomain} Professional`}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-white/85">
                    {draft.phone && <span>{draft.phone}</span>}
                    {draft.email && <span>{draft.email}</span>}
                    {draft.city && <span>{draft.city}</span>}
                    {draft.linkedinOrPortfolio && <span>{draft.linkedinOrPortfolio}</span>}
                    {!draft.phone && !draft.email && <span>Add your mobile &amp; email on the left</span>}
                  </div>
                </div>

                <div className="p-7 space-y-5 text-[13px] text-slate-700 leading-relaxed">
                  {draft.summary.trim() && (
                    <div>
                      <h3 className={`font-display text-[12px] font-extrabold uppercase tracking-wider pb-1 border-b ${activeTemplate.sectionTitle}`}>
                        Professional Summary
                      </h3>
                      <p className="mt-2">{draft.summary}</p>
                    </div>
                  )}

                  <div>
                    <h3 className={`font-display text-[12px] font-extrabold uppercase tracking-wider pb-1 border-b ${activeTemplate.sectionTitle}`}>
                      Target Role &amp; Skills
                    </h3>
                    <p className="mt-2 text-[12.5px] font-semibold text-slate-800">
                      {draft.targetDomain} · {draft.experienceLevel}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {draft.skills.map((skill) => (
                        <span key={skill} className={`px-2.5 py-0.5 rounded-md border text-[11.5px] font-semibold ${activeTemplate.chip}`}>
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className={`font-display text-[12px] font-extrabold uppercase tracking-wider pb-1 border-b ${activeTemplate.sectionTitle}`}>
                      Experience &amp; Training
                    </h3>
                    <div className="mt-2.5 space-y-3">
                      {draft.experiences.map((exp) => (
                        <div key={exp.id}>
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <div className="font-bold text-slate-900">
                              {exp.role || 'Role / Position'}
                              {exp.company ? ` — ${exp.company}` : ''}
                            </div>
                            <span className="text-[11.5px] font-semibold text-slate-500">
                              {exp.duration}
                            </span>
                          </div>
                          {exp.highlights && (
                            <p className="mt-1 text-[12.5px] text-slate-600">{exp.highlights}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className={`font-display text-[12px] font-extrabold uppercase tracking-wider pb-1 border-b ${activeTemplate.sectionTitle}`}>
                      Education
                    </h3>
                    <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
                      <div>
                        <span className="font-bold text-slate-900">{draft.degree || 'B.Pharm / M.Pharm'}</span>
                        {draft.college && <span className="text-slate-600"> — {draft.college}</span>}
                      </div>
                      <span className="text-[11.5px] font-semibold text-slate-500">
                        {[draft.gradYear, draft.percentage].filter(Boolean).join(' · ')}
                      </span>
                    </div>
                  </div>

                  {(draft.certifications || draft.languages) && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                      {draft.certifications && (
                        <div>
                          <h3 className={`font-display text-[12px] font-extrabold uppercase tracking-wider pb-1 border-b ${activeTemplate.sectionTitle}`}>
                            Certifications
                          </h3>
                          <p className="mt-2 text-[12.5px]">{draft.certifications}</p>
                        </div>
                      )}
                      {draft.languages && (
                        <div>
                          <h3 className={`font-display text-[12px] font-extrabold uppercase tracking-wider pb-1 border-b ${activeTemplate.sectionTitle}`}>
                            Languages
                          </h3>
                          <p className="mt-2 text-[12.5px]">{draft.languages}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </section>
          </div>
        )}

        {/* ================= TAB 2: FREE JOB ALERT ================= */}
        {activeTab === 'free-job-alerts' && (
          <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-6 items-start">
            <form
              onSubmit={handleCreateFreeAlert}
              className="bg-white rounded-3xl border border-slate-200/90 shadow-card p-6 space-y-5"
            >
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold uppercase tracking-wider text-orange-600 mb-1">
                  <BellRing className="h-3.5 w-3.5" aria-hidden="true" /> 100% Free · No Login Required
                </span>
                <h2 className="font-display text-2xl font-bold text-[#0F2A56]">
                  Create Free Pharma Job Alert
                </h2>
                <p className="mt-1 text-[13.5px] text-slate-600">
                  Receive instant alerts matching your department, city, experience &amp; expected salary via Email or WhatsApp.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <label className="space-y-1">
                  <span className="text-[12px] font-semibold text-slate-700">Your Name</span>
                  <input type="text" value={alertName} onChange={(e) => setAlertName(e.target.value)} placeholder="e.g., Rahul Verma" className={inputCls} />
                </label>
                <label className="space-y-1">
                  <span className="text-[12px] font-semibold text-slate-700">Email or WhatsApp Number *</span>
                  <input type="text" required value={alertContact} onChange={(e) => setAlertContact(e.target.value)} placeholder="email@domain.com or 98XXXXXXXX" className={inputCls} />
                </label>
                <label className="space-y-1">
                  <span className="text-[12px] font-semibold text-slate-700">Department</span>
                  <select value={alertDomain} onChange={(e) => setAlertDomain(e.target.value)} className={inputCls}>
                    <option value="All Domains">All Departments</option>
                    {PHARMA_DOMAINS.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-[12px] font-semibold text-slate-700">Preferred Location</span>
                  <select value={alertLocation} onChange={(e) => setAlertLocation(e.target.value)} className={inputCls}>
                    <option value="All Locations">All India (Any City)</option>
                    {PHARMA_LOCATIONS.map((loc) => (
                      <option key={loc} value={loc}>{loc}</option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-[12px] font-semibold text-slate-700">Experience</span>
                  <select value={alertExp} onChange={(e) => setAlertExp(e.target.value)} className={inputCls}>
                    <option value="All Experience">Any Experience</option>
                    {EXPERIENCE_BUCKETS.map((exp) => (
                      <option key={exp} value={exp}>{exp}</option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-[12px] font-semibold text-slate-700">Salary Band</span>
                  <select value={alertSalary} onChange={(e) => setAlertSalary(e.target.value)} className={inputCls}>
                    <option value="All Salaries">Any Salary</option>
                    {SALARY_BUCKETS.map((sal) => (
                      <option key={sal} value={sal}>{sal}</option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-[12px] font-semibold text-slate-700">Alert Channel</span>
                  <select value={alertChannel} onChange={(e) => setAlertChannel(e.target.value as 'Email' | 'WhatsApp' | 'Both')} className={inputCls}>
                    <option value="WhatsApp">WhatsApp Alert</option>
                    <option value="Email">Email Alert</option>
                    <option value="Both">Both WhatsApp &amp; Email</option>
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-[12px] font-semibold text-slate-700">Frequency</span>
                  <select value={alertFrequency} onChange={(e) => setAlertFrequency(e.target.value as 'Instant' | 'Daily' | 'Weekly')} className={inputCls}>
                    <option value="Instant">Instant (As Posted)</option>
                    <option value="Daily">Daily Digest</option>
                    <option value="Weekly">Weekly Digest</option>
                  </select>
                </label>
              </div>

              <div className="rounded-xl bg-blue-50 border border-blue-200 px-4 py-3 flex items-center justify-between gap-3">
                <span className="text-[13px] font-medium text-[#0F2A56]">
                  Live jobs matching this alert right now:
                </span>
                <span className="text-[14px] font-extrabold text-[#1D6FD8] tabular-nums">
                  {previewAlertMatchCount} Jobs
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="submit"
                  className="h-11 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 text-white text-[13.5px] font-bold hover:brightness-105 transition-all cursor-pointer inline-flex items-center justify-center gap-2 shadow-sm"
                >
                  <Bell className="h-4 w-4" aria-hidden="true" />
                  <span>Activate Free Job Alert</span>
                </button>
                <a
                  href={buildWhatsAppAlertUrl()}
                  target="_blank"
                  rel="noreferrer"
                  className="h-11 rounded-xl bg-gradient-to-r from-[#16A34A] to-teal-600 text-white text-[13.5px] font-bold hover:brightness-105 transition-all inline-flex items-center justify-center gap-2 shadow-sm"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Get Alerts on WhatsApp</span>
                </a>
              </div>
            </form>

            {/* Saved Free Job Alerts */}
            <section className="space-y-4">
              <div className="bg-white rounded-3xl border border-slate-200/90 shadow-card p-6">
                <h3 className="font-display text-lg font-bold text-[#0F2A56] mb-1">
                  Your Active Free Job Alerts ({alerts.length})
                </h3>
                <p className="text-[12.5px] text-slate-500 mb-4">
                  Manage your alerts anytime — pause, view matching jobs, or remove them.
                </p>

                {alerts.length === 0 ? (
                  <div className="rounded-xl bg-slate-50 border border-dashed border-slate-200 p-6 text-center text-[13px] text-slate-500">
                    No job alerts yet. Create your first free alert on the left!
                  </div>
                ) : (
                  <div className="space-y-3">
                    {alerts.map((alert) => {
                      const matches = countMatchingAlertJobs(alert);
                      return (
                        <div
                          key={alert.id}
                          className={`rounded-2xl border p-4 space-y-2.5 transition-colors ${
                            alert.active ? 'bg-orange-50/50 border-orange-200' : 'bg-slate-50 border-slate-200 opacity-75'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="font-display text-[14.5px] font-bold text-[#0F2A56]">
                                {alert.domain}
                              </div>
                              <div className="text-[12px] text-slate-600 mt-0.5">
                                {alert.location} · {alert.experience} · {alert.salary}
                              </div>
                              {alert.contactValue && (
                                <div className="text-[11.5px] font-medium text-slate-500 mt-1">
                                  {alert.contactChannel || 'Alert'} ({alert.frequency || 'Instant'}): {alert.contactValue}
                                </div>
                              )}
                            </div>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[11px] font-bold shrink-0 ${
                                alert.active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'
                              }`}
                            >
                              {alert.active ? 'Active' : 'Paused'}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/70">
                            <button
                              type="button"
                              onClick={() =>
                                onBrowseMatchingJobs({
                                  domain: alert.domain,
                                  location: alert.location,
                                  experience: alert.experience,
                                })
                              }
                              className="text-[12px] font-bold text-[#1D6FD8] hover:underline cursor-pointer tabular-nums"
                            >
                              View {matches} matching jobs →
                            </button>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => onToggleAlertActive(alert.id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[11.5px] font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                              >
                                {alert.active ? <Pause className="h-3 w-3" aria-hidden="true" /> : <Play className="h-3 w-3" aria-hidden="true" />}
                                <span>{alert.active ? 'Pause' : 'Resume'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteAlert(alert.id);
                                  showToast('Job alert removed.');
                                }}
                                className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                                aria-label="Delete alert"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>
          </div>
        )}

        {/* ================= TAB 3: JOB FOLLOW ================= */}
        {activeTab === 'job-follow' && (
          <div className="space-y-6">
            <section className="bg-white rounded-3xl border border-slate-200/90 shadow-card p-6 space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold uppercase tracking-wider text-purple-700 mb-1">
                    <Heart className="h-3.5 w-3.5" aria-hidden="true" /> Personalized Feed
                  </span>
                  <h2 className="font-display text-2xl font-bold text-[#0F2A56]">
                    Follow Departments, Cities &amp; Pharma Companies
                  </h2>
                  <p className="mt-1 text-[13.5px] text-slate-600">
                    Tap to follow your favourite pharma departments, cities, or employer types. Your feed updates instantly below.
                  </p>
                </div>
                <div className="px-4 py-2 rounded-xl bg-purple-50 border border-purple-200 text-[13px] font-bold text-purple-800 tabular-nums">
                  Following {totalFollowedCount} · {followedFeedJobs.length} Live Jobs
                </div>
              </div>

              <div className="space-y-2.5">
                <h3 className="text-[12.5px] font-bold uppercase tracking-wider text-slate-500">
                  Pharma Departments
                </h3>
                <div className="flex flex-wrap gap-2">
                  {PHARMA_DOMAINS.map((domain: DomainName) => {
                    const active = followPrefs.domains.includes(domain);
                    const theme = DOMAIN_COLOR_THEMES[domain];
                    return (
                      <button
                        key={domain}
                        type="button"
                        onClick={() => toggleFollowItem('domains', domain)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-[12.5px] font-semibold transition-all cursor-pointer ${
                          active
                            ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white border-transparent shadow-xs'
                            : `${theme.jobCardBg} ${theme.cardBorder} text-[#0F2A56] hover:border-purple-400`
                        }`}
                      >
                        <Heart className={`h-3.5 w-3.5 ${active ? 'fill-white' : ''}`} aria-hidden="true" />
                        <span>{domain}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2.5 pt-4 border-t border-slate-100">
                <h3 className="text-[12.5px] font-bold uppercase tracking-wider text-slate-500">
                  Indian Pharma Cities
                </h3>
                <div className="flex flex-wrap gap-2">
                  {PHARMA_LOCATIONS.map((city) => {
                    const active = followPrefs.locations.includes(city);
                    return (
                      <button
                        key={city}
                        type="button"
                        onClick={() => toggleFollowItem('locations', city)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border text-[12.5px] font-semibold transition-all cursor-pointer ${
                          active
                            ? 'bg-gradient-to-r from-orange-500 to-rose-500 text-white border-transparent shadow-xs'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-orange-300'
                        }`}
                      >
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{city}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2.5 pt-4 border-t border-slate-100">
                <h3 className="text-[12.5px] font-bold uppercase tracking-wider text-slate-500">
                  Employer Types
                </h3>
                <div className="flex flex-wrap gap-2">
                  {COMPANY_TYPE_LABELS.map((ct) => {
                    const active = followPrefs.companyTypes.includes(ct);
                    return (
                      <button
                        key={ct}
                        type="button"
                        onClick={() => toggleFollowItem('companyTypes', ct)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border text-[12.5px] font-semibold transition-all cursor-pointer ${
                          active
                            ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white border-transparent shadow-xs'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-blue-300'
                        }`}
                      >
                        <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{ct}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            <section className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-xl font-bold text-[#0F2A56]">
                  Your Followed Jobs Feed ({followedFeedJobs.length})
                </h3>
                {totalFollowedCount > 0 && (
                  <button
                    type="button"
                    onClick={() => onUpdateFollowPrefs({ domains: [], locations: [], companyTypes: [] })}
                    className="text-[12.5px] font-semibold text-rose-600 hover:underline cursor-pointer"
                  >
                    Clear All Follows
                  </button>
                )}
              </div>

              {followedFeedJobs.length === 0 ? (
                <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center space-y-2">
                  <Heart className="h-8 w-8 text-purple-400 mx-auto" aria-hidden="true" />
                  <p className="font-display text-[16px] font-bold text-[#0F2A56]">
                    Start following a department or city above
                  </p>
                  <p className="text-[13.5px] text-slate-500">
                    All live matching corporate pharma openings will appear here automatically.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {followedFeedJobs.map((job) => renderJobCard(job))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* ================= TAB 4: JOB SUGGEST FOR CANDIDATES ================= */}
        {activeTab === 'job-suggest' && (
          <div className="space-y-6">
            <section className="bg-white rounded-3xl border border-slate-200/90 shadow-card p-6 space-y-5">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold uppercase tracking-wider text-emerald-700 mb-1">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> Matched From {jobs.length} Live Jobs
                </span>
                <h2 className="font-display text-2xl font-bold text-[#0F2A56]">
                  Job Suggestions For Your Profile
                </h2>
                <p className="mt-1 text-[13.5px] text-slate-600">
                  Pick your qualification, department, experience, city, and key skills to see the best matching pharmaceutical roles ranked instantly.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                <label className="space-y-1">
                  <span className="text-[12px] font-semibold text-slate-700">Preferred Department</span>
                  <select value={suggestDomain} onChange={(e) => setSuggestDomain(e.target.value)} className={inputCls}>
                    <option value="All Domains">All Departments</option>
                    {PHARMA_DOMAINS.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-[12px] font-semibold text-slate-700">Preferred City</span>
                  <select value={suggestLocation} onChange={(e) => setSuggestLocation(e.target.value)} className={inputCls}>
                    <option value="All Locations">All India (Any City)</option>
                    {PHARMA_LOCATIONS.map((loc) => (
                      <option key={loc} value={loc}>{loc}</option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-[12px] font-semibold text-slate-700">Your Experience</span>
                  <select value={suggestExp} onChange={(e) => setSuggestExp(e.target.value)} className={inputCls}>
                    <option value="All Experience">Any Experience</option>
                    {EXPERIENCE_BUCKETS.map((exp) => (
                      <option key={exp} value={exp}>{exp}</option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-[12px] font-semibold text-slate-700">Qualification</span>
                  <select value={suggestEdu} onChange={(e) => setSuggestEdu(e.target.value)} className={inputCls}>
                    <option value="All Education">Any Qualification</option>
                    {EDUCATION_GROUPS.map((edu) => (
                      <option key={edu} value={edu}>{edu}</option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="space-y-2">
                <span className="text-[12px] font-semibold text-slate-700 block">Select Your Key Pharma Skills</span>
                <div className="flex flex-wrap gap-1.5">
                  {PHARMA_SKILL_PRESETS.slice(0, 16).map((skill) => {
                    const active = suggestSkills.includes(skill);
                    return (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => toggleSuggestSkill(skill)}
                        className={`px-3 py-1 rounded-lg border text-[12px] font-semibold cursor-pointer transition-colors ${
                          active
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-emerald-50/60 text-emerald-900 border-emerald-200 hover:border-emerald-400'
                        }`}
                      >
                        {active && <Check className="h-3 w-3 inline mr-1" aria-hidden="true" />}
                        {skill}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-xl font-bold text-[#0F2A56]">
                  Top Suggested Pharma Jobs ({suggestedJobs.length})
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setSuggestDomain('All Domains');
                    setSuggestLocation('All Locations');
                    setSuggestExp('All Experience');
                    setSuggestEdu('All Education');
                    setSuggestSkills([]);
                  }}
                  className="text-[12.5px] font-semibold text-[#1D6FD8] hover:underline cursor-pointer"
                >
                  Reset Preferences
                </button>
              </div>

              {suggestedJobs.length === 0 ? (
                <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center text-[14px] text-slate-500">
                  No direct matches for that combination. Try broadening the city or department filter.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {suggestedJobs.map(({ job, reasons }) => renderJobCard(job, reasons))}
                </div>
              )}
            </section>
          </div>
        )}
      </div>

      {/* Inline subtle toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 rounded-xl bg-[#0F2A56] text-white px-4 py-3 text-[13px] font-semibold shadow-2xl flex items-center gap-2 animate-modal-in"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
          <span>{toast}</span>
        </div>
      )}
    </main>
  );
}
