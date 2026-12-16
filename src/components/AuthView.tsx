import { useState, FormEvent, useEffect } from 'react';
import {
  User,
  Lock,
  Gift,
  Eye,
  EyeOff,
  AlertCircle,
  Globe,
  Check,
  X,
  CheckCircle2,
} from 'lucide-react';
import { GnsLogo } from './GnsLogo';
import { GlobeHeroIllustration } from './GlobeHeroIllustration';
import {
  DEMO_PASSWORD,
  DEMO_USERNAME,
  registerUser,
  resetUserPassword,
  signInDemoUser,
  signInUser,
} from '../storage';
import { UserAccount } from '../types';

interface AuthViewProps {
  onAuthenticated: (user: UserAccount) => void;
}

type LangCode = 'en' | 'bn';

const COPY: Record<
  LangCode,
  {
    languageLabel: string;
    usernameEmailLabel: string;
    passwordLabel: string;
    forgotPassword: string;
    signInBtn: string;
    haveAccount: string;
    createAccountLink: string;
    createTitle: string;
    createSubtitle: string;
    createUsername: string;
    createPassword: string;
    passwordPlaceholder: string;
    confirmPassword: string;
    inviteCode: string;
    createBtn: string;
    alreadyAccount: string;
    signInLink: string;
  }
> = {
  en: {
    languageLabel: 'Language',
    usernameEmailLabel: 'Username',
    passwordLabel: 'Password',
    forgotPassword: 'Forgot password?',
    signInBtn: 'Sign in',
    haveAccount: 'Have an account?',
    createAccountLink: 'Create account',
    createTitle: 'Create account',
    createSubtitle: 'Welcome to GNS P2P',
    createUsername: 'Create username',
    createPassword: 'Create password',
    passwordPlaceholder: 'At least 8 characters',
    confirmPassword: 'Confirm password',
    inviteCode: 'Enter invite code',
    createBtn: 'Create account',
    alreadyAccount: 'Already have an account?',
    signInLink: 'Sign in',
  },
  bn: {
    languageLabel: 'বাংলা',
    usernameEmailLabel: 'ইউজারনেম',
    passwordLabel: 'পাসওয়ার্ড',
    forgotPassword: 'পাসওয়ার্ড ভুলে গেছেন?',
    signInBtn: 'Sign in',
    haveAccount: 'অ্যাকাউন্ট নেই?',
    createAccountLink: 'Create account',
    createTitle: 'Create account',
    createSubtitle: 'GNS P2P-তে স্বাগতম',
    createUsername: 'ইউজারনেম দিন',
    createPassword: 'পাসওয়ার্ড দিন',
    passwordPlaceholder: 'কমপক্ষে ৮ অক্ষর',
    confirmPassword: 'পাসওয়ার্ড নিশ্চিত করুন',
    inviteCode: 'ইনভাইট কোড দিন',
    createBtn: 'Create account',
    alreadyAccount: 'ইতিমধ্যে অ্যাকাউন্ট আছে?',
    signInLink: 'Sign in',
  },
};

