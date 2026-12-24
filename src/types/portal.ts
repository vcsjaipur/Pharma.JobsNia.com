import type { DomainName } from '../data/jobs';
import type { ApplicationFormData } from './candidate';

export type ApplicationStatus =
  | 'Applied'
  | 'Viewed'
  | 'Shortlisted'
  | 'Interview Scheduled'
  | 'Selected'
  | 'Hired'
  | 'Withdrawn';

export interface PortalJobAlert {
  id: string;
  domain: string;
  location: string;
  salary: string;
  experience: string;
  active: boolean;
  createdAt: string;
  contactName?: string;
  contactValue?: string;
  contactChannel?: 'Email' | 'WhatsApp' | 'Both';
  frequency?: 'Instant' | 'Daily' | 'Weekly';
}

export interface PortalInterview {
  id: string;
  jobTitle: string;
  companyType: 'Leading MNC Pharma Company' | 'Leading Indian Pharma Company';
  candidateId: string;
  candidateName: string;
  date: string;
  time: string;
  modeOrVenue: string;
  contactPerson: string;
  status: 'Scheduled' | 'Accepted' | 'Reschedule Requested';
}

export interface PortalMessage {
  id: string;
  fromName: string;
  fromRole: 'Employer' | 'Vardhman Consultancy Services' | 'Candidate';
  toRole: 'Candidate' | 'Employer' | 'Vardhman Consultancy Services';
  subject: string;
  body: string;
  sentAt: string;
  read: boolean;
}

export interface ResumeBankCandidate {
  id: string;
  fullName: string;
  email: string;
  mobile: string;
  qualification: string;
  specialization: string;
  experience: string;
  experienceYears: number;
  domain: DomainName;
  designation: string;
  location: string;
  preferredLocations: string[];
  skills: string[];
  salaryExpectation: string;
  availability: string;
  resumeFileName: string;
  resumeScore: number;
  verifiedCandidate: boolean;
  mobileVerified: boolean;
  emailVerified: boolean;
  resumeVerified: boolean;
  profileSummary: string;
  formData?: ApplicationFormData;
}

export type EmployerJobStatus = 'Active' | 'Paused' | 'Closed' | 'Under Verification';

export interface EmployerJobPost {
  id: string;
  code: string;
  title: string;
  domain: DomainName;
  designation: string;
  jobLevel: string;
  location: string;
  experience: string;
  salary: string;
  qualification: string;
  skills: string[];
  jobType: string;
  description: string;
  walkInDetails: string;
  vacancies: string;
  lastDate: string;
  status: EmployerJobStatus;
  boosted: boolean;
  postedAt: string;
  applicationsCount: number;
  verifiedBadge: boolean;
}

export interface EmployerApplication {
  id: string;
  jobId: string;
  jobCode: string;
  jobTitle: string;
  domain: DomainName;
  location: string;
  salary: string;
  companyType: 'Leading MNC Pharma Company' | 'Leading Indian Pharma Company';
  candidateId: string;
  candidateName: string;
  candidateEmail: string;
  candidateMobile: string;
  qualification: string;
  experience: string;
  experienceYears: number;
  resumeFileName: string;
  resumeScore: number;
  skills: string[];
  status: ApplicationStatus;
  appliedAt: string;
  verifiedCandidate: boolean;
  formData?: ApplicationFormData;
}

export interface EmployerCompanyProfile {
  companyType: 'Leading MNC Pharma Company' | 'Leading Indian Pharma Company';
  website: string;
  location: string;
  companySize: string;
  about: string;
  industry: 'Pharmaceuticals Only';
}

export interface TalentPool {
  id: string;
  name: string;
  candidateIds: string[];
  createdAt: string;
}

export interface EmployerAccount {
  id: string;
  role: 'Employer';
  contactName: string;
  mobile: string;
  email: string;
  passwordHash: string;
  mobileVerified: boolean;
  emailVerified: boolean;
  isVerifiedEmployer: boolean;
  profileStatus: 'not_started' | 'submitted' | 'verified';
  companyProfile: EmployerCompanyProfile;
  createdAt: string;
  postedJobs: EmployerJobPost[];
  savedCandidateIds: string[];
  talentPools: TalentPool[];
}

