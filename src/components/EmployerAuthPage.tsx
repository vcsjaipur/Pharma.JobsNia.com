import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Building2,
  CheckCircle2,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { BRAND } from '../data/jobs';
import { hashPasswordLocal } from '../types/candidate';
import type { EmployerAccount } from '../types/portal';

interface EmployerAuthPageProps {
  employers: EmployerAccount[];
  currentEmployer: EmployerAccount | null;
  onCreateEmployer: (emp: EmployerAccount) => void;
  onUpdateEmployer: (emp: EmployerAccount) => void;
  onLoginSuccess: (emp: EmployerAccount) => void;
  onLoadDemoEmployer: () => void;
  onBackHome: () => void;
}

const DEMO_MOBILE_OTP = '246810';
const DEMO_EMAIL_OTP = '135790';

const inputCls =
  'w-full h-11 px-3.5 rounded-xl border border-[#E6ECF2] bg-white text-[14px] text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#16A34A]/30 focus:border-[#16A34A]';

export function EmployerAuthPage({
  employers,
  currentEmployer,
  onCreateEmployer,
  onUpdateEmployer,
  onLoginSuccess,
  onLoadDemoEmployer,
  onBackHome,
}: EmployerAuthPageProps) {
  const initialStep: 'register' | 'login' | 'verify' | 'company' | 'pending' = !currentEmployer
    ? 'register'
    : !currentEmployer.mobileVerified || !currentEmployer.emailVerified
    ? 'verify'
    : currentEmployer.profileStatus === 'not_started'
    ? 'company'
    : 'pending';

  const [step, setStep] = useState<'register' | 'login' | 'verify' | 'company' | 'pending'>(initialStep);
  const [error, setError] = useState('');

  // Step 1 fields
  const [companyType, setCompanyType] = useState<'Leading MNC Pharma Company' | 'Leading Indian Pharma Company'>('Leading Indian Pharma Company');
  const [contactName, setContactName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // OTP fields
  const [targetEmp, setTargetEmp] = useState<EmployerAccount | null>(currentEmployer);
  const [mobileOtp, setMobileOtp] = useState('');
  const [emailOtp, setEmailOtp] = useState('');

  // Step 2 company profile fields
  const [website, setWebsite] = useState(currentEmployer?.companyProfile.website || '');
  const [location, setLocation] = useState(currentEmployer?.companyProfile.location || '');
  const [companySize, setCompanySize] = useState(currentEmployer?.companyProfile.companySize || '250 - 1,000 Employees');
  const [about, setAbout] = useState(currentEmployer?.companyProfile.about || '');

  // Login fields
  const [loginId, setLoginId] = useState('');
  const [loginPass, setLoginPass] = useState('');

  const handleRegister = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const digits = mobile.replace(/\D/g, '');
    if (!contactName.trim() || digits.length !== 10 || !email.includes('@') || password.length < 6) {
      setError('Please enter valid Contact Name, 10-digit Mobile, Email, and Password (min 6 chars).');
      return;
    }
    const emp: EmployerAccount = {
      id: `emp_${Date.now()}`,
      role: 'Employer',
      contactName: contactName.trim(),
      mobile: digits,
      email: email.trim().toLowerCase(),
      passwordHash: hashPasswordLocal(password),
      mobileVerified: false,
      emailVerified: false,
      isVerifiedEmployer: false,
      profileStatus: 'not_started',
      companyProfile: {
        companyType,
        website: '',
        location: '',
        companySize: '250 - 1,000 Employees',
        about: '',
        industry: 'Pharmaceuticals Only',
      },
      createdAt: new Date().toISOString(),
      postedJobs: [],
      savedCandidateIds: [],
      talentPools: [],
    };
    onCreateEmployer(emp);
    setTargetEmp(emp);
    setStep('verify');
  };

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const id = loginId.trim().toLowerCase();
    const digits = id.replace(/\D/g, '');
    const found = employers.find(
      (emp) => emp.email.toLowerCase() === id || (digits.length === 10 && emp.mobile === digits)
    );
    if (!found || found.passwordHash !== hashPasswordLocal(loginPass)) {
      setError('Invalid employer credentials. Please try again or use Demo Verified Employer.');
      return;
    }
    onLoginSuccess(found);
  };

  const handleCompanySubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!targetEmp) return;
    if (!location.trim()) {
      setError('Please enter your Company Location.');
      return;
    }
    const updated: EmployerAccount = {
      ...targetEmp,
      profileStatus: 'submitted',
      companyProfile: {
        companyType: targetEmp.companyProfile.companyType,
        website: website.trim(),
        location: location.trim(),
        companySize,
        about: about.trim(),
        industry: 'Pharmaceuticals Only',
      },
    };
    onUpdateEmployer(updated);
    setTargetEmp(updated);
    setStep('pending');
  };

  const handleVerifyEmployerNow = () => {
    if (!targetEmp) return;
    const verified: EmployerAccount = {
      ...targetEmp,
      isVerifiedEmployer: true,
      profileStatus: 'verified',
    };
    onUpdateEmployer(verified);
    onLoginSuccess(verified);
  };

  return (
    <main className="bg-[#F7F9FC] min-h-[calc(100vh-140px)] py-10 sm:py-14">
      <div className="max-w-xl mx-auto px-4 sm:px-6">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-500 hover:text-[#15803D] mb-5 cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Home</span>
        </button>

        <div className="bg-white rounded-2xl border border-[#E6ECF2] shadow-card overflow-hidden">
          <div className="px-6 pt-6 pb-4 border-b border-[#E6ECF2]">
            <div className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#15803D] mb-2">
              <Building2 className="h-4 w-4" aria-hidden="true" />
              <span>Verified Pharma Employer Portal · {BRAND.name}</span>
            </div>
            <h1 className="font-display text-2xl font-semibold text-slate-900">
              {step === 'register' && 'Employer Registration'}
              {step === 'login' && 'Employer Login'}
              {step === 'verify' && 'Verify Mobile & Email'}
              {step === 'company' && 'Company Profile'}
              {step === 'pending' && 'Under VCS Verification'}
            </h1>
            <p className="mt-1 text-[13px] text-slate-500">
              {BRAND.websitePrimaryLabel}
            </p>

            {(step === 'register' || step === 'login') && (
              <div className="mt-5 grid grid-cols-2 gap-1 p-1 bg-[#F7F9FC] rounded-xl text-[13px] font-medium">
                <button
                  type="button"
                  onClick={() => { setStep('register'); setError(''); }}
                  className={`py-2 rounded-lg cursor-pointer ${step === 'register' ? 'bg-white text-[#15803D] shadow-sm font-semibold' : 'text-slate-600'}`}
                >
                  Register Employer
                </button>
                <button
                  type="button"
                  onClick={() => { setStep('login'); setError(''); }}
                  className={`py-2 rounded-lg cursor-pointer ${step === 'login' ? 'bg-white text-[#15803D] shadow-sm font-semibold' : 'text-slate-600'}`}
                >
                  Employer Login
                </button>
              </div>
            )}
          </div>

          <div className="p-6 sm:p-7 space-y-5">
            {error && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-[13px] text-red-700">
                {error}
              </div>
            )}

            {step === 'register' && (
              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <label className="block text-[13px] font-medium text-slate-700 mb-1.5">Role</label>
                  <div className="px-3.5 py-2.5 rounded-xl bg-[#F0FDF4] border border-green-200 text-[14px] font-medium text-[#15803D]">
                    Employer — Corporate Pharmaceutical Hiring Only
                  </div>
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-slate-700 mb-1.5">Company Type</label>
                  <select
                    value={companyType}
                    onChange={(e) => setCompanyType(e.target.value as typeof companyType)}
                    className={inputCls}
                  >
                    <option value="Leading Indian Pharma Company">Leading Indian Pharma Company</option>
                    <option value="Leading MNC Pharma Company">Leading MNC Pharma Company</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-slate-700 mb-1.5">Contact Person Name *</label>
                  <input required value={contactName} onChange={(e) => setContactName(e.target.value)} className={inputCls} placeholder="Full Name" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[13px] font-medium text-slate-700 mb-1.5">Mobile Number *</label>
                    <input required maxLength={10} value={mobile} onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))} className={`${inputCls} tabular-nums`} placeholder="10-digit mobile" />
                  </div>
                  <div>
                    <label className="block text-[13px] font-medium text-slate-700 mb-1.5">Corporate Email *</label>
                    <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} placeholder="hr@company.com" />
                  </div>
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-slate-700 mb-1.5">Create Password *</label>
                  <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputCls} placeholder="Min 6 characters" />
                </div>
                <button
                  type="submit"
                  className="w-full h-11 rounded-xl bg-[#16A34A] text-white text-[14px] font-semibold hover:bg-[#15803D] cursor-pointer"
                >
                  Create Employer Account
                </button>
                <div className="pt-3 border-t border-[#E6ECF2] text-center">
                  <button
                    type="button"
                    onClick={onLoadDemoEmployer}
                    className="text-[13px] font-semibold text-[#15803D] hover:underline cursor-pointer"
                  >
                    Try Demo Verified Employer Dashboard
                  </button>
                </div>
              </form>
            )}

            {step === 'login' && (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-[13px] font-medium text-slate-700 mb-1.5">Email or Mobile</label>
                  <input required value={loginId} onChange={(e) => setLoginId(e.target.value)} className={inputCls} placeholder="hr@example.com or 9829000111" />
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-slate-700 mb-1.5">Password</label>
                  <input required type="password" value={loginPass} onChange={(e) => setLoginPass(e.target.value)} className={inputCls} placeholder="Password" />
                </div>
                <button
                  type="submit"
                  className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-[#16A34A] text-white text-[14px] font-semibold hover:bg-[#15803D] cursor-pointer"
                >
                  <Lock className="h-4 w-4" aria-hidden="true" />
                  <span>Login to Employer Dashboard</span>
                </button>
                <div className="pt-3 border-t border-[#E6ECF2] text-center">
                  <button
                    type="button"
                    onClick={onLoadDemoEmployer}
                    className="text-[13px] font-semibold text-[#15803D] hover:underline cursor-pointer"
                  >
                    Try Demo Verified Employer Dashboard
                  </button>
                </div>
              </form>
            )}

            {step === 'verify' && targetEmp && (
              <div className="space-y-4">
                <div className="text-[12px] font-semibold text-[#15803D] inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  Step 1 of 3 — Mobile OTP &amp; Email Verification
                </div>

                <div className={`p-4 rounded-xl border space-y-2 ${targetEmp.mobileVerified ? 'bg-[#F0FDF4] border-green-200' : 'bg-[#F7F9FC] border-[#E6ECF2]'}`}>
                  <div className="flex items-center justify-between text-[13px] font-semibold">
                    <span className="inline-flex items-center gap-1.5 tabular-nums"><Phone className="h-4 w-4 text-[#16A34A]" /> {targetEmp.mobile}</span>
                    {targetEmp.mobileVerified && <span className="text-[#15803D] inline-flex items-center gap-1"><CheckCircle2 className="h-4 w-4" /> Mobile Verified</span>}
                  </div>
                  {!targetEmp.mobileVerified && (
                    <div className="flex gap-2">
                      <input value={mobileOtp} onChange={(e) => setMobileOtp(e.target.value.replace(/\D/g, '').slice(0, 6))} placeholder={`Demo OTP: ${DEMO_MOBILE_OTP}`} className="flex-1 h-10 px-3 rounded-lg bg-white border border-[#E6ECF2] text-[13px] tabular-nums" />
                      <button
                        type="button"
                        onClick={() => {
                          if (mobileOtp !== DEMO_MOBILE_OTP) { setError(`Enter demo OTP ${DEMO_MOBILE_OTP}`); return; }
                          setError('');
                          const u = { ...targetEmp, mobileVerified: true };
                          setTargetEmp(u);
                          onUpdateEmployer(u);
                        }}
                        className="px-4 h-10 rounded-lg bg-[#16A34A] text-white text-[13px] font-semibold cursor-pointer"
                      >
                        Verify
                      </button>
                    </div>
                  )}
                </div>

                <div className={`p-4 rounded-xl border space-y-2 ${targetEmp.emailVerified ? 'bg-[#F0FDF4] border-green-200' : 'bg-[#F7F9FC] border-[#E6ECF2]'}`}>
                  <div className="flex items-center justify-between text-[13px] font-semibold">
                    <span className="inline-flex items-center gap-1.5 truncate"><Mail className="h-4 w-4 text-[#1D6FD8]" /> {targetEmp.email}</span>
                    {targetEmp.emailVerified && <span className="text-[#15803D] inline-flex items-center gap-1"><CheckCircle2 className="h-4 w-4" /> Email Verified</span>}
                  </div>
                  {!targetEmp.emailVerified && (
                    <div className="flex gap-2">
                      <input value={emailOtp} onChange={(e) => setEmailOtp(e.target.value.replace(/\D/g, '').slice(0, 6))} placeholder={`Demo OTP: ${DEMO_EMAIL_OTP}`} className="flex-1 h-10 px-3 rounded-lg bg-white border border-[#E6ECF2] text-[13px] tabular-nums" />
                      <button
                        type="button"
                        onClick={() => {
                          if (emailOtp !== DEMO_EMAIL_OTP) { setError(`Enter demo OTP ${DEMO_EMAIL_OTP}`); return; }
                          setError('');
                          const u = { ...targetEmp, emailVerified: true };
                          setTargetEmp(u);
                          onUpdateEmployer(u);
                        }}
                        className="px-4 h-10 rounded-lg bg-[#16A34A] text-white text-[13px] font-semibold cursor-pointer"
                      >
                        Verify
                      </button>
                    </div>
                  )}
                </div>

                {targetEmp.mobileVerified && targetEmp.emailVerified && (
                  <button
                    type="button"
                    onClick={() => setStep('company')}
                    className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-[#16A34A] text-white text-[14px] font-semibold hover:bg-[#15803D] cursor-pointer"
                  >
                    <span>Continue to Company Profile</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            )}

            {step === 'company' && targetEmp && (
              <form onSubmit={handleCompanySubmit} className="space-y-4">
                <div className="text-[12px] font-semibold text-[#15803D]">
                  Step 2 of 3 — Company Profile (Industry: Pharmaceuticals Only)
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-slate-700 mb-1">Company Type</label>
                  <input readOnly value={targetEmp.companyProfile.companyType} className={`${inputCls} bg-[#F7F9FC]`} />
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-slate-700 mb-1">Company Website</label>
                  <input value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://www.example-pharma.com" className={inputCls} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[13px] font-medium text-slate-700 mb-1">Company Location *</label>
                    <input required value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Ahmedabad, Gujarat" className={inputCls} />
                  </div>
                  <div>
                    <label className="block text-[13px] font-medium text-slate-700 mb-1">Company Size</label>
                    <select value={companySize} onChange={(e) => setCompanySize(e.target.value)} className={inputCls}>
                      <option>50 - 250 Employees</option>
                      <option>250 - 1,000 Employees</option>
                      <option>1,000 - 5,000 Employees</option>
                      <option>5,000+ Employees</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-slate-700 mb-1">About Company (Generic — No Real Brand Name)</label>
                  <textarea rows={3} value={about} onChange={(e) => setAbout(e.target.value)} placeholder="WHO-GMP / USFDA approved formulations & API manufacturing company..." className="w-full p-3 rounded-xl border border-[#E6ECF2] text-[14px]" />
                </div>
                <button
                  type="submit"
                  className="w-full h-11 rounded-xl bg-[#16A34A] text-white text-[14px] font-semibold hover:bg-[#15803D] cursor-pointer"
                >
                  Submit For VCS Verification
                </button>
              </form>
            )}

            {step === 'pending' && targetEmp && (
              <div className="text-center space-y-4 py-4">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#F0FDF4] text-[#16A34A]">
                  <BadgeCheck className="h-7 w-7" aria-hidden="true" />
                </div>
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  Company Profile Submitted For Verification
                </h2>
                <p className="text-[13px] text-slate-600">
                  Step 3 of 3 — Once verified by Vardhman Consultancy Services, you receive the <strong>VCS Verified Employer Badge</strong> and full access to Talent Search &amp; Resume Bank.
                </p>
                <button
                  type="button"
                  onClick={handleVerifyEmployerNow}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#16A34A] text-white text-[14px] font-semibold hover:bg-[#15803D] cursor-pointer"
                >
                  <BadgeCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Activate VCS Verified Employer (Demo)</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