export function AuthView({ onAuthenticated }: AuthViewProps) {
  const [mode, setMode] = useState<'signin' | 'register'>('signin');
  const [lang, setLang] = useState<LangCode>('en');
  const [langMenuOpen, setLangMenuOpen] = useState(false);

  // Register fields
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [inviteCode, setInviteCode] = useState('326804');

  // Sign-in fields (pre-populated with demo credentials for instant testing)
  const [loginUsername, setLoginUsername] = useState(DEMO_USERNAME);
  const [loginPassword, setLoginPassword] = useState(DEMO_PASSWORD);

  // Password visibility toggles
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Forgot password modal
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetIdentifier, setResetIdentifier] = useState('');
  const [resetNewPass, setResetNewPass] = useState('');
  const [resetError, setResetError] = useState<string | null>(null);
  const [resetSuccess, setResetSuccess] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const t = COPY[lang];

  useEffect(() => {
    document.title = mode === 'register' ? 'GNS P2P — Create account' : 'GNS P2P — Sign in';
  }, [mode]);

  const switchMode = (nextMode: 'register' | 'signin') => {
    setError(null);
    setLangMenuOpen(false);
    setMode(nextMode);
  };

  const handleRegister = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (username.trim().length < 3) {
      setError('Username must be at least 3 characters.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    const result = registerUser(username, password, inviteCode);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    onAuthenticated(result.user);
  };

  const handleSignIn = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const result = signInUser(loginUsername, loginPassword);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    onAuthenticated(result.user);
  };

  const handleResetPassword = (e: FormEvent) => {
    e.preventDefault();
    setResetError(null);
    const res = resetUserPassword(resetIdentifier, resetNewPass);
    if (!res.ok) {
      setResetError(res.error);
      return;
    }
    setResetSuccess(true);
    setTimeout(() => {
      setForgotOpen(false);
      setResetSuccess(false);
      setResetIdentifier('');
      setResetNewPass('');
    }, 1300);
  };

  return (
    <div className="min-h-dvh bg-white flex flex-col items-center justify-start sm:justify-center px-6 pt-5 pb-10 sm:py-10">
      <div className="w-full max-w-[396px]">
        {mode === 'signin' ? (
          <>
            {/* Top Language Selector */}
            <div className="flex justify-end relative">
              <button
                type="button"
                onClick={() => setLangMenuOpen((prev) => !prev)}
                className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#169C4E] hover:text-[#128040] py-1 px-1.5 rounded-[8px] cursor-pointer"
              >
                <Globe className="w-[17px] h-[17px] text-[#169C4E]" strokeWidth={1.75} />
                <span>{t.languageLabel}</span>
              </button>

              {langMenuOpen && (
                <div className="absolute right-0 top-9 z-20 w-36 bg-white border border-[#E5E7EB] rounded-[10px] shadow-lg py-1">
                  <button
                    type="button"
                    onClick={() => {
                      setLang('en');
                      setLangMenuOpen(false);
                    }}
                    className="w-full px-3.5 py-2 text-left text-[13.5px] text-[#181A1F] hover:bg-[#F5F7F9] flex items-center justify-between cursor-pointer"
                  >
                    <span>English</span>
                    {lang === 'en' && <Check className="w-3.5 h-3.5 text-[#169C4E]" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setLang('bn');
                      setLangMenuOpen(false);
                    }}
                    className="w-full px-3.5 py-2 text-left text-[13.5px] text-[#181A1F] hover:bg-[#F5F7F9] flex items-center justify-between cursor-pointer"
                  >
                    <span>বাংলা</span>
                    {lang === 'bn' && <Check className="w-3.5 h-3.5 text-[#169C4E]" />}
                  </button>
                </div>
              )}
            </div>

            {/* Brand Row */}
            <div className="mt-1">
              <GnsLogo size="md" />
            </div>

            {/* Central 3D Green Globe Illustration */}
            <GlobeHeroIllustration />

            {error && (
              <div
                role="alert"
                className="mb-4 flex items-start gap-2 rounded-[12px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] text-red-700"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                <span>{error}</span>
              </div>
            )}

            {/* Sign In Form */}
            <form onSubmit={handleSignIn} className="mt-1 space-y-4" noValidate>
              {/* Username / Email */}
              <div>
                <label
                  htmlFor="login-username"
                  className="flex items-center gap-2 text-[14px] font-normal text-[#7D8490] mb-2 pl-1"
                >
                  <User className="w-[17px] h-[17px] text-[#9CA3AF]" strokeWidth={1.6} />
                  <span>{t.usernameEmailLabel}</span>
                </label>
                <input
                  id="login-username"
                  type="text"
                  autoComplete="username"
                  autoCapitalize="none"
                  value={loginUsername}
                  onChange={(e) => {
                    setLoginUsername(e.target.value);
                    if (error) setError(null);
                  }}
                  className="w-full h-[48px] px-5 bg-white border-[1.5px] border-[#22A858] rounded-full text-[15px] text-[#181A1F] focus:outline-none focus:ring-2 focus:ring-[#22A858]/20 transition-shadow"
                />
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="login-password"
                  className="flex items-center gap-2 text-[14px] font-normal text-[#7D8490] mb-2 pl-1"
                >
                  <Lock className="w-[17px] h-[17px] text-[#9CA3AF]" strokeWidth={1.6} />
                  <span>{t.passwordLabel}</span>
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showLoginPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={loginPassword}
                    onChange={(e) => {
                      setLoginPassword(e.target.value);
                      if (error) setError(null);
                    }}
                    className="w-full h-[48px] pl-5 pr-12 bg-white border-[1.5px] border-[#22A858] rounded-full text-[15px] text-[#181A1F] focus:outline-none focus:ring-2 focus:ring-[#22A858]/20 transition-shadow"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword((prev) => !prev)}
                    aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center text-[#7D8490] hover:text-[#3B4049] cursor-pointer"
                  >
                    {showLoginPassword ? (
                      <Eye className="w-[19px] h-[19px]" strokeWidth={1.6} />
                    ) : (
                      <EyeOff className="w-[19px] h-[19px]" strokeWidth={1.6} />
                    )}
                  </button>
                </div>
              </div>

              {/* Forgot password */}
              <div className="flex justify-end pt-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setResetIdentifier(loginUsername);
                    setResetError(null);
                    setResetSuccess(false);
                    setForgotOpen(true);
                  }}
                  className="text-[13.5px] font-medium text-[#7D8490] hover:text-[#181A1F] py-0.5 cursor-pointer"
                >
                  {t.forgotPassword}
                </button>
              </div>

              {/* Sign in Pill Button */}
              <div className="pt-1">
                <button
                  type="submit"
                  className="w-full h-[50px] rounded-full bg-gradient-to-r from-[#2EC473] to-[#26B768] hover:from-[#26B869] hover:to-[#1FA95E] active:scale-[0.985] text-white text-[16px] font-semibold transition-all touch-manipulation cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22A858] focus-visible:ring-offset-2"
                >
                  {t.signInBtn}
                </button>
              </div>
            </form>

            {/* Bottom link */}
            <p className="mt-6 text-center text-[13.5px] text-[#8B929C]">
              <span>{t.haveAccount}</span>
              <button
                type="button"
                onClick={() => switchMode('register')}
                className="ml-3 text-[#169C4E] font-medium hover:underline py-1 cursor-pointer"
              >
                {t.createAccountLink}
              </button>
            </p>

            {/* Quick Demo Login */}
            <div className="mt-3 text-center">
              <button
                type="button"
                onClick={() => onAuthenticated(signInDemoUser())}
                className="inline-flex items-center justify-center px-4 py-2 rounded-full border border-[#D1EEDB] bg-[#F4FBF7] text-[13px] font-medium text-[#169C4E] hover:bg-[#E7F7EE] transition-colors cursor-pointer"
              >
                {lang === 'en'
                  ? `Demo Login (${DEMO_USERNAME} / ${DEMO_PASSWORD})`
                  : `ডেমো লগইন (${DEMO_USERNAME} / ${DEMO_PASSWORD})`}
              </button>
            </div>
          </>
        ) : (
          <div className="pt-6 sm:pt-0">
            {/* Brand Header */}
            <div className="mb-8">
              <GnsLogo size="md" />
            </div>

            <h1 className="text-[28px] sm:text-[30px] font-semibold tracking-[-0.02em] text-[#181A1F] leading-[1.2]">
              {t.createTitle}
            </h1>
            <p className="mt-1.5 text-[14.5px] text-[#8C929C] font-normal">
              {t.createSubtitle}
            </p>

            {error && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2 rounded-[10px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] text-red-700"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleRegister} className="mt-7 space-y-4" noValidate>
              {/* Create username */}
              <div>
                <label
                  htmlFor="reg-username"
                  className="block text-[13.5px] font-medium text-[#3B4049] mb-1.5"
                >
                  {t.createUsername}
                </label>
                <div className="relative">
                  <User
                    className="w-[18px] h-[18px] text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    strokeWidth={1.6}
                  />
                  <input
                    id="reg-username"
                    type="text"
                    autoComplete="username"
                    autoCapitalize="none"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder={t.createUsername}
                    className="w-full h-[48px] pl-11 pr-3.5 bg-white border border-[#E6E8EC] rounded-[10px] text-[15px] text-[#181A1F] placeholder:text-[#7C828D] focus:outline-none focus:border-[#1AB159] transition-colors"
                  />
                </div>
              </div>

              {/* Create password */}
              <div>
                <label
                  htmlFor="reg-password"
                  className="block text-[13.5px] font-medium text-[#3B4049] mb-1.5"
                >
                  {t.createPassword}
                </label>
                <div className="relative">
                  <Lock
                    className="w-[18px] h-[18px] text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    strokeWidth={1.6}
                  />
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder={t.passwordPlaceholder}
                    className="w-full h-[48px] pl-11 pr-11 bg-white border border-[#E6E8EC] rounded-[10px] text-[15px] text-[#181A1F] placeholder:text-[#7C828D] focus:outline-none focus:border-[#1AB159] transition-colors"
                  />
                  {password.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center text-[#9CA3AF] hover:text-[#4B5563] cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  )}
                </div>
              </div>

              {/* Confirm password */}
              <div>
                <label
                  htmlFor="reg-confirm-password"
                  className="block text-[13.5px] font-medium text-[#3B4049] mb-1.5"
                >
                  {t.confirmPassword}
                </label>
                <div className="relative">
                  <Lock
                    className="w-[18px] h-[18px] text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    strokeWidth={1.6}
                  />
                  <input
                    id="reg-confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder={t.confirmPassword}
                    className="w-full h-[48px] pl-11 pr-11 bg-white border border-[#E6E8EC] rounded-[10px] text-[15px] text-[#181A1F] placeholder:text-[#7C828D] focus:outline-none focus:border-[#1AB159] transition-colors"
                  />
                  {confirmPassword.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center text-[#9CA3AF] hover:text-[#4B5563] cursor-pointer"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  )}
                </div>
              </div>

              {/* Enter invite code */}
              <div>
                <label
                  htmlFor="reg-invite-code"
                  className="block text-[13.5px] font-medium text-[#3B4049] mb-1.5"
                >
                  {t.inviteCode}
                </label>
                <div className="relative">
                  <Gift
                    className="w-[18px] h-[18px] text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    strokeWidth={1.6}
                  />
                  <input
                    id="reg-invite-code"
                    type="text"
                    value={inviteCode}
                    onChange={(e) => {
                      setInviteCode(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder={t.inviteCode}
                    className="w-full h-[48px] pl-11 pr-3.5 bg-white border border-[#E6E8EC] rounded-[10px] text-[15px] text-[#181A1F] placeholder:text-[#7C828D] focus:outline-none focus:border-[#1AB159] transition-colors"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full h-[48px] rounded-[10px] bg-[#1AB159] hover:bg-[#169C4E] active:scale-[0.985] text-white text-[15px] font-semibold transition-all touch-manipulation cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1AB159] focus-visible:ring-offset-2"
                >
                  {t.createBtn}
                </button>
              </div>
            </form>

            <p className="mt-5 text-center text-[14px] text-[#7D8490]">
              {t.alreadyAccount}{' '}
              <button
                type="button"
                onClick={() => switchMode('signin')}
                className="text-[#169C4E] font-medium hover:underline py-1 cursor-pointer"
              >
                {t.signInLink}
              </button>
            </p>
          </div>
        )}
      </div>

      {/* Forgot Password Bottom Sheet / Modal */}
      {forgotOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border-t sm:border border-[#E6E8EC] rounded-t-[20px] sm:rounded-[16px] w-full sm:max-w-[380px] p-5 sm:p-6 shadow-xl">
            <div className="w-9 h-1 bg-[#E5E7EB] rounded-full mx-auto mb-4 sm:hidden" />
            <div className="flex items-center justify-between pb-3 border-b border-[#EBEDF0]">
              <h2 className="text-[17px] font-semibold text-[#181A1F]">Reset password</h2>
              <button
                type="button"
                onClick={() => setForgotOpen(false)}
                aria-label="Close"
                className="w-9 h-9 flex items-center justify-center text-[#6B7280] hover:text-[#181A1F] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {resetSuccess ? (
              <div className="py-6 text-center space-y-2">
                <CheckCircle2 className="w-10 h-10 text-[#1AB159] mx-auto" />
                <p className="text-[15px] font-medium text-[#181A1F]">
                  Password updated successfully
                </p>
              </div>
            ) : (
              <form onSubmit={handleResetPassword} className="mt-4 space-y-4">
                <div>
                  <label className="block text-[13.5px] font-medium text-[#3B4049] mb-1.5">
                    Username
                  </label>
                  <input
                    type="text"
                    value={resetIdentifier}
                    onChange={(e) => {
                      setResetIdentifier(e.target.value);
                      setResetError(null);
                    }}
                    placeholder="Enter username"
                    className="w-full h-[46px] px-4 bg-white border-[1.5px] border-[#22A858] rounded-full text-[14.5px] text-[#181A1F] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[13.5px] font-medium text-[#3B4049] mb-1.5">
                    New password
                  </label>
                  <input
                    type="password"
                    value={resetNewPass}
                    onChange={(e) => {
                      setResetNewPass(e.target.value);
                      setResetError(null);
                    }}
                    placeholder="At least 8 characters"
                    className="w-full h-[46px] px-4 bg-white border-[1.5px] border-[#22A858] rounded-full text-[14.5px] text-[#181A1F] focus:outline-none"
                  />
                </div>

                {resetError && <p className="text-[13px] text-red-600">{resetError}</p>}

                <button
                  type="submit"
                  className="w-full h-[48px] rounded-full bg-[#1AB159] hover:bg-[#169C4E] text-white text-[15px] font-semibold cursor-pointer"
                >
                  Update password
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