export type EmployerPaymentStatus = 'Pending Verification' | 'Paid' | 'Rejected' | 'Refunded';
export type EmployerPlanName =
  | 'Starter Verified Post'
  | 'Growth Hiring Pack'
  | 'Enterprise Resume Bank';

export interface EmployerPayment {
  id: string;
  employerId: string;
  employerName: string;
  companyType: 'Leading MNC Pharma Company' | 'Leading Indian Pharma Company';
  planName: EmployerPlanName;
  amountInr: number;
  status: EmployerPaymentStatus;
  requestedAt: string;
  referenceNote: string;
}

export interface EmployerPlan {
  name: EmployerPlanName;
  amountInr: number;
  priceLabel: string;
  duration: string;
  highlight?: boolean;
  accentClasses: string;
  features: string[];
}

export const EMPLOYER_PLANS: EmployerPlan[] = [
  {
    name: 'Starter Verified Post',
    amountInr: 2999,
    priceLabel: '₹2,999',
    duration: 'Per Job · 30 Days',
    accentClasses: 'border-blue-200 bg-blue-50/40',
    features: [
      '1 VCS Verified Corporate Job Post',
      'Appears on Home & Find Jobs Search',
      'Applications saved in Resume Bank',
      'Direct Portal Call & Email Access',
    ],
  },
  {
    name: 'Growth Hiring Pack',
    amountInr: 9999,
    priceLabel: '₹9,999',
    duration: '5 Jobs · 60 Days',
    highlight: true,
    accentClasses: 'border-purple-300 bg-purple-50/50',
    features: [
      '5 Verified Corporate Job Posts',
      'Priority Boost in Domain Listing',
      '50 Pre-Verified Resume Bank Views',
      'Dedicated VCS Coordination Support',
    ],
  },
  {
    name: 'Enterprise Resume Bank',
    amountInr: 29999,
    priceLabel: '₹29,999',
    duration: 'Unlimited · 90 Days',
    accentClasses: 'border-emerald-200 bg-emerald-50/40',
    features: [
      'Unlimited Verified Job Postings',
      'Full Pan-India Verified Resume Bank',
      'Bulk & Plant Commissioning Support',
      'Custom Talent Pools & Analytics',
    ],
  },
];

export const PAYMENTS_SEED: EmployerPayment[] = [
  {
    id: 'pay_seed_101',
    employerId: 'demo_verified_employer',
    employerName: 'Rajesh Mehta',
    companyType: 'Leading MNC Pharma Company',
    planName: 'Growth Hiring Pack',
    amountInr: 9999,
    status: 'Paid',
    requestedAt: '2026-12-16',
    referenceNote: 'Verified corporate bank transfer — NEFT ref confirmed.',
  },
  {
    id: 'pay_seed_102',
    employerId: 'demo_verified_employer',
    employerName: 'Talent Desk HR',
    companyType: 'Leading Indian Pharma Company',
    planName: 'Starter Verified Post',
    amountInr: 2999,
    status: 'Pending Verification',
    requestedAt: '2026-12-22',
    referenceNote: 'Awaiting VCS accounts verification.',
  },
];

