import { useEffect } from 'react';
import { BadgeCheck, Mail, MapPin, MessageCircle, Phone, X } from 'lucide-react';
import { BRAND, buildWhatsAppGeneralUrl } from '../data/jobs';
import type { InfoTopic } from './Header';

interface InfoModalProps {
  topic: InfoTopic | null;
  onClose: () => void;
  onExploreJobs: () => void;
}

const TOPIC_CONTENT: Record<InfoTopic, { title: string; subtitle: string; body: string[]; actionLabel: string; mailSubject: string }> = {
  'post-job': {
    title: 'Post a Corporate Pharma Job',
    subtitle: 'For Verified Employers — Leading Pharma Companies across India',
    body: [
      'Share your corporate hiring requirement with VCS Pharma Jobs to reach qualified pharmaceutical candidates across Jaipur, Baddi, Hyderabad, Mumbai, Ahmedabad, and Pan India.',
      'We screen and verify every role before publishing so job seekers receive only genuine corporate openings.',
      'Send your Job Description (JD) to Info@vardhmanconsultancy.com or call/WhatsApp our hiring desk on 9462789111.',
    ],
    actionLabel: 'Email JD to VCS',
    mailSubject: 'Employer Inquiry — Post a Pharma Job',
  },
  'create-profile': {
    title: 'Create Your Free Pharma Profile',
    subtitle: '100% Free For Job Seekers — Zero Charges, Ever',
    body: [
      'Browse and apply with no login required, or create a free profile to track applications, save jobs, and receive personalised pharma job alerts.',
      'Your CV stays securely stored in the VCS Resume Bank and is shared only with genuine pharmaceutical employers.',
    ],
    actionLabel: 'Send Resume via Email',
    mailSubject: 'Pharma Candidate Profile — Resume Submission',
  },
  'talent-search': {
    title: 'Request Manpower & Bulk Hiring',
    subtitle: 'Pre-screened pharma talent from Fresher to Leadership',
    body: [
      'Partner with VCS Pharma Jobs (by Vardhman Consultancy Services, Since 2012) for confidential leadership mandates, plant commissioning teams, bulk hiring drives, QA/QC specialists, Regulatory, Clinical, R&D, and Sales roles.',
      'Headed by Vikas Jain in Vaishali Nagar, Jaipur, serving pharmaceutical companies across India.',
    ],
    actionLabel: 'Request Manpower',
    mailSubject: 'Corporate Manpower Request — VCS Pharma Jobs',
  },
  industries: {
    title: 'Dedicated Solely to Pharmaceuticals',
    subtitle: 'All Core Corporate Pharma Departments',
    body: [
      'We focus 100% on the Pharmaceutical Industry — R&D, QC, QA, Production & Manufacturing, Regulatory Affairs, Sales & Marketing, Clinical Research, Pharmacovigilance, Medical Affairs, and Supply Chain & Plant Engineering.',
    ],
    actionLabel: 'Contact Industry Desk',
    mailSubject: 'Pharma Industry Hiring Inquiry',
  },
  resources: {
    title: 'Pharma Career Resources',
    subtitle: 'Practical guidance for Pharma Job Seekers',
    body: [
      'Highlight regulatory exposure (USFDA, EU-GMP, MHRA, WHO-GMP), instrument/software fluency (HPLC, Empower 3, Argus, eCTD, LIMS), and dosage-form experience clearly on page 1 of your resume.',
      'Keep your contact details, current CTC, notice period, and preferred locations updated when applying.',
    ],
    actionLabel: 'Ask Our Career Desk',
    mailSubject: 'Pharma Career Guidance Request',
  },
  about: {
    title: 'About VCS Pharma Jobs',
    subtitle: BRAND.brandSubtitle,
    body: [
      BRAND.trustLine,
      'VCS Pharma Jobs is dedicated exclusively to verified corporate recruitment for the pharmaceutical industry across India.',
    ],
    actionLabel: 'Connect with VCS',
    mailSubject: 'About VCS Pharma Jobs — Inquiry',
  },
  contact: {
    title: 'Contact VCS Pharma Jobs',
    subtitle: BRAND.address,
    body: [
      'Email your resume or corporate hiring requirement anytime to Info@vardhmanconsultancy.com.',
      'For quick assistance regarding any pharma job, call or WhatsApp us on 9462789111.',
    ],
    actionLabel: 'Send Email Now',
    mailSubject: 'Inquiry — VCS Pharma Jobs',
  },
  'why-jobsnath': {
    title: 'Why VCS Pharma Jobs',
    subtitle: BRAND.brandSubtitle,
    body: [
      'Unlike general job portals, VCS Pharma Jobs focuses 100% on corporate pharmaceutical careers.',
      'Apply without login, zero charges for job seekers, and fresher-to-leadership coverage across India.',
    ],
    actionLabel: 'Contact VCS Team',
    mailSubject: 'Inquiry — Why VCS Pharma Jobs',
  },
};

export function InfoModal({ topic, onClose, onExploreJobs }: InfoModalProps) {
  useEffect(() => {
    if (!topic) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [topic, onClose]);

  if (!topic) return null;
  const info = TOPIC_CONTENT[topic];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/35 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="info-modal-title"
    >
      <div
        className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-slate-200 flex items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#1D6FD8] mb-1">
              <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{BRAND.name}</span>
            </div>
            <h2 id="info-modal-title" className="font-display text-xl font-bold text-[#0F2A56]">
              {info.title}
            </h2>
            <p className="text-[13px] text-slate-500 mt-0.5">{info.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-6 py-5 space-y-3 text-[14px] leading-relaxed text-slate-600">
          {info.body.map((para) => (
            <p key={para}>{para}</p>
          ))}

          <div className="pt-3 mt-3 border-t border-slate-100 space-y-1 text-[13px] text-slate-600">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
              <span>{BRAND.address}</span>
            </div>
            <div className="text-[12px] text-slate-500">{BRAND.trustLine}</div>
          </div>
        </div>

        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center gap-2.5">
          <a
            href={`mailto:${BRAND.email}?subject=${encodeURIComponent(info.mailSubject)}`}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1D6FD8] text-white text-[13px] font-semibold hover:bg-[#1558B0] transition-colors"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            <span>{info.actionLabel}</span>
          </a>
          <a
            href={buildWhatsAppGeneralUrl(info.mailSubject)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#16A34A] text-white text-[13px] font-semibold hover:bg-[#15803D] transition-colors"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>WhatsApp</span>
          </a>
          <a
            href={`tel:${BRAND.phoneIntl}`}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-[13px] font-semibold hover:bg-slate-50 tabular-nums"
          >
            <Phone className="h-4 w-4 text-[#1D6FD8]" aria-hidden="true" />
            <span>{BRAND.phone}</span>
          </a>
          <button
            type="button"
            onClick={() => {
              onClose();
              onExploreJobs();
            }}
            className="ml-auto text-[13px] font-semibold text-[#1D6FD8] hover:underline cursor-pointer"
          >
            Browse Jobs
          </button>
        </div>
      </div>
    </div>
  );
}
