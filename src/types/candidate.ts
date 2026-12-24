import type { DomainName } from '../data/jobs';

export interface UploadedFileMeta {
  name: string;
  sizeBytes: number;
  type: string;
  uploadedAt: string;
  previewDataUrl?: string;
}

export interface AdditionalEducation {
  id: string;
  level: '10th' | '12th' | 'Diploma' | 'Graduation' | 'Post Graduation';
  boardOrUniversity: string;
  year: string;
  percentage: string;
}

export interface PersonalDetails {
  fullName: string;
  mobile: string;
  alternateMobile: string;
  email: string;
  dob: string;
  gender: '' | 'Male' | 'Female' | 'Other';
  maritalStatus: '' | 'Single' | 'Married';
  fatherName: string;
  houseNo: string;
  street: string;
  area: string;
  city: string;
  state: string;
  pincode: string;
  currentLocation: string;
  preferredLocations: string[];
  willingToRelocate: '' | 'Yes' | 'No';
  profilePhoto: UploadedFileMeta | null;
}

export interface EducationalDetails {
  highestQualification: string;
  specialization: string;
  university: string;
  yearOfPassing: string;
  percentageOrCgpa: string;
  additionalEducation: AdditionalEducation[];
  certifications: string[];
  certificateFile: UploadedFileMeta | null;
}

export interface ProfessionalDetails {
  candidateType: 'Fresher' | 'Experienced';
  experienceYears: string;
  experienceMonths: string;
  currentTitle: string;
  currentDomain: string;
  currentCompanyType: '' | 'MNC' | 'Indian Pharma';
  currentCompanyName: string;
  currentDepartment: string;
  currentCtc: string;
  expectedCtc: string;
  noticePeriod: string;
  employmentType: string;
  workEnvironment: string;
  skills: string[];
  languages: string[];
  otherLanguage: string;
  computerKnowledge: '' | 'Yes' | 'No';
}

export interface JobPreferenceDetails {
  applyingForTitle: string;
  applyingForDomain: DomainName | '';
  preferredJobType: string;
  preferredShift: string;
  preferredJobLocations: string[];
  readyWalkIn: '' | 'Yes' | 'No';
  readyWfh: '' | 'Yes' | 'No';
  readyFieldWork: '' | 'Yes' | 'No';
  drivingLicenseBike: '' | 'Yes' | 'No';
  passport: '' | 'Yes' | 'No';
}

export interface DocumentsDetails {
  resume: UploadedFileMeta | null;
  photo: UploadedFileMeta | null;
  aadhaar: UploadedFileMeta | null;
  pan: UploadedFileMeta | null;
  educationalCertificates: UploadedFileMeta[];
  experienceLetter: UploadedFileMeta | null;
  salarySlip: UploadedFileMeta | null;
  certificationCertificates: UploadedFileMeta[];
}

export interface DeclarationDetails {
  hearAboutUs: string;
  coverNote: string;
  confirmTruth: boolean;
  consentShare: boolean;
  agreePrivacy: boolean;
}

export interface ApplicationFormData {
  personal: PersonalDetails;
  education: EducationalDetails;
  professional: ProfessionalDetails;
  preference: JobPreferenceDetails;
  documents: DocumentsDetails;
  declaration: DeclarationDetails;
}

export interface AppliedJobRecord {
  jobId: string;
  jobCode: string;
  jobTitle: string;
  domain: string;
  location: string;
  appliedAt: string;
}

export interface CandidateAccount {
  id: string;
  role: 'Job Seeker';
  fullName: string;
  mobile: string;
  email: string;
  passwordHash: string;
  mobileVerified: boolean;
  emailVerified: boolean;
  isVerifiedCandidate: boolean;
  formStatus: 'not_started' | 'draft' | 'submitted' | 'verified';
  applicationId?: string;
  submittedAt?: string;
  createdAt: string;
  formData: ApplicationFormData;
  appliedJobs: AppliedJobRecord[];
}

export const PREFERRED_LOCATION_OPTIONS = [
  'Jaipur',
  'Rajasthan',
  'Baddi',
  'Hyderabad',
  'Ahmedabad',
  'Mumbai',
  'Goa',
  'Indore',
  'Chandigarh',
  'Delhi NCR',
  'Bangalore',
  'Chennai',
  'Pune',
  'Vadodara',
  'Pan India',
] as const;

export const QUALIFICATION_OPTIONS = [
  'B.Pharm',
  'M.Pharm',
  'M.Sc',
  'B.Tech',
  'B.Sc',
  'MBA',
  'Pharm.D',
  'PhD',
  'D.Pharm',
  'Other',
] as const;

export const SPECIALIZATION_OPTIONS = [
  'Pharmaceutics',
  'Pharmacology',
  'Pharmaceutical Chemistry',
  'Quality Assurance',
  'Regulatory Affairs',
  'Clinical Research',
  'Pharmacovigilance',
  'Biotechnology',
  'Microbiology',
  'Chemistry',
  'Other',
] as const;