export const RESUME_BANK_SEED: ResumeBankCandidate[] = [
  {
    id: 'rb-01',
    fullName: 'Ananya Sharma',
    email: 'ananya.pharma.demo@example.com',
    mobile: '9829012345',
    qualification: 'M.Pharm',
    specialization: 'Quality Assurance',
    experience: '4 Years 6 Months',
    experienceYears: 4.5,
    domain: 'Quality Assurance',
    designation: 'Senior Executive — QMS',
    location: 'Jaipur, Rajasthan',
    preferredLocations: ['Jaipur', 'Hyderabad', 'Ahmedabad', 'Pune'],
    skills: ['GMP', 'cGMP', 'SOP', 'Validation', 'QA', 'CAPA', 'HPLC'],
    salaryExpectation: '₹9.5 LPA',
    availability: '30 Days',
    resumeFileName: 'Ananya_Sharma_Pharma_QA_Resume.pdf',
    resumeScore: 92,
    verifiedCandidate: true,
    mobileVerified: true,
    emailVerified: true,
    resumeVerified: true,
    profileSummary: '4.5+ years in USFDA/WHO-GMP compliant Quality Assurance, CAPA investigations, change controls, and audit readiness.',
  },
  {
    id: 'rb-02',
    fullName: 'Rohan Kulkarni',
    email: 'rohan.qc.demo@example.com',
    mobile: '9811223344',
    qualification: 'M.Sc',
    specialization: 'Analytical Chemistry',
    experience: '3 Years 2 Months',
    experienceYears: 3.2,
    domain: 'Quality Control',
    designation: 'Officer — QC HPLC/GC',
    location: 'Indore, Madhya Pradesh',
    preferredLocations: ['Indore', 'Ahmedabad', 'Pune', 'Hyderabad'],
    skills: ['HPLC', 'GC', 'Empower 3', 'QC', 'Stability Testing', 'GLP'],
    salaryExpectation: '₹7.2 LPA',
    availability: '15 Days',
    resumeFileName: 'Rohan_Kulkarni_QC_HPLC_Resume.pdf',
    resumeScore: 88,
    verifiedCandidate: true,
    mobileVerified: true,
    emailVerified: true,
    resumeVerified: true,
    profileSummary: 'Hands-on QC chemist experienced in Waters Empower 3, assay testing, dissolution, and 21 CFR Part 11 data integrity.',
  },
  {
    id: 'rb-03',
    fullName: 'Dr. Meera Iyer',
    email: 'meera.pv.demo@example.com',
    mobile: '9845011223',
    qualification: 'Pharm.D',
    specialization: 'Pharmacovigilance',
    experience: '6 Years',
    experienceYears: 6,
    domain: 'Pharmacovigilance',
    designation: 'Manager — Aggregate Safety Reports',
    location: 'Bengaluru, Karnataka',
    preferredLocations: ['Bengaluru', 'Hyderabad', 'Mumbai', 'Pan India'],
    skills: ['ICSR', 'MedDRA', 'PSUR', 'PBRER', 'Oracle Argus', 'GVP'],
    salaryExpectation: '₹19.5 LPA',
    availability: '30 Days',
    resumeFileName: 'Meera_Iyer_PV_Safety_Resume.pdf',
    resumeScore: 95,
    verifiedCandidate: true,
    mobileVerified: true,
    emailVerified: true,
    resumeVerified: true,
    profileSummary: 'Experienced drug safety lead specializing in Oracle Argus QC, aggregate safety writing (PSUR/PBRER/RMP), and EMA GVP readiness.',
  },
  {
    id: 'rb-04',
    fullName: 'Siddharth Verma',
    email: 'siddharth.ra.demo@example.com',
    mobile: '9820123987',
    qualification: 'M.Pharm',
    specialization: 'Regulatory Affairs',
    experience: '8 Years',
    experienceYears: 8,
    domain: 'Regulatory Affairs',
    designation: 'Manager — ANDA & eCTD CMC',
    location: 'Mumbai, Maharashtra',
    preferredLocations: ['Mumbai', 'Pune', 'Ahmedabad', 'Hyderabad'],
    skills: ['ANDA', 'CTD', 'eCTD', 'Dossier', 'USFDA', 'Variation Filings'],
    salaryExpectation: '₹24 LPA',
    availability: '60 Days',
    resumeFileName: 'Siddharth_Verma_RA_eCTD_Resume.pdf',
    resumeScore: 91,
    verifiedCandidate: true,
    mobileVerified: true,
    emailVerified: true,
    resumeVerified: true,
    profileSummary: 'Global Regulatory Affairs specialist with 35+ filed ANDAs, lifecycle variations, and post-approval site transfers.',
  },
  {
    id: 'rb-05',
    fullName: 'Pooja Nair',
    email: 'pooja.rd.demo@example.com',
    mobile: '9898765432',
    qualification: 'M.Pharm',
    specialization: 'Pharmaceutics',
    experience: '0 Years 6 Months',
    experienceYears: 0.5,
    domain: 'Research & Development (R&D)',
    designation: 'Trainee — Formulation R&D',
    location: 'Ahmedabad, Gujarat',
    preferredLocations: ['Ahmedabad', 'Vadodara', 'Jaipur', 'Indore'],
    skills: ['Formulation Development', 'Dissolution', 'Pre-Formulation', 'MS Office'],
    salaryExpectation: '₹4.0 LPA',
    availability: 'Immediate Joiner',
    resumeFileName: 'Pooja_Nair_FRD_Fresher_Resume.pdf',
    resumeScore: 84,
    verifiedCandidate: true,
    mobileVerified: true,
    emailVerified: true,
    resumeVerified: true,
    profileSummary: 'Motivated M.Pharm Pharmaceutics fresher with thesis in sustained-release oral dosage forms and lab dissolution profiling.',
  },
  {
    id: 'rb-06',
    fullName: 'Vikramaditya Singh',
    email: 'vikram.prod.demo@example.com',
    mobile: '9829556677',
    qualification: 'B.Pharm',
    specialization: 'Pharmaceutics',
    experience: '11 Years',
    experienceYears: 11,
    domain: 'Production & Manufacturing',
    designation: 'Senior Manager — Sterile Manufacturing',
    location: 'Baddi, Himachal Pradesh',
    preferredLocations: ['Baddi', 'Chandigarh', 'Jaipur', 'Ahmedabad'],
    skills: ['Aseptic Processing', 'GMP', 'cGMP', 'Lyophilization', 'Validation'],
    salaryExpectation: '₹26 LPA',
    availability: '60 Days',
    resumeFileName: 'Vikramaditya_Singh_Production_Resume.pdf',
    resumeScore: 90,
    verifiedCandidate: true,
    mobileVerified: true,
    emailVerified: true,
    resumeVerified: true,
    profileSummary: 'Plant operations leader with strong exposure to EU Annex 1 injectable isolators, media fills, and batch yield optimization.',
  },
  {
    id: 'rb-07',
    fullName: 'Kavita Deshmukh',
    email: 'kavita.cr.demo@example.com',
    mobile: '9765432109',
    qualification: 'M.Sc',
    specialization: 'Clinical Research',
    experience: '5 Years',
    experienceYears: 5,
    domain: 'Clinical Research & Operations',
    designation: 'Senior CRA — Oncology Trials',
    location: 'Pune, Maharashtra',
    preferredLocations: ['Pune', 'Mumbai', 'Bengaluru', 'Hyderabad'],
    skills: ['Clinical Trials', 'CRA', 'CDM', 'ICH-GCP', 'Medidata Rave'],
    salaryExpectation: '₹14 LPA',
    availability: '30 Days',
    resumeFileName: 'Kavita_Deshmukh_CRA_Resume.pdf',
    resumeScore: 89,
    verifiedCandidate: true,
    mobileVerified: true,
    emailVerified: true,
    resumeVerified: true,
    profileSummary: 'Independent CRA overseeing multi-site Phase II/III clinical studies across India with clean GCP audit records.',
  },
  {
    id: 'rb-08',
    fullName: 'Arjun Malhotra',
    email: 'arjun.sales.demo@example.com',
    mobile: '9810987654',
    qualification: 'MBA',
    specialization: 'Other',
    experience: '9 Years',
    experienceYears: 9,
    domain: 'Pharmaceutical Sales & Marketing',
    designation: 'Regional Sales Manager — Chronic Care',
    location: 'Delhi NCR',
    preferredLocations: ['Delhi NCR', 'Jaipur', 'Chandigarh', 'Pan India'],
    skills: ['Sales', 'Marketing', 'SAP', 'MS Office', 'Key Accounts'],
    salaryExpectation: '₹22 LPA',
    availability: '30 Days',
    resumeFileName: 'Arjun_Malhotra_Pharma_Sales_Resume.pdf',
    resumeScore: 87,
    verifiedCandidate: true,
    mobileVerified: true,
    emailVerified: true,
    resumeVerified: true,
    profileSummary: 'High-integrity ethical pharma sales leader managing cardiology and diabetes institutional accounts across North India.',
  },
];

