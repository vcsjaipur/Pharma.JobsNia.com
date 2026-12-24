import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  KeyRound,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { BRAND, type PharmaJob } from '../data/jobs';
import {
  createEmptyFormData,
  hashPasswordLocal,
  type CandidateAccount,
} from '../types/candidate';

export type AuthMode = 'register' | 'login' | 'forgot' | 'verify';

interface AuthPageProps {
  initialMode: AuthMode;
  accounts: CandidateAccount[];
  currentAccount: CandidateAccount | null;
  pendingJob: PharmaJob | null;
  redirectNotice: string | null;
  onCreateAccount: (account: CandidateAccount) => void;
  onUpdateAccount: (account: CandidateAccount) => void;
  onLoginSuccess: (account: CandidateAccount) => void;
  onProceedToApplication: () => void;
  onLoadDemoVerifiedCandidate: () => void;
  onBackHome: () => void;
}

const DEMO_MOBILE_OTP = '246810';
const DEMO_EMAIL_OTP = '135790';

export function AuthPage({
  initialMode,
  accounts,
  currentAccount,
  pendingJob,
  redirectNotice,
  onCreateAccount,
  onUpdateAccount,
  onLoginSuccess,
  onProceedToApplication,
  onLoadDemoVerifiedCandidate,
  onBackHome,
}: AuthPageProps) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  // Register state
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);

  // OTP Verification state
  const [activeVerifyAccount, setActiveVerifyAccount] = useState<CandidateAccount | null>(
    currentAccount
  );

  useEffect(() => {
    setMode(initialMode);
    setError('');
    setInfoMsg('');
  }, [initialMode]);

  useEffect(() => {
    if (currentAccount) {
      setActiveVerifyAccount(currentAccount);
    }
  }, [currentAccount]);
  const [mobileOtpInput, setMobileOtpInput] = useState('');
  const [emailOtpInput, setEmailOtpInput] = useState('');
  const [mobileOtpError, setMobileOtpError] = useState('');
  const [emailOtpError, setEmailOtpError] = useState('');

  // Login state
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Forgot password state
  const [forgotIdentifier, setForgotIdentifier] = useState('');
  const [forgotOtpSent, setForgotOtpSent] = useState(false);
  const [forgotOtpInput, setForgotOtpInput] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const handleRegisterSubmit = (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setInfoMsg('');

    const cleanName = fullName.trim();
    const cleanMobile = mobile.replace(/\D/g, '');
    const cleanEmail = email.trim().toLowerCase();

    if (cleanName.length < 2) {
      setError('Please enter your Full Name.');
      return;
    }
    if (cleanMobile.length !== 10) {
      setError('Please enter a valid 10-digit Mobile Number.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid Email ID.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Create Password and Confirm Password do not match.');
      return;
    }
    if (!agreeTerms) {
      setError('Please agree to the Privacy Policy and Terms to continue.');
      return;
    }

    const exists = accounts.find(
      (acc) => acc.email.toLowerCase() === cleanEmail || acc.mobile === cleanMobile
    );
    if (exists) {
      setError('An account with this Email or Mobile already exists. Please Login instead.');
      return;
    }

    const newAccount: CandidateAccount = {
      id: `cand_${Date.now()}`,
      role: 'Job Seeker',
      fullName: cleanName,
      mobile: cleanMobile,
      email: cleanEmail,
      passwordHash: hashPasswordLocal(password),
      mobileVerified: false,
      emailVerified: false,
      isVerifiedCandidate: false,
      formStatus: 'not_started',
      createdAt: new Date().toISOString(),
      formData: createEmptyFormData({
        fullName: cleanName,
        mobile: cleanMobile,
        email: cleanEmail,
        jobTitle: pendingJob?.title,
        domain: pendingJob?.domain,
      }),
      appliedJobs: [],
    };

    onCreateAccount(newAccount);
    setActiveVerifyAccount(newAccount);
    setMode('verify');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleVerifyMobileOtp = () => {
    if (!activeVerifyAccount) return;
    setMobileOtpError('');
    if (mobileOtpInput.trim() !== DEMO_MOBILE_OTP) {
      setMobileOtpError(`Please enter the 6-digit demo OTP (${DEMO_MOBILE_OTP}).`);
      return;
    }
    const updated: CandidateAccount = { ...activeVerifyAccount, mobileVerified: true };
    setActiveVerifyAccount(updated);
    onUpdateAccount(updated);
  };

  const handleVerifyEmailOtp = () => {
    if (!activeVerifyAccount) return;
    setEmailOtpError('');
    if (emailOtpInput.trim() !== DEMO_EMAIL_OTP) {
      setEmailOtpError(`Please enter the 6-digit demo OTP (${DEMO_EMAIL_OTP}).`);
      return;
    }
    const updated: CandidateAccount = { ...activeVerifyAccount, emailVerified: true };
    setActiveVerifyAccount(updated);
    onUpdateAccount(updated);
  };

  const handleInstantEmailLinkVerify = () => {
    if (!activeVerifyAccount) return;
    setEmailOtpError('');
    const updated: CandidateAccount = { ...activeVerifyAccount, emailVerified: true };
    setActiveVerifyAccount(updated);
    onUpdateAccount(updated);
  };

  const handleLoginSubmit = (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setInfoMsg('');

    const id = loginIdentifier.trim().toLowerCase();
    const digits = id.replace(/\D/g, '');
    const account = accounts.find(
      (acc) => acc.email.toLowerCase() === id || (digits.length === 10 && acc.mobile === digits)
    );
    if (!account) {
      setError('No registered account found with that Email or Mobile.');
      return;
    }
    if (account.passwordHash !== hashPasswordLocal(loginPassword)) {
      setError('Incorrect password. Please try again or use Forgot Password.');
      return;
    }
    onLoginSuccess(account);
  };

  const handleForgotSubmit = (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setInfoMsg('');

    const id = forgotIdentifier.trim().toLowerCase();
    const digits = id.replace(/\D/g, '');
    const account = accounts.find(
      (acc) => acc.email.toLowerCase() === id || (digits.length === 10 && acc.mobile === digits)
    );
    if (!account) {
      setError('Account not found. Please check your Email ID or Mobile Number.');
      return;
    }

    if (!forgotOtpSent) {
      setForgotOtpSent(true);
      setInfoMsg(`Verification code sent to ${account.email} & ${account.mobile} (Demo OTP: ${DEMO_MOBILE_OTP}).`);
      return;
    }

    if (forgotOtpInput.trim() !== DEMO_MOBILE_OTP) {
      setError(`Please enter the 6-digit demo OTP (${DEMO_MOBILE_OTP}).`);
      return;
    }
    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }

    const updated: CandidateAccount = {
      ...account,
      passwordHash: hashPasswordLocal(newPassword),
    };
    onUpdateAccount(updated);
    setForgotOtpSent(false);
    setForgotOtpInput('');
    setNewPassword('');
    setMode('login');
    setInfoMsg('Password reset successfully. Please login with your new password.');
  };

  const verifyTarget = activeVerifyAccount || currentAccount;
  const bothVerified = Boolean(verifyTarget?.mobileVerified && verifyTarget?.emailVerified);

  return (
    <main className="bg-[#F7F9FC] min-h-[calc(100vh-140px)] py-10 sm:py-14">
      <div className="max-w-xl mx-auto px-4 sm:px-6">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-500 hover:text-[#1D6FD8] transition-colors mb-5 cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Home</span>
        </button>

        {/* Contextual redirect banner when clicking Apply Now while logged out */}
        {(redirectNotice || pendingJob) && mode !== 'verify' && (
          <div className="mb-5 rounded-xl bg-[#EFF6FF] border border-blue-200/70 px-4 py-3.5 text-[13px] text-slate-800 space-y-1">
            <div className="font-semibold text-[#1D6FD8] inline-flex items-center gap-1.5">
              <BadgeCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{redirectNotice || 'Please Complete Your Verified Registration To Apply To Verified Jobs.'}</span>
            </div>
            {pendingJob && (
              <p className="text-slate-600">
                Selected Job: <span className="font-medium text-slate-900">{pendingJob.title}</span> ({pendingJob.code})
              </p>
            )}
          </div>
        )}

        {/* White Clean Card */}
        <div className="bg-white rounded-2xl border border-[#E6ECF2] shadow-card overflow-hidden">
          {mode !== 'verify' && (
            <div className="px-6 pt-6 pb-4 border-b border-[#E6ECF2]">
              <div className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#1D6FD8] mb-2">
                <BadgeCheck className="h-4 w-4" aria-hidden="true" />
                <span>100% Free For Job Seekers · {BRAND.name}</span>
              </div>
              <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900">
                {mode === 'register' && 'Create Verified Profile'}
                {mode === 'login' && 'Candidate Login'}
                {mode === 'forgot' && 'Reset Password'}
              </h1>
              <p className="mt-1 text-[13px] text-slate-500">
                {BRAND.websitePrimaryLabel}
              </p>

              {/* Clean segmented tab switcher */}
              <div className="mt-5 grid grid-cols-3 gap-1 p-1 bg-[#F7F9FC] rounded-xl text-[13px] font-medium">
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setError('');
                    setInfoMsg('');
                  }}
                  className={`py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    mode === 'register'
                      ? 'bg-white text-[#1D6FD8] shadow-sm font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Register
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError('');
                    setInfoMsg('');
                  }}
                  className={`py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    mode === 'login'
                      ? 'bg-white text-[#1D6FD8] shadow-sm font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('forgot');
                    setError('');
                    setInfoMsg('');
                  }}
                  className={`py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    mode === 'forgot'
                      ? 'bg-white text-[#1D6FD8] shadow-sm font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Forgot Password
                </button>
              </div>
            </div>
          )}

          <div className="p-6 sm:p-7">
            {error && (
              <div className="mb-5 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-[13px] text-red-700">
                {error}
              </div>
            )}
            {infoMsg && (
              <div className="mb-5 rounded-xl bg-[#F0FDF4] border border-green-200 px-4 py-3 text-[13px] text-[#15803D]">
                {infoMsg}
              </div>
            )}

            {/* STEP 1A: CREATE ACCOUNT FORM */}
            {mode === 'register' && (
              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                <div>
                  <label className="block text-[13px] font-medium text-slate-700 mb-1.5">
                    Select Role
                  </label>
                  <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#EFF6FF] border border-blue-200/80 text-[14px] font-medium text-[#1D6FD8]">
                    <UserCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Job Seeker — Verified Corporate Pharma Candidate</span>
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-name" className="block text-[13px] font-medium text-slate-700 mb-1.5">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full h-11 px-3.5 rounded-xl border border-[#E6ECF2] text-[14px] focus:outline-none focus:ring-2 focus:ring-[#1D6FD8]/30 focus:border-[#1D6FD8]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="reg-mobile" className="block text-[13px] font-medium text-slate-700 mb-1.5">
                      Mobile Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="reg-mobile"
                      type="tel"
                      required
                      maxLength={10}
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                      placeholder="10-digit mobile"
                      className="w-full h-11 px-3.5 rounded-xl border border-[#E6ECF2] text-[14px] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1D6FD8]/30 focus:border-[#1D6FD8]"
                    />
                  </div>
                  <div>
                    <label htmlFor="reg-email" className="block text-[13px] font-medium text-slate-700 mb-1.5">
                      Email ID <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="reg-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full h-11 px-3.5 rounded-xl border border-[#E6ECF2] text-[14px] focus:outline-none focus:ring-2 focus:ring-[#1D6FD8]/30 focus:border-[#1D6FD8]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="reg-pass" className="block text-[13px] font-medium text-slate-700 mb-1.5">
                      Create Password <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="reg-pass"
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min 6 characters"
                      className="w-full h-11 px-3.5 rounded-xl border border-[#E6ECF2] text-[14px] focus:outline-none focus:ring-2 focus:ring-[#1D6FD8]/30 focus:border-[#1D6FD8]"
                    />
                  </div>
                  <div>
                    <label htmlFor="reg-confirm" className="block text-[13px] font-medium text-slate-700 mb-1.5">
                      Confirm Password <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="reg-confirm"
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full h-11 px-3.5 rounded-xl border border-[#E6ECF2] text-[14px] focus:outline-none focus:ring-2 focus:ring-[#1D6FD8]/30 focus:border-[#1D6FD8]"
                    />
                  </div>
                </div>

                <label className="flex items-start gap-2.5 pt-1 text-[13px] text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agreeTerms}
                    onChange={(e) => setAgreeTerms(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-[#1D6FD8] rounded shrink-0"
                  />
                  <span>
                    I agree to the Privacy Policy &amp; Terms of{' '}
                    <span className="font-medium text-slate-800">{BRAND.name}</span> ({BRAND.websitePrimaryLabel}).
                  </span>
                </label>

                <button
                  type="submit"
                  className="w-full h-11 mt-2 rounded-xl bg-[#1D6FD8] text-white text-[14px] font-semibold hover:bg-[#1558B0] transition-colors cursor-pointer"
                >
                  Create Verified Profile
                </button>

                <div className="pt-4 mt-4 border-t border-[#E6ECF2] text-center space-y-2">
                  <p className="text-[12px] text-slate-500">
                    Want to explore One-Click Apply right away?
                  </p>
                  <button
                    type="button"
                    onClick={onLoadDemoVerifiedCandidate}
                    className="text-[13px] font-semibold text-[#15803D] hover:underline cursor-pointer"
                  >
                    Load Demo Pre-Filled Verified Candidate
                  </button>
                </div>
              </form>
            )}

            {/* STEP 1B: MOBILE OTP + EMAIL VERIFICATION */}
            {mode === 'verify' && verifyTarget && (
              <div className="space-y-6">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#1D6FD8] mb-1.5">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    <span>Step 1 of 2 — Verify Contact Details</span>
                  </div>
                  <h1 className="font-display text-2xl font-semibold text-slate-900">
                    Verify Mobile &amp; Email
                  </h1>
                  <p className="mt-1 text-[13px] text-slate-500">
                    Complete both verifications to activate your Verified Profile with {BRAND.name}.
                  </p>
                </div>

                {/* Mobile OTP block */}
                <div
                  className={`rounded-xl border p-4 space-y-3 ${
                    verifyTarget.mobileVerified
                      ? 'bg-[#F0FDF4] border-green-200'
                      : 'bg-[#F7F9FC] border-[#E6ECF2]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-[14px] font-semibold text-slate-900">
                      <Phone className="h-4 w-4 text-[#16A34A]" aria-hidden="true" />
                      <span className="tabular-nums">Mobile: {verifyTarget.mobile}</span>
                    </div>
                    {verifyTarget.mobileVerified && (
                      <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#15803D]">
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        Mobile Verified
                      </span>
                    )}
                  </div>

                  {!verifyTarget.mobileVerified && (
                    <div className="space-y-2">
                      <p className="text-[12px] text-slate-500">
                        Enter 6-digit OTP sent to your mobile (Demo OTP:{' '}
                        <span className="font-semibold text-slate-800 tabular-nums">{DEMO_MOBILE_OTP}</span>)
                      </p>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          maxLength={6}
                          value={mobileOtpInput}
                          onChange={(e) => setMobileOtpInput(e.target.value.replace(/\D/g, ''))}
                          placeholder="6-digit OTP"
                          aria-label="Mobile 6-digit OTP"
                          className="flex-1 h-10 px-3 rounded-lg bg-white border border-[#E6ECF2] text-[14px] tracking-widest tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1D6FD8]/30"
                        />
                        <button
                          type="button"
                          onClick={handleVerifyMobileOtp}
                          className="px-4 h-10 rounded-lg bg-[#1D6FD8] text-white text-[13px] font-semibold hover:bg-[#1558B0] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          Verify Mobile
                        </button>
                      </div>
                      {mobileOtpError && (
                        <p className="text-[12px] text-red-600">{mobileOtpError}</p>
                      )}
                    </div>
                  )}
                </div>

                {/* Email OTP / Link block */}
                <div
                  className={`rounded-xl border p-4 space-y-3 ${
                    verifyTarget.emailVerified
                      ? 'bg-[#F0FDF4] border-green-200'
                      : 'bg-[#F7F9FC] border-[#E6ECF2]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-[14px] font-semibold text-slate-900 min-w-0">
                      <Mail className="h-4 w-4 text-[#1D6FD8] shrink-0" aria-hidden="true" />
                      <span className="truncate">Email: {verifyTarget.email}</span>
                    </div>
                    {verifyTarget.emailVerified && (
                      <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#15803D] shrink-0">
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        Email Verified
                      </span>
                    )}
                  </div>

                  {!verifyTarget.emailVerified && (
                    <div className="space-y-2">
                      <p className="text-[12px] text-slate-500">
                        Enter 6-digit email OTP (Demo OTP:{' '}
                        <span className="font-semibold text-slate-800 tabular-nums">{DEMO_EMAIL_OTP}</span>) or use the quick verification link.
                      </p>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          maxLength={6}
                          value={emailOtpInput}
                          onChange={(e) => setEmailOtpInput(e.target.value.replace(/\D/g, ''))}
                          placeholder="6-digit OTP"
                          aria-label="Email 6-digit OTP"
                          className="flex-1 h-10 px-3 rounded-lg bg-white border border-[#E6ECF2] text-[14px] tracking-widest tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1D6FD8]/30"
                        />
                        <button
                          type="button"
                          onClick={handleVerifyEmailOtp}
                          className="px-4 h-10 rounded-lg bg-[#1D6FD8] text-white text-[13px] font-semibold hover:bg-[#1558B0] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          Verify Email
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={handleInstantEmailLinkVerify}
                        className="text-[12px] font-medium text-[#1D6FD8] hover:underline cursor-pointer"
                      >
                        Click here to simulate email verification link
                      </button>
                      {emailOtpError && (
                        <p className="text-[12px] text-red-600">{emailOtpError}</p>
                      )}
                    </div>
                  )}
                </div>

                {/* Success message once both verified */}
                {bothVerified && (
                  <div className="rounded-xl bg-[#EFF6FF] border border-blue-200 p-5 text-center space-y-3">
                    <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#16A34A] shadow-sm mx-auto">
                      <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <h2 className="font-display text-[17px] font-semibold text-slate-900">
                      Welcome To {BRAND.name}
                    </h2>
                    <p className="text-[13px] text-slate-600">
                      Your Verified Profile Created — <span className="font-medium text-[#15803D]">Mobile Verified · Email Verified</span>. Now complete your step-wise Application Form to apply in one click.
                    </p>
                    <button
                      type="button"
                      onClick={onProceedToApplication}
                      className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#1D6FD8] text-white text-[14px] font-semibold hover:bg-[#1558B0] transition-colors cursor-pointer"
                    >
                      <span>Complete Application Form</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* LOGIN */}
            {mode === 'login' && (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label htmlFor="login-id" className="block text-[13px] font-medium text-slate-700 mb-1.5">
                    Email ID or 10-digit Mobile
                  </label>
                  <input
                    id="login-id"
                    type="text"
                    required
                    value={loginIdentifier}
                    onChange={(e) => setLoginIdentifier(e.target.value)}
                    placeholder="name@example.com or 9829012345"
                    className="w-full h-11 px-3.5 rounded-xl border border-[#E6ECF2] text-[14px] focus:outline-none focus:ring-2 focus:ring-[#1D6FD8]/30 focus:border-[#1D6FD8]"
                  />
                </div>
                <div>
                  <label htmlFor="login-pass" className="block text-[13px] font-medium text-slate-700 mb-1.5">
                    Password
                  </label>
                  <input
                    id="login-pass"
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full h-11 px-3.5 rounded-xl border border-[#E6ECF2] text-[14px] focus:outline-none focus:ring-2 focus:ring-[#1D6FD8]/30 focus:border-[#1D6FD8]"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('forgot');
                      setError('');
                      setInfoMsg('');
                    }}
                    className="text-[12px] font-medium text-[#1D6FD8] hover:underline cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                </div>

                <button
                  type="submit"
                  className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-[#1D6FD8] text-white text-[14px] font-semibold hover:bg-[#1558B0] transition-colors cursor-pointer"
                >
                  <Lock className="h-4 w-4" aria-hidden="true" />
                  <span>Login to Verified Profile</span>
                </button>

                <div className="pt-4 mt-4 border-t border-[#E6ECF2] text-center">
                  <button
                    type="button"
                    onClick={onLoadDemoVerifiedCandidate}
                    className="text-[13px] font-semibold text-[#15803D] hover:underline cursor-pointer"
                  >
                    Try Demo Pre-Filled Verified Candidate
                  </button>
                </div>
              </form>
            )}

            {/* FORGOT PASSWORD */}
            {mode === 'forgot' && (
              <form onSubmit={handleForgotSubmit} className="space-y-4">
                <div>
                  <label htmlFor="forgot-id" className="block text-[13px] font-medium text-slate-700 mb-1.5">
                    Registered Email ID or Mobile Number
                  </label>
                  <input
                    id="forgot-id"
                    type="text"
                    required
                    value={forgotIdentifier}
                    onChange={(e) => setForgotIdentifier(e.target.value)}
                    placeholder="Enter registered email or mobile"
                    className="w-full h-11 px-3.5 rounded-xl border border-[#E6ECF2] text-[14px] focus:outline-none focus:ring-2 focus:ring-[#1D6FD8]/30 focus:border-[#1D6FD8]"
                  />
                </div>

                {forgotOtpSent && (
                  <>
                    <div>
                      <label htmlFor="forgot-otp" className="block text-[13px] font-medium text-slate-700 mb-1.5">
                        6-Digit Verification OTP
                      </label>
                      <input
                        id="forgot-otp"
                        type="text"
                        required
                        maxLength={6}
                        value={forgotOtpInput}
                        onChange={(e) => setForgotOtpInput(e.target.value.replace(/\D/g, ''))}
                        placeholder="246810"
                        className="w-full h-11 px-3.5 rounded-xl border border-[#E6ECF2] text-[14px] tracking-widest tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1D6FD8]/30"
                      />
                    </div>
                    <div>
                      <label htmlFor="forgot-newpass" className="block text-[13px] font-medium text-slate-700 mb-1.5">
                        New Password
                      </label>
                      <input
                        id="forgot-newpass"
                        type="password"
                        required
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Min 6 characters"
                        className="w-full h-11 px-3.5 rounded-xl border border-[#E6ECF2] text-[14px] focus:outline-none focus:ring-2 focus:ring-[#1D6FD8]/30"
                      />
                    </div>
                  </>
                )}

                <button
                  type="submit"
                  className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-[#1D6FD8] text-white text-[14px] font-semibold hover:bg-[#1558B0] transition-colors cursor-pointer"
                >
                  <KeyRound className="h-4 w-4" aria-hidden="true" />
                  <span>{forgotOtpSent ? 'Update Password' : 'Send Reset OTP'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
