import { useState, useEffect } from 'react';
import { Eye, EyeOff, ShieldAlert, Check, Key, Sparkles, Loader2, ArrowRight, FileText } from 'lucide-react';
import { useCustomerAuth } from '../../context/CustomerAuthContext';
import { useSiteMedia } from '../../context/SiteMediaContext';
import { useStoreSettings } from '../../context/StoreSettingsContext';
import { collection, query, where, getDocs, doc, getDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { Order } from '../../types';

function GoogleLogo() {
  return (
    <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 000 10.76l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

interface AuthContainerProps {
  onGuestLookup: (order: Order) => void;
  onLoginSuccess: () => void;
  initialTrackerRef?: string;
  initialTrackerEmail?: string;
  openInTrackerMode?: boolean;
}

export default function AuthContainer({
  onGuestLookup,
  onLoginSuccess,
  initialTrackerRef = '',
  initialTrackerEmail = '',
  openInTrackerMode = false,
}: AuthContainerProps) {
  const {
    loginWithEmail,
    registerWithEmail,
    loginWithGoogle,
    sendPasswordReset,
    isLocked,
    lockTimer,
  } = useCustomerAuth();
  const { resolveSiteMedia } = useSiteMedia();
  const { inventoryManagementEnabled } = useStoreSettings();

  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot'>('signin');
  const [trackerFocusMode, setTrackerFocusMode] = useState(openInTrackerMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const [guestOrderId, setGuestOrderId] = useState(initialTrackerRef);
  const [guestEmail, setGuestEmail] = useState(initialTrackerEmail);
  const [guestError, setGuestError] = useState<string | null>(null);
  const [guestLoading, setGuestLoading] = useState(false);

  const [preCheckedOrdersCount, setPreCheckedOrdersCount] = useState(0);

  useEffect(() => {
    if (initialTrackerRef) setGuestOrderId(initialTrackerRef);
    if (initialTrackerEmail) setGuestEmail(initialTrackerEmail);
    if (openInTrackerMode) setTrackerFocusMode(true);
  }, [initialTrackerRef, initialTrackerEmail, openInTrackerMode]);

  const isQuoteMode =
    !inventoryManagementEnabled || guestOrderId.trim().toUpperCase().startsWith('ESQ-');

  const [passwordStrength, setPasswordStrength] = useState({
    length: false,
    number: false,
    special: false,
    upper: false,
  });

  useEffect(() => {
    if (mode === 'signup') {
      setPasswordStrength({
        length: password.length >= 8,
        number: /\d/.test(password),
        special: /[^A-Za-z0-9]/.test(password),
        upper: /[A-Z]/.test(password),
      });
    }
  }, [password, mode]);

  const handleEmailCheckForGuestOrders = async (checkEmail: string) => {
    if (!checkEmail || !checkEmail.includes('@')) return;
    try {
      const q = query(
        collection(db, 'orders'),
        where('customerEmail', '==', checkEmail.trim().toLowerCase())
      );
      const snap = await getDocs(q);
      setPreCheckedOrdersCount(snap.size);
    } catch {
      setPreCheckedOrdersCount(0);
    }
  };

  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLocked) return;
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      if (!email || !password) {
        throw new Error('Please fill in both email and password fields.');
      }
      await loginWithEmail(email, password, rememberMe);
      setSuccess('Successfully connected! Welcome back.');
      setTimeout(() => {
        onLoginSuccess();
      }, 1000);
    } catch (err: any) {
      setError(err.message || 'Credential validation failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!firstName || !lastName || !email || !password) {
      setError('Please complete all required field boxes.');
      return;
    }

    const { length, number, special, upper } = passwordStrength;
    if (!length || !number || !special || !upper) {
      setError('Please reinforce your password strength requirements.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Password inputs do not match.');
      return;
    }

    if (!acceptTerms) {
      setError('Please confirm acceptance of our terms of service and privacy policy.');
      return;
    }

    setLoading(true);
    try {
      await registerWithEmail(firstName, lastName, email, password);
      setSuccess('Account registered successfully!');
      setTimeout(() => {
        onLoginSuccess();
      }, 1200);
    } catch (err: any) {
      setError(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!email) {
      setError('Please enter your registered email address.');
      return;
    }

    setLoading(true);
    try {
      await sendPasswordReset(email);
      setSuccess('A password reset link was dispatched to your email! Link expires in 1 hour.');
    } catch (err: any) {
      setError(err.message || 'Reset request failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (googleLoading || loading || isLocked) return;
    setError(null);
    setSuccess(null);
    setGoogleLoading(true);
    try {
      const signedIn = await loginWithGoogle();
      if (signedIn) {
        onLoginSuccess();
      }
    } catch (err: any) {
      setError(err?.message || 'Google sign-in could not be completed.');
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleGuestTrackerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGuestError(null);
    setGuestLoading(true);

    const formattedId = guestOrderId.trim();
    const formattedEmail = guestEmail.trim().toLowerCase();

    if (!formattedId || !formattedEmail) {
      setGuestError(
        isQuoteMode
          ? 'Please enter both your quote reference and email address.'
          : 'Please specify both order number and checkout email.'
      );
      setGuestLoading(false);
      return;
    }

    try {
      const docRef = doc(db, 'orders', formattedId);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const orderData = { ...docSnap.data(), id: docSnap.id } as Order;
        if (orderData.customerEmail.toLowerCase().trim() === formattedEmail) {
          onGuestLookup(orderData);
        } else {
          setGuestError(
            isQuoteMode
              ? 'Email address does not match this quote request.'
              : 'Email address does not match this order registration details.'
          );
        }
      } else {
        const q = query(collection(db, 'orders'), where('customerEmail', '==', formattedEmail));
        const qSnap = await getDocs(q);
        const matched = qSnap.docs.find(
          (d) => d.id === formattedId || d.id.toLowerCase() === formattedId.toLowerCase()
        );

        if (matched) {
          onGuestLookup({ ...matched.data(), id: matched.id } as Order);
        } else {
          setGuestError(
            isQuoteMode
              ? 'Quote reference not found. Check formatting (e.g. ESQ-58717471).'
              : 'Order number not found. Check formatting (e.g. #40441).'
          );
        }
      }
    } catch {
      setGuestError(
        isQuoteMode
          ? 'Unable to retrieve your quote request right now. Please check your reference and try again.'
          : 'Unable to retrieve order details securely.'
      );
    } finally {
      setGuestLoading(false);
    }
  };

  const strengthScore = Object.values(passwordStrength).filter(Boolean).length;

  const inputClass =
    'w-full px-4 py-3 bg-[#EAE4D9]/65 border border-[#D6CCB9] rounded-md focus:bg-[#F7F4ED] focus:outline-none focus:ring-2 focus:ring-[#232522]/15 focus:border-[#232522] text-[#232522] placeholder:text-[#54524C]/60 text-sm transition-colors';

  const trackerCard = (
    <div className="bg-[#F7F4ED] border border-[#D6CCB9] rounded-lg p-6 md:p-8 shrink-0">
      <div className="flex items-center gap-3 border-b border-[#D6CCB9] pb-4 mb-5">
        <span className="p-2.5 bg-[#232522] text-[#B7A486] rounded-md">
          {isQuoteMode ? <FileText size={18} /> : <Key size={18} />}
        </span>
        <div>
          {trackerFocusMode ? (
            <h1 className="font-sans font-semibold text-lg text-[#232522]">
              {isQuoteMode ? 'Quote Request Tracker' : 'Guest Order Tracker'}
            </h1>
          ) : (
            <h2 className="font-sans font-semibold text-lg text-[#232522]">
              {isQuoteMode ? 'Quote Request Tracker' : 'Guest Order Tracker'}
            </h2>
          )}
          <p className="text-xs text-[#54524C]">
            {isQuoteMode
              ? 'Check the status of your quote request'
              : 'Find checkouts made without accounts'}
          </p>
        </div>
      </div>

      {guestError && (
        <div className="mb-4 p-3 bg-[#A63A32]/10 border-l-4 border-[#A63A32] rounded-md text-[#A63A32] text-xs flex items-center gap-2">
          <ShieldAlert size={14} className="shrink-0" />
          <span>{guestError}</span>
        </div>
      )}

      <form onSubmit={handleGuestTrackerSubmit} className="space-y-4">
        <div>
          <label className="block text-[11px] font-medium uppercase text-[#54524C] tracking-[0.08em] mb-1.5">
            {isQuoteMode ? 'Quote Reference' : 'Order Number'}
          </label>
          <input
            type="text"
            required
            placeholder={isQuoteMode ? 'e.g. ESQ-58717471' : 'e.g. #40441 or 10530W'}
            value={guestOrderId}
            onChange={(e) => setGuestOrderId(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-white border border-[#C8BFA8] rounded-md focus:outline-none focus:border-[#232522] focus:ring-2 focus:ring-[#232522]/15 text-[#232522] text-xs font-mono font-semibold uppercase tracking-wider transition-colors"
          />
        </div>

        <div>
          <label className="block text-[11px] font-medium uppercase text-[#54524C] tracking-[0.08em] mb-1.5">
            {isQuoteMode ? 'Email Address' : 'Checkout Email'}
          </label>
          <input
            type="email"
            required
            placeholder="customer@example.com"
            value={guestEmail}
            onChange={(e) => setGuestEmail(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-white border border-[#C8BFA8] rounded-md focus:outline-none focus:border-[#232522] focus:ring-2 focus:ring-[#232522]/15 text-[#232522] text-xs font-medium transition-colors"
          />
        </div>

        <button
          type="submit"
          disabled={guestLoading}
          className="es-btn-primary w-full py-3 rounded-md flex items-center justify-center gap-2 text-xs mt-1 cursor-pointer"
        >
          {guestLoading ? (
            <Loader2 className="animate-spin" size={16} />
          ) : isQuoteMode ? (
            'Track Quote Request'
          ) : (
            'Track My Shipment'
          )}
          <ArrowRight size={14} />
        </button>
      </form>
    </div>
  );

  if (trackerFocusMode) {
    return (
      <div className="w-full max-w-xl mx-auto px-4 py-8 md:py-14 space-y-5">
        {trackerCard}
        <div className="text-center">
          <button
            type="button"
            onClick={() => setTrackerFocusMode(false)}
            className="text-xs font-semibold text-[#785B32] underline underline-offset-4 hover:text-[#232522] transition-colors cursor-pointer"
          >
            Have an Essential Solar account? Sign in instead
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-8 md:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
      {/* Col 1: Main Authenticator Box (7 cols) */}
      <div className="lg:col-span-7 bg-[#F7F4ED] rounded-lg border border-[#D6CCB9] overflow-hidden">
        {/* Banner header logo */}
        <div className="bg-[#F7F4ED] p-8 flex flex-col items-center border-b border-[#D6CCB9] text-center relative overflow-hidden">
          <img
            src={resolveSiteMedia('logo_sunburst')}
            alt="Essential Solar Jamaica"
            className="h-12 md:h-14 w-auto object-contain mix-blend-multiply relative z-10"
            referrerPolicy="no-referrer"
          />
          <h2 className="font-sans font-semibold text-2xl text-[#232522] mt-4 relative z-10">
            {mode === 'signin' && 'Welcome Back'}
            {mode === 'signup' && 'Create Account'}
            {mode === 'forgot' && 'Account Recovery'}
          </h2>
          <p className="text-[#785B32] text-[12px] uppercase tracking-[0.10em] font-medium mt-1 relative z-10">
            {mode === 'signin' && 'Match orders, manage addresses & track packages'}
            {mode === 'signup' && 'Create your Essential Solar account'}
            {mode === 'forgot' && 'Send reset link in seconds'}
          </p>
        </div>

        {/* Content body */}
        <div className="p-6 md:p-10">
          {error && (
            <div className="mb-6 p-4 bg-[#A63A32]/10 border-l-4 border-[#A63A32] rounded-md text-[#A63A32] text-sm flex items-center gap-3">
              <ShieldAlert size={20} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="mb-6 p-4 bg-[#2F5D46]/10 border-l-4 border-[#2F5D46] rounded-md text-[#2F5D46] text-sm flex items-center gap-3">
              <Sparkles size={20} className="shrink-0 text-[#2F5D46]" />
              <span>{success}</span>
            </div>
          )}

          {isLocked && (
            <div className="mb-6 p-4 bg-[#EAE4D9] border-l-4 border-[#785B32] rounded-md text-[#232522] text-sm flex flex-col gap-2">
              <div className="flex items-center gap-3">
                <ShieldAlert size={20} className="shrink-0 text-[#785B32]" />
                <span className="font-semibold">Terminal Lockout Active</span>
              </div>
              <p className="text-xs text-[#54524C]">
                Too many failed login attempts have locked authentication. Remaining cool-down
                window:
                <span className="font-mono font-bold text-base bg-[#F7F4ED] px-2 py-0.5 rounded ml-2 border border-[#D6CCB9] text-[#232522]">
                  {lockTimer}s
                </span>
              </p>
            </div>
          )}

          {/* SIGN IN VIEW */}
          {mode === 'signin' && (
            <form onSubmit={handleSignInSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-semibold uppercase text-[#232522] tracking-[0.06em] mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-[#54524C]">
                    @
                  </span>
                  <input
                    type="email"
                    required
                    autoFocus
                    placeholder="e.g. pamela@yahoo.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`${inputClass} pl-9`}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-xs font-semibold uppercase text-[#232522] tracking-[0.06em]">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setMode('forgot')}
                    className="text-xs font-semibold text-[#785B32] underline underline-offset-4 hover:text-[#232522] transition-colors cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`${inputClass} pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#54524C] hover:text-[#232522] cursor-pointer"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 text-xs font-medium text-[#54524C] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-[#D6CCB9] accent-[#232522] w-4 h-4 cursor-pointer"
                  />
                  Remember Me (30 Days)
                </label>
              </div>

              <button
                type="submit"
                disabled={loading || isLocked}
                className="es-btn-primary w-full py-3.5 rounded-md flex justify-center items-center gap-2 cursor-pointer disabled:opacity-50 mt-2 text-xs uppercase tracking-[0.08em]"
              >
                {loading ? <Loader2 className="animate-spin" size={18} /> : 'Sign In to Dashboard'}
              </button>

              <div className="relative my-6 flex items-center justify-center">
                <div className="border-t border-[#D6CCB9] w-full absolute" />
                <span className="bg-[#F7F4ED] px-3 text-xs text-[#54524C] uppercase tracking-[0.12em] relative">
                  or
                </span>
              </div>

              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={googleLoading || loading || isLocked}
                className="w-full bg-[#EAE4D9] hover:bg-[#DFD7C8] border border-[#D6CCB9] hover:border-[#232522] text-[#232522] font-semibold py-3 px-4 rounded-md flex items-center justify-center gap-2.5 transition-colors text-sm cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {googleLoading ? (
                  <Loader2 size={18} className="animate-spin text-[#232522]" />
                ) : (
                  <GoogleLogo />
                )}
                {googleLoading ? 'Signing in...' : 'Continue with Google'}
              </button>

              <p className="text-center text-xs text-[#54524C] pt-3">
                New customer?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setError(null);
                  }}
                  className="font-semibold text-[#785B32] underline underline-offset-4 hover:text-[#232522] transition-colors cursor-pointer"
                >
                  Create an account
                </button>
              </p>
            </form>
          )}

          {/* SIGN UP VIEW */}
          {mode === 'signup' && (
            <form onSubmit={handleSignUpSubmit} className="space-y-4">
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={googleLoading || loading || isLocked}
                className="w-full bg-[#EAE4D9] hover:bg-[#DFD7C8] border border-[#D6CCB9] hover:border-[#232522] text-[#232522] font-semibold py-3 px-4 rounded-md flex items-center justify-center gap-2.5 transition-colors text-sm cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {googleLoading ? (
                  <Loader2 size={18} className="animate-spin text-[#232522]" />
                ) : (
                  <GoogleLogo />
                )}
                {googleLoading ? 'Creating account...' : 'Sign up with Google'}
              </button>

              <div className="relative my-5 flex items-center justify-center">
                <div className="border-t border-[#D6CCB9] w-full absolute" />
                <span className="bg-[#F7F4ED] px-3 text-xs text-[#54524C] uppercase tracking-[0.12em] relative">
                  or sign up with email
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#232522] tracking-[0.06em] mb-2">
                    First Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Pamela"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#232522] tracking-[0.06em] mb-2">
                    Last Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="McLaughlin"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-[#232522] tracking-[0.06em] mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  placeholder="pameladburell@yahoo.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    handleEmailCheckForGuestOrders(e.target.value);
                  }}
                  className={inputClass}
                />
              </div>

              {preCheckedOrdersCount > 0 && (
                <div className="p-3 bg-[#EAE4D9] border-l-4 border-[#785B32] rounded-md text-xs text-[#232522] font-semibold flex items-center gap-2 mt-1">
                  <Sparkles size={16} className="text-[#785B32]" />
                  <span>
                    Success: We found {preCheckedOrdersCount} older guest order(s) awaiting to link
                    instantly!
                  </span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold uppercase text-[#232522] tracking-[0.06em] mb-2">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`${inputClass} pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#54524C] hover:text-[#232522] cursor-pointer"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                <div className="mt-3 bg-[#EAE4D9] border border-[#D6CCB9] h-2 rounded-full overflow-hidden flex gap-1">
                  <div
                    className={`h-full transition-all duration-300 ${strengthScore >= 1 ? 'bg-[#A63A32]' : 'bg-transparent'}`}
                    style={{ width: '25%' }}
                  />
                  <div
                    className={`h-full transition-all duration-300 ${strengthScore >= 2 ? 'bg-[#785B32]' : 'bg-transparent'}`}
                    style={{ width: '25%' }}
                  />
                  <div
                    className={`h-full transition-all duration-300 ${strengthScore >= 3 ? 'bg-[#B7A486]' : 'bg-transparent'}`}
                    style={{ width: '25%' }}
                  />
                  <div
                    className={`h-full transition-all duration-300 ${strengthScore >= 4 ? 'bg-[#2F5D46]' : 'bg-transparent'}`}
                    style={{ width: '25%' }}
                  />
                </div>

                <div className="grid grid-cols-2 gap-2 mt-2 text-[10px] font-semibold tracking-wide uppercase text-[#54524C]">
                  <span
                    className={`flex items-center gap-1 ${passwordStrength.length ? 'text-[#2F5D46]' : ''}`}
                  >
                    <Check size={10} /> Min. 8 characters
                  </span>
                  <span
                    className={`flex items-center gap-1 ${passwordStrength.number ? 'text-[#2F5D46]' : ''}`}
                  >
                    <Check size={10} /> Contains digit
                  </span>
                  <span
                    className={`flex items-center gap-1 ${passwordStrength.upper ? 'text-[#2F5D46]' : ''}`}
                  >
                    <Check size={10} /> Capital letter
                  </span>
                  <span
                    className={`flex items-center gap-1 ${passwordStrength.special ? 'text-[#2F5D46]' : ''}`}
                  >
                    <Check size={10} /> Special symbol
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-[#232522] tracking-[0.06em] mb-2">
                  Verify Password
                </label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div className="pt-1">
                <label className="flex items-start gap-2 text-xs font-medium text-[#54524C] cursor-pointer leading-tight select-none">
                  <input
                    type="checkbox"
                    required
                    checked={acceptTerms}
                    onChange={(e) => setAcceptTerms(e.target.checked)}
                    className="rounded border-[#D6CCB9] accent-[#232522] w-4 h-4 cursor-pointer mt-0.5"
                  />
                  <span>
                    I agree to Essential Solar Jamaica Terms of Service and Privacy Policy.
                  </span>
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="es-btn-primary w-full py-3.5 rounded-md flex justify-center items-center gap-2 cursor-pointer mt-3 text-xs uppercase tracking-[0.08em]"
              >
                {loading ? (
                  <Loader2 className="animate-spin" size={18} />
                ) : (
                  'Create Account & Activate'
                )}
              </button>

              <p className="text-center text-xs text-[#54524C] pt-2">
                Already registered last order?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('signin');
                    setError(null);
                  }}
                  className="font-semibold text-[#785B32] underline underline-offset-4 hover:text-[#232522] transition-colors cursor-pointer"
                >
                  Sign in here
                </button>
              </p>
            </form>
          )}

          {/* PASSWORD RECOVERY VIEW */}
          {mode === 'forgot' && (
            <form onSubmit={handleForgotPasswordSubmit} className="space-y-4">
              <p className="text-xs text-[#54524C] leading-relaxed">
                Enter your account verified email address below. We&apos;ll send a password recovery
                notification with a direct activation link. Links automatically expire in 1 hour.
              </p>

              <div>
                <label className="block text-xs font-semibold uppercase text-[#232522] tracking-[0.06em] mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  placeholder="e.g. pamela@yahoo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputClass}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="es-btn-primary w-full py-3.5 rounded-md flex justify-center items-center gap-2 cursor-pointer text-xs uppercase tracking-[0.08em]"
              >
                {loading ? <Loader2 className="animate-spin" size={18} /> : 'Send Reset Link'}
              </button>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setMode('signin');
                    setError(null);
                  }}
                  className="text-xs font-semibold text-[#785B32] underline underline-offset-4 hover:text-[#232522] transition-colors cursor-pointer"
                >
                  Back to Sign In
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Col 2: Quote / Order Tracker Section (5 cols) */}
      <div className="lg:col-span-5 space-y-6">
        {trackerCard}

        {/* Informative Help Guide Card */}
        <div className="surface-dark bg-[#303A42] border border-[#F7F4ED]/12 text-[#F7F4ED] p-6 md:p-8 rounded-lg">
          <h4 className="font-sans font-semibold text-lg text-[#D4C3A6] flex items-center gap-2">
            <Sparkles size={16} /> Why register an account?
          </h4>
          <ul className="mt-4 space-y-3.5 text-xs text-[#F7F4ED]/85 leading-relaxed">
            <li className="flex items-start gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#B7A486] shrink-0 mt-1.5" />
              <span>
                <strong className="text-[#F7F4ED]">Faster checkouts:</strong> Save delivery addresses
                across Jamaica for future orders.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#B7A486] shrink-0 mt-1.5" />
              <span>
                <strong className="text-[#F7F4ED]">Unified timeline:</strong> Track active fulfillment
                and delivery status from one dashboard.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#B7A486] shrink-0 mt-1.5" />
              <span>
                <strong className="text-[#F7F4ED]">Saved equipment:</strong> Bookmark solar kits and
                batteries in your personal wishlist.
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