export const EMPLOYER_JOBS_SEED: EmployerJobPost[] = [
  {
    id: 'emp-job-1',
    code: 'VCS-QA-103',
    title: 'Manager — QMS & Audit Readiness',
    domain: 'Quality Assurance',
    designation: 'Manager / Senior Manager',
    jobLevel: 'Senior Level',
    location: 'Hyderabad, Telangana',
    experience: '6 - 9 Years',
    salary: '₹14 - ₹21 LPA',
    qualification: 'M.Pharm / M.Sc',
    skills: ['CAPA', 'Change Control', 'USFDA Audits', 'GMP'],
    jobType: 'Full Time',
    description: 'Lead site Quality Management System governance, CAPA effectiveness, change controls, and regulatory inspection readiness.',
    walkInDetails: 'Shortlisted Verified Candidates invited directly via portal interview schedule.',
    vacancies: '2',
    lastDate: '2027-01-31',
    status: 'Active',
    boosted: true,
    postedAt: '2026-12-18',
    applicationsCount: 2,
    verifiedBadge: true,
  },
  {
    id: 'emp-job-2',
    code: 'VCS-QC-202',
    title: 'Officer — QC HPLC / GC Instrumentation',
    domain: 'Quality Control',
    designation: 'Officer / Executive',
    jobLevel: 'Mid Level',
    location: 'Indore, Madhya Pradesh',
    experience: '2 - 5 Years',
    salary: '₹4.5 - ₹7.0 LPA',
    qualification: 'M.Sc / B.Pharm',
    skills: ['HPLC', 'GC', 'Empower 3', 'Stability Testing'],
    jobType: 'Full Time',
    description: 'Execute finished product and stability chromatography analysis on Empower-controlled HPLC/GC systems.',
    walkInDetails: '',
    vacancies: '4',
    lastDate: '2027-02-15',
    status: 'Active',
    boosted: false,
    postedAt: '2026-12-15',
    applicationsCount: 1,
    verifiedBadge: true,
  },
  {
    id: 'emp-job-3',
    code: 'VCS-PV-502',
    title: 'Safety Scientist — Case Processing (Argus)',
    domain: 'Pharmacovigilance',
    designation: 'Officer / Executive',
    jobLevel: 'Mid Level',
    location: 'Bengaluru, Karnataka',
    experience: '2 - 4 Years',
    salary: '₹6.8 - ₹10.5 LPA',
    qualification: 'M.Pharm / Pharm.D',
    skills: ['ICSR', 'MedDRA', 'Oracle Argus', 'E2B R3'],
    jobType: 'Full Time',
    description: 'Quality review and medical coding of post-marketing and clinical trial ICSRs inside Oracle Argus.',
    walkInDetails: '',
    vacancies: '3',
    lastDate: '2027-02-10',
    status: 'Under Verification',
    boosted: false,
    postedAt: '2026-12-22',
    applicationsCount: 1,
    verifiedBadge: false,
  },
  {
    id: 'emp-job-4',
    code: 'VCS-RD-901',
    title: 'Research Associate Trainee — Formulation R&D',
    domain: 'Research & Development (R&D)',
    designation: 'Fresher / Trainee',
    jobLevel: 'Entry Level',
    location: 'Ahmedabad, Gujarat',
    experience: '0 - 1 Years',
    salary: '₹3.2 - ₹4.5 LPA',
    qualification: 'M.Pharm (Pharmaceutics)',
    skills: ['Formulation Development', 'Dissolution', 'Pre-Formulation'],
    jobType: 'Full Time',
    description: 'Support pre-formulation trials, lab batch compounding, and dissolution documentation.',
    walkInDetails: '',
    vacancies: '2',
    lastDate: '2027-01-25',
    status: 'Paused',
    boosted: false,
    postedAt: '2026-12-10',
    applicationsCount: 1,
    verifiedBadge: true,
  },
];

