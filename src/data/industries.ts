import type { DomainName } from './jobs';

export interface IndustryDomainInfo {
  slug: string;
  domain: DomainName;
  shortDescription: string;
  designations: string[];
  corporateRoles: string[];
  skills: string[];
  salaryRange: string;
  growthPath: string[];
  hierarchy: Array<{ level: string; titles: string }>;
}

export interface BlogArticle {
  id: string;
  title: string;
  category: string;
  readTime: string;
  summary: string;
  content: string[];
  publishedAt: string;
}

const SHARED_CORPORATE_ROLES = [
  'EHS Officer',
  'IP / Patent Attorney',
  'Pharma IT & CSV Specialist',
  'Talent Acquisition Partner',
  'Finance',
  'HR & IT',
  'Procurement',
  'Legal',
  'Administration',
  'Supply Chain — Warehouse Officer',
  'Demand Planner',
  'Cold-Chain Logistics Manager',
  'Supply Chain Manager',
];

export const INDUSTRY_DOMAINS: IndustryDomainInfo[] = [
  {
    slug: 'quality-assurance',
    domain: 'Quality Assurance',
    shortDescription:
      'Quality Assurance safeguards product safety, regulatory compliance, and cGMP excellence across pharmaceutical manufacturing and export operations. QA teams oversee documentation, audits, validation, and final batch disposition for regulated global markets.',
    designations: [
      'QA Officer / Executive',
      'Validation Specialist',
      'Validation Engineer',
      'Qualification Specialist IQ / OQ / PQ',
      'CAPA & Deviation Specialist',
      'GMP Auditor',
      'Batch Release Manager',
      'QP / Head Quality',
      'QA Manager',
      'Senior Manager QA',
      'AGM / DGM / GM Quality',
      'Head Quality',
    ],
    corporateRoles: SHARED_CORPORATE_ROLES,
    skills: ['cGMP', 'QMS', 'CAPA', 'Change Control', 'IPQA', 'IQ / OQ / PQ', 'USFDA Audits', 'ALCOA+'],
    salaryRange: '₹2.6 LPA – ₹1.3 Cr (Fresher to VP / Global Head)',
    growthPath: ['Trainee', 'Officer', 'Executive', 'Manager', 'GM', 'Director', 'CEO'],
    hierarchy: [
      { level: 'Entry', titles: 'QA Trainee · Documentation Associate · Jr. IPQA Officer' },
      { level: 'Mid', titles: 'QA Officer / Executive · Validation Specialist · CAPA Specialist' },
      { level: 'Senior', titles: 'QA Manager · Senior Manager QA · GMP Auditor · Batch Release Manager' },
      { level: 'Leadership', titles: 'AGM / DGM / GM Quality · QP / Head Quality · VP Global Quality' },
    ],
  },
  {
    slug: 'quality-control',
    domain: 'Quality Control',
    shortDescription:
      'Quality Control ensures every raw material, intermediate, and finished pharmaceutical batch meets strict pharmacopoeial standards before release. Modern QC laboratories combine analytical chemistry, microbiology, and 21 CFR Part 11 data integrity.',
    designations: [
      'QC Chemist / Analyst',
      'Microbiologist',
      'QC Officer / Executive',
      'QC Manager',
      'Senior Manager QC',
      'Head QC',
    ],
    corporateRoles: SHARED_CORPORATE_ROLES,
    skills: ['HPLC', 'GC', 'LC-MS', 'Empower 3', 'GLP', 'LIMS', 'Sterility Testing', 'BET', 'Stability'],
    salaryRange: '₹2.4 LPA – ₹54 LPA (Fresher to GM / Head QC)',
    growthPath: ['Trainee', 'Officer', 'Executive', 'Manager', 'GM', 'Director', 'CEO'],
    hierarchy: [
      { level: 'Entry', titles: 'Trainee Chemist · Jr. Microbiologist · Lab Analyst' },
      { level: 'Mid', titles: 'QC Officer / Executive · HPLC / GC Specialist · Environmental Monitoring' },
      { level: 'Senior', titles: 'QC Manager · Senior Manager QC · LIMS & Data Integrity Lead' },
      { level: 'Leadership', titles: 'AGM / GM QC · Head Quality Control & Stability' },
    ],
  },
  {
    slug: 'production-manufacturing',
    domain: 'Production & Manufacturing',
    shortDescription:
      'Production and Manufacturing teams convert active pharmaceutical ingredients and excipients into safe tablets, capsules, injectables, and specialty dosage forms at commercial scale. Operational discipline drives yield, quality, and timely global supply.',
    designations: [
      'Production Operator / Technician',
      'Production Officer / Executive',
      'Packaging Development Executive',
      'Technology Transfer Lead',
      'Plant Head / Site Director',
      'Production Manager',
      'Senior Manager Production',
      'AGM / DGM / GM Production',
    ],
    corporateRoles: SHARED_CORPORATE_ROLES,
    skills: ['Granulation', 'Compression', 'Coating', 'Aseptic Processing', 'Lyophilization', 'API Scale-Up', 'Lean Six Sigma', 'cGMP'],
    salaryRange: '₹2.5 LPA – ₹2.8 Cr (Fresher to Plant Head / CEO)',
    growthPath: ['Trainee', 'Officer', 'Executive', 'Manager', 'GM', 'Director', 'CEO'],
    hierarchy: [
      { level: 'Entry', titles: 'Production Trainee · Operator / Technician' },
      { level: 'Mid', titles: 'Production Officer / Executive · Packaging Development Executive' },
      { level: 'Senior', titles: 'Production Manager · Senior Manager · Technology Transfer Lead' },
      { level: 'Leadership', titles: 'AGM / DGM / GM Production · Plant Head / Site Director · CEO' },
    ],
  },
  {
    slug: 'regulatory-affairs',
    domain: 'Regulatory Affairs',
    shortDescription:
      'Regulatory Affairs acts as the bridge between pharmaceutical enterprises and global health authorities such as USFDA, EMA, MHRA, and CDSCO. RA professionals prepare high-precision dossiers, manage post-approval changes, and enable compliant product launches.',
    designations: [
      'RA Associate / Officer',
      'Labeling & Artwork Specialist',
      'Patent Analyst / IPR Executive',
      'Dossier Specialist ANDA / DMF / NDA',
      'Global Labeling Lead',
      'CMC Regulatory Manager',
      'Regional Regulatory Strategist',
      'RA Manager',
      'Head RA',
    ],
    corporateRoles: SHARED_CORPORATE_ROLES,
    skills: ['CTD / eCTD', 'ANDA', 'DMF', 'NDA', 'CMC Strategy', 'Artwork Review', 'ICH', 'USFDA / EMA'],
    salaryRange: '₹2.8 LPA – ₹1.45 Cr (Fresher to Director Global RA)',
    growthPath: ['Trainee', 'Officer', 'Executive', 'Manager', 'GM', 'Director', 'CEO'],
    hierarchy: [
      { level: 'Entry', titles: 'RA Trainee · RA Associate · Documentation Executive' },
      { level: 'Mid', titles: 'Dossier Specialist ANDA/DMF/NDA · Labeling & Artwork Specialist · IPR Executive' },
      { level: 'Senior', titles: 'CMC Regulatory Manager · Global Labeling Lead · RA Manager' },
      { level: 'Leadership', titles: 'Regional Regulatory Strategist · Head RA · Director Global Policy' },
    ],
  },
  {
    slug: 'pharmacovigilance',
    domain: 'Pharmacovigilance',
    shortDescription:
      'Pharmacovigilance monitors medicine safety across clinical trials and post-marketing patient populations worldwide. Drug safety teams process adverse event reports, code medical terms, write aggregate safety documents, and detect emerging safety signals.',
    designations: [
      'Drug Safety Associate / PV Officer',
      'ICSR Processor',
      'MedDRA Coder',
      'Signal Detection Specialist',
      'Aggregate Report Writer PSUR / PBRER',
      'QPPV',
      'PV Manager',
      'Head PV',
    ],
    corporateRoles: SHARED_CORPORATE_ROLES,
    skills: ['ICSR', 'MedDRA', 'Oracle Argus', 'PSUR / PBRER', 'DSUR', 'RMP', 'Signal Detection', 'GVP'],
    salaryRange: '₹3.2 LPA – ₹1.65 Cr (Fresher to VP / Deputy QPPV)',
    growthPath: ['Trainee', 'Officer', 'Executive', 'Manager', 'GM', 'Director', 'CEO'],
    hierarchy: [
      { level: 'Entry', titles: 'Drug Safety Associate Trainee · Jr. ICSR Processor · MedDRA Coder' },
      { level: 'Mid', titles: 'PV Officer · Safety Scientist (Argus) · Aggregate Report Writer' },
      { level: 'Senior', titles: 'Signal Detection Specialist · PV Manager · Safety QC Lead' },
      { level: 'Leadership', titles: 'DGM Signal Management · Head PV · QPPV / VP Drug Safety' },
    ],
  },
  {
    slug: 'clinical-research-operations',
    domain: 'Clinical Research & Operations',
    shortDescription:
      'Clinical Research and Operations manage ethical human trials from protocol planning and hospital monitoring through biostatistics and submission readiness. These teams ensure patient safety, ICH-GCP integrity, and timely clinical readouts.',
    designations: [
      'CTA',
      'CRA',
      'Clinical Data Manager / Biostatistician',
      'Medical Writer',
      'Clinical Trial Manager',
      'Epidemiologist',
      'Clinical Supply Study Lead',
      'Head Clinical Research',
    ],
    corporateRoles: SHARED_CORPORATE_ROLES,
    skills: ['ICH-GCP', 'Clinical Trials', 'CRA', 'CDM', 'eTMF', 'SDV', 'CDISC', 'SAS / Medidata Rave'],
    salaryRange: '₹2.8 LPA – ₹1.85 Cr (Fresher to VP Global Clinical Ops)',
    growthPath: ['Trainee', 'Officer', 'Executive', 'Manager', 'GM', 'Director', 'CEO'],
    hierarchy: [
      { level: 'Entry', titles: 'Clinical Trial Assistant (CTA) · Clinical Data Associate' },
      { level: 'Mid', titles: 'CRA · Medical Writer · Biostatistician · Clinical Supply Lead' },
      { level: 'Senior', titles: 'Clinical Trial Manager · Clinical Project Manager · Epidemiologist' },
      { level: 'Leadership', titles: 'Head Biostatistics & CDM · Head Clinical Research · VP Clinical Ops' },
    ],
  },
  {
    slug: 'medical-affairs',
    domain: 'Medical Affairs',
    shortDescription:
      'Medical Affairs delivers credible, fair-balanced scientific exchange between pharmaceutical research and practicing clinicians. Teams oversee medical writing, advisory boards, KOL partnerships, real-world evidence, and ethical review governance.',
    designations: [
      'MSL',
      'Medical Advisor',
      'Medical Affairs Manager',
      'Head Medical Affairs',
    ],
    corporateRoles: SHARED_CORPORATE_ROLES,
    skills: ['Medical Writing', 'KOL Engagement', 'MSL', 'MLR Approval', 'Phase IV Studies', 'HEOR', 'PubMed'],
    salaryRange: '₹3.6 LPA – ₹2.1 Cr (Fresher to CMO)',
    growthPath: ['Trainee', 'Officer', 'Executive', 'Manager', 'GM', 'Director', 'CEO'],
    hierarchy: [
      { level: 'Entry', titles: 'Junior Medical Writer · Scientific Communication Associate' },
      { level: 'Mid', titles: 'Medical Science Liaison (MSL) · Scientific Advisor' },
      { level: 'Senior', titles: 'Medical Advisor · Medical Affairs Manager' },
      { level: 'Leadership', titles: 'Head Medical Affairs · Chief Medical Officer (CMO)' },
    ],
  },
  {
    slug: 'pharmaceutical-sales-marketing',
    domain: 'Pharmaceutical Sales & Marketing',
    shortDescription:
      'Sales and Marketing connect verified therapies with doctors, hospitals, institutional buyers, and international B2B partners. Corporate commercial roles span ethical detailing, specialty brand strategy, market analytics, and global out-licensing.',
    designations: [
      'MR / Territory Business Manager',
      'ASM / RSM',
      'Product Manager / Brand Manager',
      'Sales Manager',
      'Marketing Manager',
      'Head Sales & Marketing',
    ],
    corporateRoles: SHARED_CORPORATE_ROLES,
    skills: ['Sales', 'Marketing', 'Brand Strategy', 'Doctor Detailing', 'Key Accounts', 'IQVIA', 'Out-Licensing', 'P&L'],
    salaryRange: '₹3.5 LPA – ₹98 LPA+ (Fresher to VP International BD)',
    growthPath: ['Trainee', 'Officer', 'Executive', 'Manager', 'GM', 'Director', 'CEO'],
    hierarchy: [
      { level: 'Entry', titles: 'Management Trainee · MR / Territory Business Manager' },
      { level: 'Mid', titles: 'Area Sales Manager (ASM) · Product Executive · Key Account Lead' },
      { level: 'Senior', titles: 'RSM · Product / Brand Manager · Sales / Marketing Manager' },
      { level: 'Leadership', titles: 'National Sales Head · Head Sales & Marketing · VP Business Dev.' },
    ],
  },
  {
    slug: 'research-development-rnd',
    domain: 'Research & Development (R&D)',
    shortDescription:
      'Research and Development drives formulation innovation, analytical method creation, non-infringing API synthesis, and next-generation drug delivery systems. R&D scientists build differentiated pipelines ready for global regulatory filings.',
    designations: [
      'Research Associate / Junior Scientist',
      'Formulation Scientist',
      'Analytical Research Scientist',
      'Process Chemist / API Scientist',
      'Principal Scientist / R&D Head',
      'Medicinal Chemist',
      'Computational Chemist',
      'ADL Scientist',
      'F&D Scientist',
      'Process Development Scientist',
      'Bioprocessing Scientist',
      'Technology Transfer Scientist',
      'NDDS Scientist',
      'Preformulation Scientist',
    ],
    corporateRoles: SHARED_CORPORATE_ROLES,
    skills: ['Formulation Development', 'Analytical Development', 'LC-MS', 'Method Validation', 'QbD', 'DoE', 'NDDS', 'API Process'],
    salaryRange: '₹3.2 LPA – ₹2.6 Cr (Fresher to CSO Global R&D)',
    growthPath: ['Trainee', 'Officer', 'Executive', 'Manager', 'GM', 'Director', 'CEO'],
    hierarchy: [
      { level: 'Entry', titles: 'Research Associate / Junior Scientist · Preformulation Trainee' },
      { level: 'Mid', titles: 'F&D Scientist · ADL Scientist · Medicinal / Computational Chemist' },
      { level: 'Senior', titles: 'Process Chemist · NDDS / Bioprocessing Scientist · Tech Transfer Lead' },
      { level: 'Leadership', titles: 'Principal Scientist · R&D Head · Chief Scientific Officer (CSO)' },
    ],
  },
  {
    slug: 'plant-engineering-maintenance',
    domain: 'Plant Engineering & Maintenance',
    shortDescription:
      'Plant Engineering and Maintenance keep cleanroom environments, HVAC, purified water/WFI systems, automation, and capital expansion projects running reliably. Engineering compliance protects both product sterility and operational uptime.',
    designations: [
      'Process / Chemical Engineer',
      'Instrumentation & Automation Engineer',
      'HVAC & Water System Engineer',
      'Calibration Technician',
      'Facilities & Utility Manager',
      'Engineering Manager',
      'Head Engineering',
    ],
    corporateRoles: SHARED_CORPORATE_ROLES,
    skills: ['HVAC', 'BMS', 'WFI / Pure Steam', 'SCADA / PLC', '21 CFR Part 11', 'Calibration', 'Capex', 'Preventive Maintenance'],
    salaryRange: '₹2.8 LPA – ₹1.7 Cr (Fresher to VP Corporate Engineering)',
    growthPath: ['Trainee', 'Officer', 'Executive', 'Manager', 'GM', 'Director', 'CEO'],
    hierarchy: [
      { level: 'Entry', titles: 'Graduate Engineer Trainee · Calibration Technician' },
      { level: 'Mid', titles: 'HVAC & Water System Engineer · Process / Instrumentation Engineer' },
      { level: 'Senior', titles: 'Facilities & Utility Manager · Engineering Manager · Automation Lead' },
      { level: 'Leadership', titles: 'DGM Projects · Head Engineering · VP Corporate Engineering' },
    ],
  },
  {
    slug: 'nutraceuticals',
    domain: 'Nutraceuticals',
    shortDescription:
      'Nutraceuticals cover dietary supplements, functional foods, vitamins, probiotics, herbal extracts, and preventive wellness portfolios regulated under FSSAI and GMP standards across India.',
    designations: [
      'Nutraceutical Formulation Scientist',
      'QA & FSSAI Compliance Executive',
      'QC Analyst (Vitamins & Botanicals)',
      'Production Trainee / Executive',
      'Regulatory Affairs Manager (FSSAI)',
      'Nutraceutical Territory Manager',
      'Head — Nutraceutical Business',
    ],
    corporateRoles: SHARED_CORPORATE_ROLES,
    skills: ['FSSAI Compliance', 'Nutraceutical Formulation', 'Dietary Supplements', 'Botanical Extracts', 'HACCP', 'ISO 22000', 'Probiotic Assay', 'Label Claims'],
    salaryRange: '₹2.4 LPA – ₹85 LPA (Trainee to Business Head)',
    growthPath: ['Trainee', 'Officer', 'Executive', 'Manager', 'GM', 'Director', 'CEO'],
    hierarchy: [
      { level: 'Entry', titles: 'Production Trainee · QC / QA Officer · Territory Executive' },
      { level: 'Mid', titles: 'Formulation Scientist · FSSAI Compliance Executive · Area Manager' },
      { level: 'Senior', titles: 'Regulatory Affairs Manager · R&D Lead · Plant Manager' },
      { level: 'Leadership', titles: 'DGM Operations · Business Head — Nutraceuticals · VP Wellness' },
    ],
  },
];

