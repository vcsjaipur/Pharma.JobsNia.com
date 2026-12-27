import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
// Pass firestoreDatabaseId explicitly so Enterprise database resolves accurately
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });
const adminGoogleProvider = new GoogleAuthProvider();
adminGoogleProvider.setCustomParameters({
  prompt: 'select_account',
  login_hint: 'cvforvcs@gmail.com',
});

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Startup connection check (non-blocking)
export async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export async function signInWithGoogleCloud(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  const user = result.user;
  // Sync minimal user profile into /users/{uid}
  if (user.emailVerified) {
    const path = `users/${user.uid}`;
    try {
      const ref = doc(db, 'users', user.uid);
      const existingSnap = await getDoc(ref).catch(() => null);
      if (!existingSnap || !existingSnap.exists()) {
        await setDoc(ref, {
          uid: user.uid,
          displayName: (user.displayName || 'Pharma User').slice(0, 120),
          email: (user.email || '').slice(0, 180),
          accountType: 'candidate',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }
  return user;
}

export async function signOutGoogleCloud(): Promise<void> {
  await signOut(auth);
}

export function subscribeFirebaseAuth(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, callback);
}

export async function syncSavedJobToCloud(
  user: User,
  jobId: string,
  jobTitle: string,
  domain: string,
  saving: boolean
): Promise<void> {
  const docId = `${user.uid}_${jobId}`.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  const path = `savedJobs/${docId}`;
  try {
    if (saving) {
      await setDoc(doc(db, 'savedJobs', docId), {
        candidateUid: user.uid,
        jobId: jobId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120),
        jobTitle: jobTitle.slice(0, 160),
        domain: domain.slice(0, 80),
        createdAt: serverTimestamp(),
      });
    } else {
      await deleteDoc(doc(db, 'savedJobs', docId));
    }
  } catch (error) {
    handleFirestoreError(error, saving ? OperationType.WRITE : OperationType.DELETE, path);
  }
}

export async function syncApplicationToCloud(
  user: User,
  payload: {
    id: string;
    jobId: string;
    jobCode: string;
    jobTitle: string;
    domain: string;
    location: string;
    salary: string;
    candidateName: string;
  }
): Promise<void> {
  const safeId = payload.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  const path = `applications/${safeId}`;
  try {
    await setDoc(doc(db, 'applications', safeId), {
      candidateUid: user.uid,
      jobId: payload.jobId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120),
      jobCode: payload.jobCode.slice(0, 40),
      jobTitle: payload.jobTitle.slice(0, 160),
      domain: payload.domain.slice(0, 80),
      location: payload.location.slice(0, 120),
      salary: payload.salary.slice(0, 60),
      candidateName: payload.candidateName.slice(0, 120),
      status: 'Applied',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function syncPaymentRequestToCloud(
  user: User,
  payload: {
    id: string;
    employerName: string;
    planName: 'Starter Verified Post' | 'Growth Hiring Pack' | 'Enterprise Resume Bank';
    amountInr: number;
  }
): Promise<void> {
  const safeId = payload.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  const path = `payments/${safeId}`;
  try {
    await setDoc(doc(db, 'payments', safeId), {
      employerUid: user.uid,
      employerName: payload.employerName.slice(0, 120),
      planName: payload.planName,
      amountInr: payload.amountInr,
      status: 'Pending Verification',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updatePaymentStatusInCloud(
  paymentId: string,
  status: 'Paid' | 'Rejected' | 'Refunded'
): Promise<void> {
  const safeId = paymentId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  const path = `payments/${safeId}`;
  try {
    await updateDoc(doc(db, 'payments', safeId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// =========================================================================
// External Admin Dashboard Review Collections (Candidates & Employers)
// =========================================================================

export type ReviewStatus = 'Pending' | 'Approved' | 'Needs Correction' | 'Rejected';

export const ADMIN_EMAIL = 'cvforvcs@gmail.com';

export interface CloudCandidateSubmission {
  id: string;
  ownerUid?: string;
  fullName: string;
  email: string;
  mobile: string;
  city: string;
  qualification: string;
  domain: string;
  experience: string;
  currentCtc?: string;
  noticePeriod?: string;
  jobCode?: string;
  jobTitle: string;
  resumeFileName: string;
  coverNote?: string;
  reviewStatus: ReviewStatus;
  adminComment: string;
  reviewedBy?: string;
  reviewedAtLabel?: string;
  createdAtLabel?: string;
}

export interface CloudEmployerRequirement {
  id: string;
  ownerUid?: string;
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
  reviewStatus: ReviewStatus;
  adminComment: string;
  reviewedBy?: string;
  reviewedAtLabel?: string;
  createdAtLabel?: string;
}

function sanitizeDocId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120) || `doc_${Date.now()}`;
}

export function isAuthorizedAdminUser(user: User | null): boolean {
  if (!user || !user.emailVerified || !user.email) return false;
  const emailMatches = user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase();
  const hasGoogleProvider = user.providerData.some((p) => p.providerId === 'google.com');
  return emailMatches && hasGoogleProvider;
}

export async function signInAdminWithGoogleCloud(): Promise<{ user: User; authorized: boolean }> {
  const result = await signInWithPopup(auth, adminGoogleProvider);
  const user = result.user;
  const authorized = isAuthorizedAdminUser(user);
  if (!authorized) {
    await signOut(auth);
  }
  return { user, authorized };
}

export async function submitCandidateToCloud(
  payload: Omit<CloudCandidateSubmission, 'reviewStatus' | 'adminComment' | 'reviewedBy' | 'reviewedAtLabel' | 'createdAtLabel'> & {
    reviewStatus?: ReviewStatus;
    adminComment?: string;
  },
  user?: User | null
): Promise<void> {
  const safeId = sanitizeDocId(payload.id);
  const path = `candidateSubmissions/${safeId}`;
  const adminSubmitting = isAuthorizedAdminUser(user ?? null);
  try {
    const docData: Record<string, unknown> = {
      fullName: payload.fullName.trim().slice(0, 120) || 'Candidate',
      email: payload.email.trim().slice(0, 180) || 'candidate@example.com',
      mobile: payload.mobile.trim().slice(0, 20) || '0000000000',
      city: payload.city.trim().slice(0, 100) || 'India',
      qualification: payload.qualification.trim().slice(0, 100) || 'B.Pharm',
      domain: payload.domain.trim().slice(0, 100) || 'Quality Assurance',
      experience: payload.experience.trim().slice(0, 60) || 'Fresher',
      currentCtc: (payload.currentCtc || 'As per industry').trim().slice(0, 60),
      noticePeriod: (payload.noticePeriod || 'Immediate').trim().slice(0, 60),
      jobCode: (payload.jobCode || 'DIRECT').trim().slice(0, 40),
      jobTitle: payload.jobTitle.trim().slice(0, 160) || 'Pharma Application',
      resumeFileName: payload.resumeFileName.trim().slice(0, 200) || 'Resume.pdf',
      coverNote: (payload.coverNote || '').trim().slice(0, 1500),
      reviewStatus: adminSubmitting && payload.reviewStatus ? payload.reviewStatus : 'Pending',
      adminComment: adminSubmitting && payload.adminComment ? payload.adminComment.slice(0, 1500) : '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (user?.emailVerified) {
      docData.ownerUid = user.uid;
    }
    await setDoc(doc(db, 'candidateSubmissions', safeId), docData);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function submitEmployerRequirementToCloud(
  payload: Omit<CloudEmployerRequirement, 'reviewStatus' | 'adminComment' | 'reviewedBy' | 'reviewedAtLabel' | 'createdAtLabel'> & {
    reviewStatus?: ReviewStatus;
    adminComment?: string;
  },
  user?: User | null
): Promise<void> {
  const safeId = sanitizeDocId(payload.id);
  const path = `employerRequirements/${safeId}`;
  const adminSubmitting = isAuthorizedAdminUser(user ?? null);
  try {
    const docData: Record<string, unknown> = {
      companyName: payload.companyName.trim().slice(0, 160) || 'Pharma Employer',
      companyType: payload.companyType,
      contactPerson: payload.contactPerson.trim().slice(0, 120) || 'HR Team',
      email: payload.email.trim().slice(0, 180) || 'hr@example.com',
      mobile: payload.mobile.trim().slice(0, 20) || '0000000000',
      jobTitle: payload.jobTitle.trim().slice(0, 160) || 'Pharma Requirement',
      domain: payload.domain.trim().slice(0, 100) || 'Quality Assurance',
      location: payload.location.trim().slice(0, 120) || 'Jaipur, Rajasthan',
      experience: payload.experience.trim().slice(0, 60) || '2 - 5 Years',
      salary: payload.salary.trim().slice(0, 60) || 'Best in Industry',
      vacancies: payload.vacancies.trim().slice(0, 20) || '1',
      qualification: payload.qualification.trim().slice(0, 120) || 'B.Pharm / M.Pharm',
      jobType: payload.jobType.trim().slice(0, 60) || 'Full-Time · On-Site',
      jobDescription: payload.jobDescription.trim().slice(0, 3000) || 'Corporate pharma hiring mandate.',
      reviewStatus: adminSubmitting && payload.reviewStatus ? payload.reviewStatus : 'Pending',
      adminComment: adminSubmitting && payload.adminComment ? payload.adminComment.slice(0, 1500) : '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (user?.emailVerified) {
      docData.ownerUid = user.uid;
    }
    await setDoc(doc(db, 'employerRequirements', safeId), docData);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function reviewCandidateSubmissionInCloud(
  submissionId: string,
  reviewStatus: ReviewStatus,
  adminComment: string,
  reviewerEmail: string
): Promise<void> {
  const safeId = sanitizeDocId(submissionId);
  const path = `candidateSubmissions/${safeId}`;
  try {
    await updateDoc(doc(db, 'candidateSubmissions', safeId), {
      reviewStatus,
      adminComment: adminComment.trim().slice(0, 1500),
      reviewedBy: reviewerEmail.slice(0, 180),
      reviewedAtLabel: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function reviewEmployerRequirementInCloud(
  reqId: string,
  reviewStatus: ReviewStatus,
  adminComment: string,
  reviewerEmail: string
): Promise<void> {
  const safeId = sanitizeDocId(reqId);
  const path = `employerRequirements/${safeId}`;
  try {
    await updateDoc(doc(db, 'employerRequirements', safeId), {
      reviewStatus,
      adminComment: adminComment.trim().slice(0, 1500),
      reviewedBy: reviewerEmail.slice(0, 180),
      reviewedAtLabel: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCandidateSubmissionInCloud(submissionId: string): Promise<void> {
  const safeId = sanitizeDocId(submissionId);
  const path = `candidateSubmissions/${safeId}`;
  try {
    await deleteDoc(doc(db, 'candidateSubmissions', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function deleteEmployerRequirementInCloud(reqId: string): Promise<void> {
  const safeId = sanitizeDocId(reqId);
  const path = `employerRequirements/${safeId}`;
  try {
    await deleteDoc(doc(db, 'employerRequirements', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeAdminCandidateSubmissions(
  onData: (rows: CloudCandidateSubmission[]) => void,
  onError?: (err: unknown) => void
): () => void {
  const q = query(
    collection(db, 'candidateSubmissions'),
    orderBy('createdAt', 'desc'),
    limit(150)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const rows: CloudCandidateSubmission[] = snapshot.docs.map((d) => {
        const data = d.data();
        const ts = data.createdAt?.toDate ? data.createdAt.toDate() : null;
        return {
          id: d.id,
          ownerUid: typeof data.ownerUid === 'string' ? data.ownerUid : undefined,
          fullName: String(data.fullName || ''),
          email: String(data.email || ''),
          mobile: String(data.mobile || ''),
          city: String(data.city || ''),
          qualification: String(data.qualification || ''),
          domain: String(data.domain || ''),
          experience: String(data.experience || ''),
          currentCtc: data.currentCtc ? String(data.currentCtc) : undefined,
          noticePeriod: data.noticePeriod ? String(data.noticePeriod) : undefined,
          jobCode: data.jobCode ? String(data.jobCode) : undefined,
          jobTitle: String(data.jobTitle || ''),
          resumeFileName: String(data.resumeFileName || 'Resume.pdf'),
          coverNote: data.coverNote ? String(data.coverNote) : undefined,
          reviewStatus: (data.reviewStatus || 'Pending') as ReviewStatus,
          adminComment: String(data.adminComment || ''),
          reviewedBy: data.reviewedBy ? String(data.reviewedBy) : undefined,
          reviewedAtLabel: data.reviewedAtLabel ? String(data.reviewedAtLabel) : undefined,
          createdAtLabel: ts ? ts.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : 'Just now',
        };
      });
      onData(rows);
    },
    (err) => {
      console.error('Firestore Error (candidateSubmissions):', err);
      onError?.(err);
    }
  );
}

export function subscribeAdminEmployerRequirements(
  onData: (rows: CloudEmployerRequirement[]) => void,
  onError?: (err: unknown) => void
): () => void {
  const q = query(
    collection(db, 'employerRequirements'),
    orderBy('createdAt', 'desc'),
    limit(150)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const rows: CloudEmployerRequirement[] = snapshot.docs.map((d) => {
        const data = d.data();
        const ts = data.createdAt?.toDate ? data.createdAt.toDate() : null;
        return {
          id: d.id,
          ownerUid: typeof data.ownerUid === 'string' ? data.ownerUid : undefined,
          companyName: String(data.companyName || ''),
          companyType: (data.companyType === 'Leading MNC Pharma Company'
            ? 'Leading MNC Pharma Company'
            : 'Leading Indian Pharma Company'),
          contactPerson: String(data.contactPerson || ''),
          email: String(data.email || ''),
          mobile: String(data.mobile || ''),
          jobTitle: String(data.jobTitle || ''),
          domain: String(data.domain || ''),
          location: String(data.location || ''),
          experience: String(data.experience || ''),
          salary: String(data.salary || ''),
          vacancies: String(data.vacancies || '1'),
          qualification: String(data.qualification || ''),
          jobType: String(data.jobType || 'Full-Time · On-Site'),
          jobDescription: String(data.jobDescription || ''),
          reviewStatus: (data.reviewStatus || 'Pending') as ReviewStatus,
          adminComment: String(data.adminComment || ''),
          reviewedBy: data.reviewedBy ? String(data.reviewedBy) : undefined,
          reviewedAtLabel: data.reviewedAtLabel ? String(data.reviewedAtLabel) : undefined,
          createdAtLabel: ts ? ts.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : 'Just now',
        };
      });
      onData(rows);
    },
    (err) => {
      console.error('Firestore Error (employerRequirements):', err);
      onError?.(err);
    }
  );
}

// =========================================================================
// External Admin Dashboard — Full Job Posting CRUD (/jobs collection)
// =========================================================================

export type CloudJobStatus = 'Active' | 'Pending' | 'Paused' | 'Closed' | 'Cancelled';

export interface CloudJobRecord {
  id: string;
  code: string;
  title: string;
  domain: string;
  companyType: 'Leading MNC Pharma Company' | 'Leading Indian Pharma Company';
  location: string;
  regionGroup: 'Jaipur' | 'Pan India';
  experience: string;
  experienceBucket?: string;
  isFresher?: boolean;
  salary: string;
  salaryBucket?: string;
  jobType?: string;
  education?: string;
  educationGroup?: string;
  designationLevel?: string;
  skills: string[];
  summary?: string;
  responsibilities?: string[];
  requirements?: string[];
  vacancies?: string;
  postedLabel?: string;
  verified: boolean;
  adminNote?: string;
  status: CloudJobStatus;
  ownerId: string;
}

export async function saveJobToCloud(
  job: Omit<CloudJobRecord, 'ownerId'> & { ownerId?: string },
  user: User
): Promise<void> {
  const safeId = sanitizeDocId(job.id);
  const path = `jobs/${safeId}`;
  try {
    const ref = doc(db, 'jobs', safeId);
    const existingSnap = await getDoc(ref).catch(() => null);
    const ownerId =
      existingSnap && existingSnap.exists() && typeof existingSnap.data()?.ownerId === 'string'
        ? existingSnap.data().ownerId
        : job.ownerId || user.uid;

    const basePayload: Record<string, unknown> = {
      id: safeId,
      code: (job.code || `VCS-${Date.now().toString().slice(-4)}`).trim().slice(0, 40),
      title: job.title.trim().slice(0, 160),
      domain: job.domain.trim().slice(0, 80),
      companyType:
        job.companyType === 'Leading MNC Pharma Company'
          ? 'Leading MNC Pharma Company'
          : 'Leading Indian Pharma Company',
      location: job.location.trim().slice(0, 120),
      regionGroup: job.regionGroup === 'Jaipur' ? 'Jaipur' : 'Pan India',
      experience: job.experience.trim().slice(0, 40),
      experienceBucket: (job.experienceBucket || '1-3 Years').slice(0, 30),
      isFresher: Boolean(job.isFresher),
      salary: job.salary.trim().slice(0, 60),
      salaryBucket: (job.salaryBucket || '₹5 - 12 LPA').slice(0, 40),
      jobType: (job.jobType || 'Full-Time · On-Site').slice(0, 60),
      education: (job.education || 'B.Pharm / M.Pharm').slice(0, 120),
      educationGroup: (job.educationGroup || 'B.Pharm').slice(0, 40),
      designationLevel: (job.designationLevel || 'Officer / Executive').slice(0, 60),
      skills: (job.skills || []).map((s) => String(s).trim().slice(0, 60)).filter(Boolean).slice(0, 20),
      summary: (job.summary || 'Verified corporate pharmaceutical opening.').trim().slice(0, 2000),
      responsibilities: (job.responsibilities || [])
        .map((r) => String(r).trim().slice(0, 400))
        .filter(Boolean)
        .slice(0, 15),
      requirements: (job.requirements || [])
        .map((r) => String(r).trim().slice(0, 400))
        .filter(Boolean)
        .slice(0, 15),
      vacancies: (job.vacancies || '1').trim().slice(0, 20),
      postedLabel: (job.postedLabel || 'Verified Today').trim().slice(0, 60),
      verified: Boolean(job.verified),
      adminNote: (job.adminNote || '').trim().slice(0, 1000),
      status: job.status,
      ownerId,
      updatedAt: serverTimestamp(),
    };

    if (existingSnap && existingSnap.exists()) {
      await updateDoc(ref, basePayload);
    } else {
      await setDoc(ref, {
        ...basePayload,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateJobStatusInCloud(
  jobId: string,
  status: CloudJobStatus,
  verified?: boolean,
  adminNote?: string
): Promise<void> {
  const safeId = sanitizeDocId(jobId);
  const path = `jobs/${safeId}`;
  try {
    const patch: Record<string, unknown> = {
      status,
      updatedAt: serverTimestamp(),
    };
    if (verified !== undefined) patch.verified = verified;
    if (adminNote !== undefined) patch.adminNote = adminNote.trim().slice(0, 1000);
    await updateDoc(doc(db, 'jobs', safeId), patch);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteJobFromCloud(jobId: string): Promise<void> {
  const safeId = sanitizeDocId(jobId);
  const path = `jobs/${safeId}`;
  try {
    await deleteDoc(doc(db, 'jobs', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeCloudJobs(
  onData: (rows: CloudJobRecord[]) => void,
  onError?: (err: unknown) => void
): () => void {
  const q = query(collection(db, 'jobs'), orderBy('updatedAt', 'desc'), limit(200));
  return onSnapshot(
    q,
    (snapshot) => {
      const rows: CloudJobRecord[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          code: String(data.code || ''),
          title: String(data.title || ''),
          domain: String(data.domain || 'Quality Assurance'),
          companyType:
            data.companyType === 'Leading MNC Pharma Company'
              ? 'Leading MNC Pharma Company'
              : 'Leading Indian Pharma Company',
          location: String(data.location || 'Jaipur, Rajasthan'),
          regionGroup: data.regionGroup === 'Jaipur' ? 'Jaipur' : 'Pan India',
          experience: String(data.experience || '2 - 5 Years'),
          experienceBucket: data.experienceBucket ? String(data.experienceBucket) : undefined,
          isFresher: Boolean(data.isFresher),
          salary: String(data.salary || 'Best in Industry'),
          salaryBucket: data.salaryBucket ? String(data.salaryBucket) : undefined,
          jobType: data.jobType ? String(data.jobType) : undefined,
          education: data.education ? String(data.education) : undefined,
          educationGroup: data.educationGroup ? String(data.educationGroup) : undefined,
          designationLevel: data.designationLevel ? String(data.designationLevel) : undefined,
          skills: Array.isArray(data.skills) ? data.skills.map(String) : [],
          summary: data.summary ? String(data.summary) : undefined,
          responsibilities: Array.isArray(data.responsibilities)
            ? data.responsibilities.map(String)
            : undefined,
          requirements: Array.isArray(data.requirements) ? data.requirements.map(String) : undefined,
          vacancies: data.vacancies ? String(data.vacancies) : '1',
          postedLabel: data.postedLabel ? String(data.postedLabel) : 'Verified Today',
          verified: Boolean(data.verified ?? true),
          adminNote: data.adminNote ? String(data.adminNote) : '',
          status: (data.status || 'Active') as CloudJobStatus,
          ownerId: String(data.ownerId || ''),
        };
      });
      onData(rows);
    },
    (err) => {
      console.error('Firestore Error (jobs):', err);
      onError?.(err);
    }
  );
}