export const APPLICATIONS_SEED: EmployerApplication[] = [
  {
    id: 'app-seed-1',
    jobId: 'qa-03',
    jobCode: 'VCS-QA-103',
    jobTitle: 'Manager — QMS & Audit Readiness',
    domain: 'Quality Assurance',
    location: 'Hyderabad, Telangana',
    salary: '₹14 - ₹21 LPA',
    companyType: 'Leading MNC Pharma Company',
    candidateId: 'demo_verified_candidate',
    candidateName: 'Ananya Sharma',
    candidateEmail: 'ananya.pharma.demo@example.com',
    candidateMobile: '9829012345',
    qualification: 'M.Pharm (Quality Assurance)',
    experience: '4 Years 6 Months',
    experienceYears: 4.5,
    resumeFileName: 'Ananya_Sharma_Pharma_QA_Resume.pdf',
    resumeScore: 92,
    skills: ['GMP', 'cGMP', 'SOP', 'Validation', 'QA', 'CAPA'],
    status: 'Interview Scheduled',
    appliedAt: '2026-12-19',
    verifiedCandidate: true,
  },
  {
    id: 'app-seed-2',
    jobId: 'qc-02',
    jobCode: 'VCS-QC-202',
    jobTitle: 'Officer — QC HPLC / GC Instrumentation',
    domain: 'Quality Control',
    location: 'Indore, Madhya Pradesh',
    salary: '₹4.5 - ₹7.0 LPA',
    companyType: 'Leading Indian Pharma Company',
    candidateId: 'rb-02',
    candidateName: 'Rohan Kulkarni',
    candidateEmail: 'rohan.qc.demo@example.com',
    candidateMobile: '9811223344',
    qualification: 'M.Sc (Analytical Chemistry)',
    experience: '3 Years 2 Months',
    experienceYears: 3.2,
    resumeFileName: 'Rohan_Kulkarni_QC_HPLC_Resume.pdf',
    resumeScore: 88,
    skills: ['HPLC', 'GC', 'Empower 3', 'Stability Testing'],
    status: 'Shortlisted',
    appliedAt: '2026-12-20',
    verifiedCandidate: true,
  },
  {
    id: 'app-seed-3',
    jobId: 'pv-02',
    jobCode: 'VCS-PV-502',
    jobTitle: 'Safety Scientist — Case Processing (Argus)',
    domain: 'Pharmacovigilance',
    location: 'Bengaluru, Karnataka',
    salary: '₹6.8 - ₹10.5 LPA',
    companyType: 'Leading MNC Pharma Company',
    candidateId: 'rb-03',
    candidateName: 'Dr. Meera Iyer',
    candidateEmail: 'meera.pv.demo@example.com',
    candidateMobile: '9845011223',
    qualification: 'Pharm.D',
    experience: '6 Years',
    experienceYears: 6,
    resumeFileName: 'Meera_Iyer_PV_Safety_Resume.pdf',
    resumeScore: 95,
    skills: ['ICSR', 'MedDRA', 'Oracle Argus', 'GVP'],
    status: 'Hired',
    appliedAt: '2026-12-14',
    verifiedCandidate: true,
  },
  {
    id: 'app-seed-4',
    jobId: 'ra-03',
    jobCode: 'VCS-RA-403',
    jobTitle: 'Manager — Regulatory CMC & Tech Transfers',
    domain: 'Regulatory Affairs',
    location: 'Mumbai, Maharashtra',
    salary: '₹19 - ₹28 LPA',
    companyType: 'Leading MNC Pharma Company',
    candidateId: 'demo_verified_candidate',
    candidateName: 'Ananya Sharma',
    candidateEmail: 'ananya.pharma.demo@example.com',
    candidateMobile: '9829012345',
    qualification: 'M.Pharm (Quality Assurance)',
    experience: '4 Years 6 Months',
    experienceYears: 4.5,
    resumeFileName: 'Ananya_Sharma_Pharma_QA_Resume.pdf',
    resumeScore: 92,
    skills: ['GMP', 'SOP', 'Validation', 'QA'],
    status: 'Shortlisted',
    appliedAt: '2026-12-17',
    verifiedCandidate: true,
  },
  {
    id: 'app-seed-5',
    jobId: 'qa-02',
    jobCode: 'VCS-QA-102',
    jobTitle: 'Executive — IPQA (OSD & Injectables)',
    domain: 'Quality Assurance',
    location: 'Baddi, Himachal Pradesh',
    salary: '₹4.8 - ₹7.2 LPA',
    companyType: 'Leading Indian Pharma Company',
    candidateId: 'demo_verified_candidate',
    candidateName: 'Ananya Sharma',
    candidateEmail: 'ananya.pharma.demo@example.com',
    candidateMobile: '9829012345',
    qualification: 'M.Pharm (Quality Assurance)',
    experience: '4 Years 6 Months',
    experienceYears: 4.5,
    resumeFileName: 'Ananya_Sharma_Pharma_QA_Resume.pdf',
    resumeScore: 92,
    skills: ['GMP', 'cGMP', 'IPQA', 'Line Clearance'],
    status: 'Viewed',
    appliedAt: '2026-12-21',
    verifiedCandidate: true,
  },
];

