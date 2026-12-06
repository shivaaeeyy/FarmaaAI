import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Globe,
  Info,
  KeyRound,
  Mail,
  Phone,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import { useFarmaa } from '../context/FarmaaContext';
import { SUPPORTED_LANGUAGES } from '../i18n/translations';
import { LanguageCode } from '../types';

export const AuthModal: React.FC = () => {
  const {
    authModalOpen,
    setAuthModalOpen,
    guestSavePromptOpen,
    setGuestSavePromptOpen,
    language,
    setLanguage,
    t,
    setSessionFromLogin,
    scanHistory,
    expenses,
    orders,
    soilRecords,
    transportHistory,
    setLegalModalOpen,
    setLegalModalTab,
  } = useFarmaa();

  const [channel, setChannel] = useState<'email' | 'mobile'>('mobile');
  const [identifier, setIdentifier] = useState('');
  const [fullName, setFullName] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [step, setStep] = useState<'enter' | 'verify'>('enter');
  const [cooldown, setCooldown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [sandboxNoticeCode, setSandboxNoticeCode] = useState<string | null>(null);
  const [consentDpdp, setConsentDpdp] = useState(true);
  const [importGuestRecords, setImportGuestRecords] = useState(true);

  const hasLocalGuestData =
    scanHistory.length > 0 ||
    expenses.length > 0 ||
    orders.length > 0 ||
    soilRecords.length > 0 ||
    transportHistory.length > 0;

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((c) => Math.max(0, c - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const resetForm = () => {
    setStep('enter');
    setOtpCode('');
    setErrorMsg('');
    setInfoMsg('');
    setSandboxNoticeCode(null);
  };

  const handleRequestOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    setSandboxNoticeCode(null);
    if (!identifier.trim()) {
      setErrorMsg(
        channel === 'email'
          ? 'Please enter your email address.'
          : 'Please enter your 10-digit mobile number.'
      );
      return;
    }
    if (!consentDpdp) {
      setErrorMsg('Please review and accept the Privacy Policy & data processing consent.');
      return;
    }

    setLoading(true);
    try {
      const resp = await fetch('/api/auth/request-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          channel,
          identifier: identifier.trim(),
          purpose: 'login',
        }),
      });
      const json = await resp.json();
      if (!resp.ok) {
        if (json.cooldownRemainingSec) setCooldown(json.cooldownRemainingSec);
        setErrorMsg(json.error || 'Could not send verification code.');
        return;
      }

      setStep('verify');
      setCooldown(json.cooldownSec || 45);
      setInfoMsg(json.message || 'Verification code issued.');
      if (json.sandboxVerificationCode) {
        setSandboxNoticeCode(json.sandboxVerificationCode);
      }
    } catch {
      setErrorMsg('Network error while requesting verification code.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      const resp = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          channel,
          identifier: identifier.trim(),
          otp: otpCode.trim(),
          preferredLanguage: language,
          fullName: fullName.trim(),
          consentDpdp,
        }),
      });
      const json = await resp.json();
      if (!resp.ok) {
        setErrorMsg(json.error || 'Verification failed.');
        return;
      }

      await setSessionFromLogin(
        json.user,
        json.sessionToken,
        Boolean(hasLocalGuestData && importGuestRecords)
      );
      resetForm();
      setAuthModalOpen(false);
    } catch {
      setErrorMsg('Network error while verifying code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Non-intrusive Guest Record Save Prompt */}
      {guestSavePromptOpen && !authModalOpen && (
        <div className="fixed bottom-20 lg:bottom-6 right-4 z-40 max-w-sm bg-white border border-[#DDE5DA] rounded-2xl shadow-xl p-4 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#DCFCE7] text-[#14532D] flex items-center justify-center shrink-0">
                <UserCheck className="w-4 h-4" />
              </div>
              <h4 className="font-display font-bold text-sm text-[#142017]">
                {t.guestSavePromptTitle}
              </h4>
            </div>
            <button
              onClick={() => setGuestSavePromptOpen(false)}
              className="p-1 rounded hover:bg-[#EDF3EC] text-[#5A6B5E] cursor-pointer"
              aria-label="Dismiss prompt"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-[#445648] leading-relaxed">
            {t.guestSavePromptBody} Guest records stay only in your local browser and do not sync across devices.
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setGuestSavePromptOpen(false);
                setAuthModalOpen(true);
              }}
              className="flex-1 px-3 py-2 rounded-xl bg-[#14532D] hover:bg-[#166534] text-white text-xs font-semibold cursor-pointer"
            >
              {t.createAccountCta}
            </button>
            <button
              onClick={() => setGuestSavePromptOpen(false)}
              className="px-3 py-2 rounded-xl border border-[#DDE5DA] bg-white hover:bg-[#FAFBF9] text-[#445648] text-xs font-semibold cursor-pointer"
            >
              {t.continueWithoutAccount}
            </button>
          </div>
        </div>
      )}

      {/* Optional Sign In / Create Account / Guest Modal */}
      {authModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-2xl border border-[#DDE5DA] shadow-2xl overflow-hidden max-h-[92vh] overflow-y-auto">
            <div className="px-5 py-4 bg-[#14532D] text-white flex items-center justify-between">
              <div>
                <h3 className="font-display font-bold text-base">FARMAA.AI Account & Sync</h3>
                <p className="text-[11px] text-white/80">
                  Optional OTP Sign-In · Cross-device saved records
                </p>
              </div>
              <button
                onClick={() => setAuthModalOpen(false)}
                className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 cursor-pointer"
                aria-label="Close sign in dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {/* Language Switcher right on Sign-In screen */}
              <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#F6F8F5] border border-[#DDE5DA]">
                <span className="text-xs font-semibold text-[#445648] flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-[#15803D]" />
                  Language / भाषा
                </span>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                  className="bg-white border border-[#DDE5DA] rounded-lg px-2.5 py-1 text-xs font-semibold text-[#142017] cursor-pointer"
                >
                  {SUPPORTED_LANGUAGES.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                      {lang.nativeName} ({lang.name})
                    </option>
                  ))}
                </select>
              </div>

              {/* Channel Toggle */}
              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#F6F8F5] border border-[#DDE5DA]">
                <button
                  type="button"
                  onClick={() => {
                    setChannel('mobile');
                    resetForm();
                  }}
                  className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition ${
                    channel === 'mobile'
                      ? 'bg-[#14532D] text-white'
                      : 'text-[#445648] hover:bg-[#EDF3EC]'
                  }`}
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Mobile OTP</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setChannel('email');
                    resetForm();
                  }}
                  className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition ${
                    channel === 'email'
                      ? 'bg-[#14532D] text-white'
                      : 'text-[#445648] hover:bg-[#EDF3EC]'
                  }`}
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Email OTP</span>
                </button>
              </div>

              {step === 'enter' ? (
                <form onSubmit={handleRequestOtp} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#142017] mb-1">
                      {channel === 'mobile' ? 'Mobile Number (India +91)' : 'Email Address'}
                    </label>
                    <input
                      type={channel === 'email' ? 'email' : 'tel'}
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder={channel === 'mobile' ? 'e.g. 98XXXXXXXX' : 'farmer@example.com'}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDE5DA] text-sm focus:outline-none focus:border-[#15803D]"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#142017] mb-1">
                      Your Name (Optional — stored only in your private Profile)
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Optional for your profile records"
                      className="w-full px-3.5 py-2 rounded-xl border border-[#DDE5DA] text-sm focus:outline-none focus:border-[#15803D]"
                    />
                  </div>

                  {hasLocalGuestData && (
                    <label className="flex items-start gap-2 p-2.5 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] text-xs text-[#14532D] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={importGuestRecords}
                        onChange={(e) => setImportGuestRecords(e.target.checked)}
                        className="mt-0.5 accent-[#15803D]"
                      />
                      <span>
                        Transfer my current guest scans, orders & farm logs into this account after sign-in.
                      </span>
                    </label>
                  )}

                  <label className="flex items-start gap-2 text-[11px] text-[#445648] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={consentDpdp}
                      onChange={(e) => setConsentDpdp(e.target.checked)}
                      className="mt-0.5 accent-[#15803D]"
                    />
                    <span>
                      I consent to FARMAA.AI processing my farming profile under the{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setLegalModalTab('privacy');
                          setLegalModalOpen(true);
                        }}
                        className="text-[#15803D] font-semibold underline cursor-pointer"
                      >
                        Privacy Policy (DPDP)
                      </button>{' '}
                      &{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setLegalModalTab('terms');
                          setLegalModalOpen(true);
                        }}
                        className="text-[#15803D] font-semibold underline cursor-pointer"
                      >
                        Terms
                      </button>
                      .
                    </span>
                  </label>

                  {errorMsg && (
                    <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                      {errorMsg}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2.5 rounded-xl bg-[#14532D] hover:bg-[#166534] disabled:opacity-60 text-white text-sm font-bold cursor-pointer flex items-center justify-center gap-2"
                  >
                    <KeyRound className="w-4 h-4" />
                    <span>{loading ? 'Sending Verification Code...' : 'Send 6-Digit OTP'}</span>
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-3">
                  <div className="p-3 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] text-xs text-[#14532D] space-y-1">
                    <div className="font-bold flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Verification Code Sent to {identifier}</span>
                    </div>
                    <p>{infoMsg}</p>
                  </div>

                  {sandboxNoticeCode && (
                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
                      <div className="font-bold flex items-center gap-1.5">
                        <Info className="w-4 h-4" />
                        <span>Local Verification Sandbox Notice</span>
                      </div>
                      <p>
                        External SMTP/SMS gateway secrets are not configured in this environment. Use verification code:{' '}
                        <strong className="font-mono text-sm tracking-widest bg-white px-2 py-0.5 rounded border border-amber-300">
                          {sandboxNoticeCode}
                        </strong>
                      </p>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-[#142017] mb-1">
                      Enter 6-Digit Verification Code (Valid 5 min)
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                      placeholder="123456"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDE5DA] text-center font-mono text-lg tracking-[0.4em] focus:outline-none focus:border-[#15803D]"
                      required
                    />
                  </div>

                  {errorMsg && (
                    <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                      {errorMsg}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading || otpCode.length !== 6}
                    className="w-full py-2.5 rounded-xl bg-[#14532D] hover:bg-[#166534] disabled:opacity-60 text-white text-sm font-bold cursor-pointer flex items-center justify-center gap-2"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>{loading ? 'Verifying...' : 'Verify & Sign In'}</span>
                  </button>

                  <div className="flex items-center justify-between text-xs pt-1">
                    <button
                      type="button"
                      onClick={resetForm}
                      className="text-[#5A6B5E] hover:underline cursor-pointer"
                    >
                      Change {channel}
                    </button>
                    <button
                      type="button"
                      disabled={cooldown > 0 || loading}
                      onClick={() => handleRequestOtp()}
                      className="font-semibold text-[#15803D] disabled:text-[#8FA093] hover:underline cursor-pointer"
                    >
                      {cooldown > 0 ? `Resend OTP in ${cooldown}s` : 'Resend OTP'}
                    </button>
                  </div>
                </form>
              )}

              {/* Guest Mode Clear Notice & Option */}
              <div className="border-t border-[#E4EBE1] pt-3 space-y-2.5">
                <div className="p-2.5 rounded-xl bg-[#FAFBF9] border border-[#E4EBE1] text-[11px] text-[#5A6B5E] leading-relaxed">
                  <strong>Guest Mode:</strong> Explore Crop Doctor, Weather, Marketplace, Mandis, Schemes, and AI Assistant freely without login. Guest data stays temporarily in this browser and does not sync across devices.
                </div>
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(false)}
                  className="w-full py-2 rounded-xl border border-[#DDE5DA] bg-white hover:bg-[#EDF3EC] text-[#142017] text-xs font-bold cursor-pointer"
                >
                  {t.continueAsGuest}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