export const BLOG_ARTICLES_SEED: BlogArticle[] = [
  {
    id: 'blog-1',
    title: 'How To Get a Verified Pharma Job Faster',
    category: 'Career Strategy',
    readTime: '4 min read',
    summary: 'Step-by-step guide to creating a Verified Candidate profile and applying directly inside the VCS Resume Bank.',
    publishedAt: '2026-12-10',
    content: [
      'Start with a complete, accurately structured profile detailing your pharma domain, dosage-form experience, and regulatory exposure (USFDA, EU-GMP, MHRA, or WHO-GMP).',
      'Apply only through verified corporate portals where your CV is saved safely inside the Resume Bank — avoiding duplicate spam applications and unverified intermediaries.',
      'Highlight notice period, current location, and preferred pharma hubs clearly so recruiters can schedule interviews quickly.',
    ],
  },
  {
    id: 'blog-2',
    title: 'Top Corporate Pharma Interview Questions By Domain',
    category: 'Interview Prep',
    readTime: '6 min read',
    summary: 'Practical technical and GMP compliance questions frequently asked in QA, QC, Production, RA, and PV interviews.',
    publishedAt: '2026-12-12',
    content: [
      'Quality Assurance & QC interviewers frequently test ALCOA+ data integrity principles, CAPA root-cause investigations, OOS/OOT handling, and HPLC troubleshooting.',
      'Regulatory Affairs and Pharmacovigilance panels focus on eCTD Modules 1–5, variation categories, MedDRA hierarchy, seriousness criteria, and PSUR/PBRER timelines.',
      'Always answer with concise real-world workflow examples while keeping prior employer names confidential.',
    ],
  },
  {
    id: 'blog-3',
    title: 'ATS-Friendly Pharma Resume Tips That Pass Screening',
    category: 'Resume Guide',
    readTime: '5 min read',
    summary: 'Structure your B.Pharm, M.Pharm, or M.Sc CV with clean formatting and high-value technical keywords.',
    publishedAt: '2026-12-14',
    content: [
      'Use a clean single-column layout in PDF or DOCX under 5 MB. Avoid heavy graphics, tables inside headers, or scanned image resumes.',
      'Place a crisp 3-line summary and a dedicated Technical Skills list (HPLC, GC, Empower 3, CAPA, cGMP, eCTD, Argus, ICH-GCP) near the top of page one.',
      'Quantify achievements accurately — such as batch review turnaround, audit readiness results, or dossiers compiled.',
    ],
  },
  {
    id: 'blog-4',
    title: 'Best Entry-Level Roles For Pharma Freshers',
    category: 'Fresher Corner',
    readTime: '4 min read',
    summary: 'Compare starting pathways across QA, QC, Production, Regulatory Affairs, PV, Clinical Research, and R&D.',
    publishedAt: '2026-12-16',
    content: [
      'Laboratory-oriented graduates (B.Sc/M.Sc Chemistry, B.Pharm) typically thrive in QC instrumentation, Microbiology, Analytical R&D, or Formulation R&D.',
      'Documentation and science communicators often build fast corporate growth inside Regulatory Affairs, Pharmacovigilance (ICSR), Medical Writing, or Clinical Trial Assistant roles.',
      'Leadership-minded freshers with strong discipline progress steadily from Manufacturing/IPQA Trainee roles toward Plant Head tracks.',
    ],
  },
  {
    id: 'blog-5',
    title: 'Generics vs Biologics: Choosing Your Career Track',
    category: 'Industry Insight',
    readTime: '5 min read',
    summary: 'Understand skill differences, regulatory standards, and long-term salary outlook between generics and biologics.',
    publishedAt: '2026-12-18',
    content: [
      'Generics and OSD/API manufacturing offer broad geographic opportunities across Jaipur, Baddi, Ahmedabad, Indore, Hyderabad, and Pune with clear operational ladders.',
      'Biologics, biosimilars, and complex injectables emphasize aseptic isolator operations, molecular characterization, peptide delivery, and global specialist clinical pathways.',
      'Both sectors reward strong cGMP habits, digital system literacy (LIMS, TrackWise, Veeva, SAP), and continuous learning.',
    ],
  },
  {
    id: 'blog-6',
    title: 'Key Pharma Certifications & Types Of Jobs Explained',
    category: 'Certifications',
    readTime: '4 min read',
    summary: 'Which GMP, GDP, GLP, PV, RA, and Clinical certifications actually add value during corporate shortlisting.',
    publishedAt: '2026-12-20',
    content: [
      'For manufacturing and labs: focus on practical cGMP, GLP, GDP, Data Integrity (ALCOA+), and Cleanroom Annex 1 fundamentals.',
      'For corporate desk functions: ICH-GCP, MedDRA coding, Oracle Argus basics, and eCTD compilation workshops help freshers stand out immediately.',
      'Remember that corporate employers value genuine comprehension over collecting multiple unapplied certificates.',
    ],
  },
];