export const INTERVIEWS_SEED: PortalInterview[] = [
  {
    id: 'int-1',
    jobTitle: 'Manager — QMS & Audit Readiness',
    companyType: 'Leading MNC Pharma Company',
    candidateId: 'demo_verified_candidate',
    candidateName: 'Ananya Sharma',
    date: '2026-12-28',
    time: '11:00 AM IST',
    modeOrVenue: 'Online Video Interview (Link sent via Portal Message)',
    contactPerson: 'HR Talent Desk — Verified Employer',
    status: 'Scheduled',
  },
  {
    id: 'int-2',
    jobTitle: 'Officer — QC HPLC / GC Instrumentation',
    companyType: 'Leading Indian Pharma Company',
    candidateId: 'rb-02',
    candidateName: 'Rohan Kulkarni',
    date: '2026-12-29',
    time: '03:00 PM IST',
    modeOrVenue: 'Corporate Office Conference Room / Hybrid',
    contactPerson: 'QC Recruitment Lead — VCS Verified',
    status: 'Accepted',
  },
];

export const MESSAGES_SEED: PortalMessage[] = [
  {
    id: 'msg-1',
    fromName: 'Vardhman Consultancy Services',
    fromRole: 'Vardhman Consultancy Services',
    toRole: 'Candidate',
    subject: 'Welcome — Your Verified Profile & Resume Are Active',
    body: 'Your profile has been verified by our Jaipur desk. You can apply to any Verified Corporate Pharma Job in one click. All CVs are securely stored in the VCS Resume Bank.',
    sentAt: '2026-12-20 10:15 AM',
    read: false,
  },
  {
    id: 'msg-2',
    fromName: 'Leading MNC Pharma Company (Verified)',
    fromRole: 'Employer',
    toRole: 'Candidate',
    subject: 'Interview Invitation — Manager, QMS & Audit Readiness',
    body: 'Thank you for applying via VCS Pharma Jobs (www.vardhmanconsultancy.com). Our Quality Leadership team has shortlisted your verified profile for an interview on 28 Dec 2026 at 11:00 AM IST.',
    sentAt: '2026-12-21 04:30 PM',
    read: false,
  },
  {
    id: 'msg-3',
    fromName: 'Vardhman Consultancy Services',
    fromRole: 'Vardhman Consultancy Services',
    toRole: 'Employer',
    subject: 'Employer Account Verified — Resume Bank Enabled',
    body: 'Your corporate account is now VCS Verified. You can post verified jobs, manage applications inside the portal, and search pre-verified candidates inside Talent Search & Resume Bank.',
    sentAt: '2026-12-18 09:00 AM',
    read: true,
  },
];

export const ALERTS_SEED: PortalJobAlert[] = [
  {
    id: 'al-1',
    domain: 'Quality Assurance',
    location: 'Jaipur',
    salary: '₹5 - ₹12 LPA',
    experience: '3-6 Years',
    active: true,
    createdAt: '2026-12-18',
  },
  {
    id: 'al-2',
    domain: 'Quality Assurance',
    location: 'Hyderabad',
    salary: '₹12 - ₹25 LPA',
    experience: '6-10 Years',
    active: true,
    createdAt: '2026-12-20',
  },
];

export const TALENT_POOLS_SEED: TalentPool[] = [
  {
    id: 'pool-1',
    name: 'USFDA Quality Specialists',
    candidateIds: ['rb-01', 'rb-04'],
    createdAt: '2026-12-19',
  },
  {
    id: 'pool-2',
    name: 'Immediate Joiners — Pan India',
    candidateIds: ['rb-02', 'rb-05'],
    createdAt: '2026-12-21',
  },
];

export function triggerTextDownload(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