export const CERTIFICATION_OPTIONS = [
  'GMP',
  'GDP',
  'GLP',
  'Pharmacovigilance',
  'Regulatory Affairs',
  'Clinical Research',
  'Computer',
  'Other',
] as const;

export const NOTICE_PERIOD_OPTIONS = [
  'Immediate Joiner',
  '15 Days',
  '30 Days',
  '60 Days',
  '90 Days',
] as const;

export const EMPLOYMENT_TYPE_OPTIONS = [
  'Full Time',
  'Part Time',
  'Contract',
  'Internship',
] as const;

export const WORK_ENV_OPTIONS = [
  'Laboratory',
  'Manufacturing Plant',
  'Corporate Office',
  'Field Sales',
] as const;

export const SKILL_SUGGESTIONS = [
  'HPLC',
  'LC-MS',
  'GC',
  'GMP',
  'cGMP',
  'SOP',
  'Validation',
  'QA',
  'QC',
  'Microbiology',
  'Formulation Development',
  'Analytical Development',
  'Dossier',
  'ANDA',
  'DMF',
  'CTD',
  'ICSR',
  'MedDRA',
  'Clinical Trials',
  'CRA',
  'CDM',
  'Sales',
  'Marketing',
  'SAP',
  'MS Office',
] as const;

export const PREFERRED_JOB_TYPES = [
  'Full Time',
  'Part Time',
  'Work From Home',
  'Contract',
  'Walk-in',
] as const;

export const PREFERRED_SHIFTS = [
  'Day',
  'Night',
  'Rotational',
  'General',
] as const;

export const HEAR_ABOUT_OPTIONS = [
  'LinkedIn / Social Media',
  'Google',
  'Friend',
  'http://www.vardhmanconsultancy.com',
  'Vardhman Consultancy Services',
  'Other',
] as const;

export function createEmptyFormData(
  seed?: Partial<{ fullName: string; mobile: string; email: string; jobTitle: string; domain: DomainName }>
): ApplicationFormData {
  return {
    personal: {
      fullName: seed?.fullName ?? '',
      mobile: seed?.mobile ?? '',
      alternateMobile: '',
      email: seed?.email ?? '',
      dob: '',
      gender: '',
      maritalStatus: '',
      fatherName: '',
      houseNo: '',
      street: '',
      area: '',
      city: '',
      state: '',
      pincode: '',
      currentLocation: '',
      preferredLocations: ['Jaipur'],
      willingToRelocate: '',
      profilePhoto: null,
    },
    education: {
      highestQualification: '',
      specialization: '',
      university: '',
      yearOfPassing: '',
      percentageOrCgpa: '',
      additionalEducation: [
        { id: 'edu-10', level: '10th', boardOrUniversity: '', year: '', percentage: '' },
        { id: 'edu-12', level: '12th', boardOrUniversity: '', year: '', percentage: '' },
      ],
      certifications: [],
      certificateFile: null,
    },
    professional: {
      candidateType: 'Fresher',
      experienceYears: '0',
      experienceMonths: '0',
      currentTitle: '',
      currentDomain: '',
      currentCompanyType: '',
      currentCompanyName: '',
      currentDepartment: '',
      currentCtc: '',
      expectedCtc: '',
      noticePeriod: 'Immediate Joiner',
      employmentType: 'Full Time',
      workEnvironment: 'Corporate Office',
      skills: [],
      languages: ['Hindi', 'English'],
      otherLanguage: '',
      computerKnowledge: 'Yes',
    },
    preference: {
      applyingForTitle: seed?.jobTitle ?? '',
      applyingForDomain: seed?.domain ?? '',
      preferredJobType: 'Full Time',
      preferredShift: 'Day',
      preferredJobLocations: ['Jaipur'],
      readyWalkIn: 'Yes',
      readyWfh: 'No',
      readyFieldWork: 'No',
      drivingLicenseBike: 'No',
      passport: 'No',
    },
    documents: {
      resume: null,
      photo: null,
      aadhaar: null,
      pan: null,
      educationalCertificates: [],
      experienceLetter: null,
      salarySlip: null,
      certificationCertificates: [],
    },
    declaration: {
      hearAboutUs: '',
      coverNote: '',
      confirmTruth: false,
      consentShare: false,
      agreePrivacy: false,
    },
  };
}

export function createDemoPreFilledFormData(
  seed?: Partial<{ fullName: string; mobile: string; email: string; jobTitle: string; domain: DomainName }>
): ApplicationFormData {
  const now = new Date().toISOString();
  return {
    personal: {
      fullName: seed?.fullName || 'Ananya Sharma',
      mobile: seed?.mobile || '9829012345',
      alternateMobile: '9462789111',
      email: seed?.email || 'ananya.pharma.demo@example.com',
      dob: '1997-06-14',
      gender: 'Female',
      maritalStatus: 'Single',
      fatherName: 'Ramesh Sharma',
      houseNo: '42-B',
      street: 'Amrapali Marg',
      area: 'Vaishali Nagar',
      city: 'Jaipur',
      state: 'Rajasthan',
      pincode: '302021',
      currentLocation: 'Jaipur, Rajasthan',
      preferredLocations: ['Jaipur', 'Hyderabad', 'Ahmedabad', 'Pune', 'Pan India'],
      willingToRelocate: 'Yes',
      profilePhoto: {
        name: 'demo_profile_photo.jpg',
        sizeBytes: 245000,
        type: 'image/jpeg',
        uploadedAt: now,
      },
    },
    education: {
      highestQualification: 'M.Pharm',
      specialization: 'Quality Assurance',
      university: 'Rajasthan University of Health Sciences, Jaipur',
      yearOfPassing: '2021',
      percentageOrCgpa: '8.4 CGPA',
      additionalEducation: [
        { id: 'edu-10', level: '10th', boardOrUniversity: 'CBSE', year: '2013', percentage: '91%' },
        { id: 'edu-12', level: '12th', boardOrUniversity: 'CBSE', year: '2015', percentage: '88%' },
        { id: 'edu-grad', level: 'Graduation', boardOrUniversity: 'RUHS Jaipur (B.Pharm)', year: '2019', percentage: '82%' },
      ],
      certifications: ['GMP', 'GDP', 'GLP', 'Computer'],
      certificateFile: {
        name: 'GMP_Compliance_Certificate_Demo.pdf',
        sizeBytes: 412000,
        type: 'application/pdf',
        uploadedAt: now,
      },
    },
    professional: {
      candidateType: 'Experienced',
      experienceYears: '4',
      experienceMonths: '6',
      currentTitle: 'Senior Executive — Quality Assurance (QMS)',
      currentDomain: 'Quality Assurance',
      currentCompanyType: 'Indian Pharma',
      currentCompanyName: 'Leading Indian Pharma Company (Confidential)',
      currentDepartment: 'Corporate Quality Assurance',
      currentCtc: '₹6.8 LPA',
      expectedCtc: '₹9.5 LPA',
      noticePeriod: '30 Days',
      employmentType: 'Full Time',
      workEnvironment: 'Manufacturing Plant',
      skills: ['GMP', 'cGMP', 'SOP', 'Validation', 'QA', 'HPLC', 'MS Office'],
      languages: ['Hindi', 'English'],
      otherLanguage: '',
      computerKnowledge: 'Yes',
    },
    preference: {
      applyingForTitle: seed?.jobTitle || 'Manager — QMS & Audit Readiness',
      applyingForDomain: seed?.domain || 'Quality Assurance',
      preferredJobType: 'Full Time',
      preferredShift: 'Day',
      preferredJobLocations: ['Jaipur', 'Hyderabad', 'Ahmedabad', 'Indore'],
      readyWalkIn: 'Yes',
      readyWfh: 'No',
      readyFieldWork: 'No',
      drivingLicenseBike: 'Yes',
      passport: 'Yes',
    },
    documents: {
      resume: {
        name: 'Ananya_Sharma_Pharma_QA_Resume_Demo.pdf',
        sizeBytes: 584200,
        type: 'application/pdf',
        uploadedAt: now,
      },
      photo: {
        name: 'demo_profile_photo.jpg',
        sizeBytes: 245000,
        type: 'image/jpeg',
        uploadedAt: now,
      },
      aadhaar: null,
      pan: null,
      educationalCertificates: [
        {
          name: 'MPharm_Degree_Certificate_Demo.pdf',
          sizeBytes: 398000,
          type: 'application/pdf',
          uploadedAt: now,
        },
      ],
      experienceLetter: {
        name: 'Experience_Letter_Demo.pdf',
        sizeBytes: 310000,
        type: 'application/pdf',
        uploadedAt: now,
      },
      salarySlip: null,
      certificationCertificates: [],
    },
    declaration: {
      hearAboutUs: 'http://www.vardhmanconsultancy.com',
      coverNote:
        '4.5+ years of USFDA/WHO-GMP compliant Quality Assurance and QMS documentation experience. Excited to contribute to a Verified Corporate Pharma Employer through Vardhman Consultancy Services.',
      confirmTruth: true,
      consentShare: true,
      agreePrivacy: true,
    },
  };
}

export function hashPasswordLocal(password: string): string {
  // Simple deterministic client-side obfuscation for local demo auth only (no backend).
  let hash = 2166136261;
  const input = `vcs_pharma_salt_v1:${password}`;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `vcs_${(hash >>> 0).toString(16)}`;
}

export function generateApplicationId(): string {
  const randomDigits = Math.floor(100000 + Math.random() * 900000);
  return `VCS-2026-${randomDigits}`;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
