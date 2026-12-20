import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Fingerprint,
  KeyRound,
  Lock,
  Mail,
  Phone,
  ScanFace,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Trees,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useAppData } from '../context/AppDataContext';
import { maskEmail, maskPhone } from '../data/mockData';
import RouviaLogo from './RouviaLogo';
import { BackButton, ForwardChevron } from './NavIcons';
import { DepthCard, PressButton, ROUVIA_EASE } from './MotionPrimitives';

export default function AuthScreen() {
  const {
    navigate,
    findCitizenByNationalId,
    loginCitizenPasscode,
    loginCitizenOtp,
    loginCitizenBiometric,
    registerCitizen,
    loginAuthority,
    submitAuthorityProvisioning,
    provisioningRequests,
  } = useAuth();
  const { t, showToast } = useAppData();

  const [accountTab, setAccountTab] = useState('citizen'); // 'citizen' | 'authority'
  const [citizenMode, setCitizenMode] = useState('signin'); // 'signin' | 'register'
  const [citizenMethod, setCitizenMethod] = useState('passcode'); // 'passcode' | 'otp' | 'biometric'

  // Citizen sign-in state (National ID primary unique identifier)
  const [nationalId, setNationalId] = useState('29805140102345');
  const [passcode, setPasscode] = useState('246810');
  const [otpChannel, setOtpChannel] = useState('phone'); // 'phone' | 'email'
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [biometricScanning, setBiometricScanning] = useState(false);

  // Citizen registration state
  const [regForm, setRegForm] = useState({
    nationalId: '',
    fullName: '',
    email: '',
    phone: '',
    passcode: '',
  });

  // Authority login state
  const [authIdentifier, setAuthIdentifier] = useState('ENG-CAIRO-04');
  const [authPasscode, setAuthPasscode] = useState('889900');
  const [authToken, setAuthToken] = useState('4455');

  // Authority provisioning flow (NO unrestricted public self-registration)
  const [showProvisionModal, setShowProvisionModal] = useState(false);
  const [provForm, setProvForm] = useState({
    officialName: '',
    department: '',
    govEmail: '',
    badgeId: '',
    justification: '',
  });
  const [provSubmitted, setProvSubmitted] = useState(null);

  const [errorMsg, setErrorMsg] = useState('');

  const matchedCitizen = findCitizenByNationalId(nationalId);

  const handleCitizenSignIn = (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (citizenMethod === 'passcode') {
      const res = loginCitizenPasscode(nationalId, passcode);
      if (!res.ok) setErrorMsg(t(res.errorEn, res.errorAr));
      else showToast(t('Signed in as Citizen', 'تم تسجيل الدخول كحساب مواطن'));
    } else if (citizenMethod === 'otp') {
      const res = loginCitizenOtp(nationalId, otpCode);
      if (!res.ok) setErrorMsg(t(res.errorEn, res.errorAr));
      else showToast(t('OTP verified — Welcome to Rouvia!', 'تم تأكيد الرمز — أهلاً بك في Rouvia!'));
    }
  };

  const handleBiometricScan = () => {
    setErrorMsg('');
    setBiometricScanning(true);
    setTimeout(() => {
      setBiometricScanning(false);
      const res = loginCitizenBiometric(nationalId);
      if (!res.ok) setErrorMsg(t(res.errorEn, res.errorAr));
      else showToast(t('Biometric face verification passed (Mock)', 'تم التحقق بالبصمة الحيوية (تجريبي)'));
    }, 900);
  };

  const handleSendOtp = () => {
    setErrorMsg('');
    if (!matchedCitizen) {
      setErrorMsg(t('Enter a registered 14-digit National ID first.', 'أدخل الرقم القومي المسجل أولاً (14 رقماً).'));
      return;
    }
    setOtpSent(true);
    setOtpCode('123456');
    const target =
      otpChannel === 'phone' ? maskPhone(matchedCitizen.phone) : maskEmail(matchedCitizen.email);
    showToast(t(`Mock OTP 123456 sent to ${target}`, `تم إرسال رمز تجريبي 123456 إلى ${target}`));
  };

  const handleCitizenRegister = (e) => {
    e.preventDefault();
    setErrorMsg('');
    const res = registerCitizen(regForm);
    if (!res.ok) {
      setErrorMsg(t(res.errorEn, res.errorAr));
    } else {
      showToast(t('Citizen account created & linked to National ID!', 'تم إنشاء حساب المواطن وربطه بالرقم القومي!'));
    }
  };

  const handleAuthorityLogin = (e) => {
    e.preventDefault();
    setErrorMsg('');
    const res = loginAuthority(authIdentifier, authPasscode, authToken);
    if (!res.ok) {
      setErrorMsg(t(res.errorEn, res.errorAr));
    } else {
      showToast(t('Authority Operations session active', 'تم تفعيل جلسة الجهة المسؤولة'));
    }
  };

  const handleProvisionSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');
    const res = submitAuthorityProvisioning(provForm);
    if (!res.ok) {
      setErrorMsg(t(res.errorEn, res.errorAr));
      return;
    }
    setProvSubmitted(res.request);
    setProvForm({ officialName: '', department: '', govEmail: '', badgeId: '', justification: '' });
    showToast(t('Provisioning request submitted for Admin review', 'تم إرسال طلب التفعيل للمراجعة الإدارية'));
  };

  return (
    <div className="p-4 sm:p-5 space-y-4 min-h-full" style={{ background: 'var(--app-bg-grad)' }}>
      {/* Official Transparent Brand Header */}
      <div className="pt-2 pb-1 text-center space-y-1.5">
        <RouviaLogo className="h-14 w-auto mx-auto" />
        <p className="text-[11px] font-semibold" style={{ color: 'var(--safe-green-text)' }}>
          {t(
            'AI-Powered Smart Road Safety & Infrastructure Monitoring',
            'مراقبة سلامة الطرق والبنية التحتية بالذكاء الاصطناعي'
          )}
        </p>
      </div>

      {/* Guest Entry: 100 Million Trees Initiative (No Account Required) */}
      <motion.button
        type="button"
        whileHover={{ y: -1.5 }}
        whileTap={{ scale: 0.985 }}
        onClick={() => navigate('/trees')}
        className="w-full text-start rounded-2xl p-3 border flex items-center justify-between gap-3 transition"
        style={{
          background:
            'linear-gradient(135deg, rgba(95, 149, 96, 0.16) 0%, rgba(47, 94, 48, 0.08) 100%)',
          borderColor: 'var(--safe-green-border)',
          boxShadow: 'var(--shadow-sm)',
        }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-white"
            style={{ background: 'var(--safe-green-grad)', boxShadow: 'var(--shadow-btn-green)' }}
          >
            <Trees className="w-4 h-4" strokeWidth={1.75} />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-extrabold truncate" style={{ color: 'var(--text-primary)' }}>
              {t('100 Million Trees Initiative', 'مبادرة 100 مليون شجرة')}
            </div>
            <div className="text-[11px] truncate" style={{ color: 'var(--safe-green-text)' }}>
              {t('Explore & Donate as Guest · No login needed', 'تصفح وتبرع كزائر · بدون تسجيل')}
            </div>
          </div>
        </div>
        <ForwardChevron className="w-4 h-4" />
      </motion.button>

      {/* Honest Mock Auth Notice */}
      <div
        className="px-3 py-2 rounded-xl border text-[11px] flex items-center gap-2"
        style={{
          backgroundColor: 'var(--info-soft)',
          borderColor: 'var(--info-border)',
          color: 'var(--info)',
        }}
      >
        <ShieldAlert className="w-4 h-4 shrink-0" strokeWidth={1.75} />
        <span>
          {t(
            'Prototype Mock Auth: Uses local test accounts. Not connected to real government identity verification.',
            'مصادقة تجريبية للعرض: تستخدم حسابات اختبار محلية وليست مرتبطة بتحقق هوية حكومي حقيقي.'
          )}
        </span>
      </div>

      {/* Role Picker: CITIZEN vs AUTHORITY */}
      <div
        className="p-1 rounded-2xl grid grid-cols-2 gap-1 text-xs font-bold border relative"
        style={{
          backgroundColor: 'var(--surface-muted)',
          borderColor: 'var(--border)',
          boxShadow: 'var(--shadow-sm)',
        }}
        role="tablist"
        aria-label={t('Account Type', 'نوع الحساب')}
      >
        <motion.button
          type="button"
          role="tab"
          aria-selected={accountTab === 'citizen'}
          whileTap={{ scale: 0.98 }}
          onClick={() => {
            setAccountTab('citizen');
            setErrorMsg('');
          }}
          className="py-2 rounded-xl transition flex items-center justify-center gap-1.5 relative z-10"
          style={
            accountTab === 'citizen'
              ? {
                  backgroundColor: 'var(--surface)',
                  color: 'var(--text-primary)',
                  boxShadow: 'var(--shadow-sm)',
                }
              : { color: 'var(--text-muted)' }
          }
        >
          <Fingerprint className="w-3.5 h-3.5" strokeWidth={1.75} />
          <span>{t('Citizen', 'مواطن')}</span>
        </motion.button>
        <motion.button
          type="button"
          role="tab"
          aria-selected={accountTab === 'authority'}
          whileTap={{ scale: 0.98 }}
          onClick={() => {
            setAccountTab('authority');
            setErrorMsg('');
          }}
          className="py-2 rounded-xl transition flex items-center justify-center gap-1.5 relative z-10"
          style={
            accountTab === 'authority'
              ? {
                  background: 'var(--brand-navy-grad)',
                  color: '#FFFFFF',
                  boxShadow: 'var(--shadow-btn-navy)',
                }
              : { color: 'var(--text-muted)' }
          }
        >
          <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.75} />
          <span>{t('Authority', 'جهة مسؤولة')}</span>
        </motion.button>
      </div>

      <AnimatePresence mode="wait">
        {errorMsg && (
          <motion.div
            key="auth-err"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            role="alert"
            className="p-3 rounded-xl border text-xs font-semibold"
            style={{
              backgroundColor: 'var(--sev-critical-soft)',
              borderColor: 'var(--sev-critical-border)',
              color: 'var(--sev-critical)',
            }}
          >
            {errorMsg}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {/* ================= CITIZEN AUTH FLOW ================= */}
        {accountTab === 'citizen' ? (
          <motion.div
            key="citizen-auth-panel"
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 8 }}
            transition={{ duration: 0.2, ease: ROUVIA_EASE }}
          >
            <DepthCard className="rounded-2xl p-4 space-y-3.5">
              {/* Sign In / Register Switch */}
              <div className="flex items-center justify-between border-b pb-2.5 gap-2" style={{ borderColor: 'var(--border)' }}>
                <div className="flex items-center gap-2 min-w-0">
                  {citizenMode === 'register' && (
                    <BackButton
                      onClick={() => {
                        setCitizenMode('signin');
                        setErrorMsg('');
                      }}
                      ariaLabel={t('Back to Sign In', 'العودة لتسجيل الدخول')}
                    />
                  )}
                  <div className="min-w-0">
                    <h2 className="text-sm font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                      {citizenMode === 'signin'
                        ? t('Citizen National ID Sign In', 'دخول المواطن بالرقم القومي')
                        : t('Register Citizen Account', 'تسجيل حساب مواطن جديد')}
                    </h2>
                    <p className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                      {t('Includes Hazard Reporting, Map & Driving Mode', 'يشمل الإبلاغ والخريطة ووضع القيادة')}
                    </p>
                  </div>
                </div>
                {citizenMode === 'signin' && (
                  <PressButton
                    onClick={() => {
                      setCitizenMode('register');
                      setErrorMsg('');
                    }}
                    className="text-xs font-bold px-2.5 py-1.5 rounded-xl border shrink-0"
                    style={{
                      color: 'var(--safe-green-text)',
                      backgroundColor: 'var(--safe-green-soft)',
                      borderColor: 'var(--safe-green-border)',
                    }}
                  >
                    {t('New Citizen', 'حساب جديد')}
                  </PressButton>
                )}
              </div>

              {citizenMode === 'signin' ? (
                <form onSubmit={handleCitizenSignIn} className="space-y-3">
                  {/* Quick Test Account Pills */}
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span style={{ color: 'var(--text-muted)' }}>{t('Test IDs:', 'أرقام اختبار:')}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setNationalId('29805140102345');
                        setPasscode('246810');
                        setErrorMsg('');
                      }}
                      className="px-2 py-0.5 rounded-full border font-mono"
                      style={{
                        backgroundColor: 'var(--surface-muted)',
                        borderColor: 'var(--border)',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      298...45 (Salma)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setNationalId('29511200108791');
                        setPasscode('112233');
                        setErrorMsg('');
                      }}
                      className="px-2 py-0.5 rounded-full border font-mono"
                      style={{
                        backgroundColor: 'var(--surface-muted)',
                        borderColor: 'var(--border)',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      295...91 (Karim)
                    </button>
                  </div>

                  {/* National ID Input */}
                  <div>
                    <label className="text-xs font-semibold block mb-1" style={{ color: 'var(--text-secondary)' }}>
                      {t('National ID (14 Digits — Primary ID)', 'الرقم القومي (14 رقماً — المعرف الأساسي)')}
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={14}
                      value={nationalId}
                      onChange={(e) => setNationalId(e.target.value.replace(/\D/g, ''))}
                      placeholder="29805140102345"
                      className="w-full px-3.5 py-2.5 rounded-xl border text-sm font-mono focus:outline-none"
                      style={{
                        backgroundColor: 'var(--surface-muted)',
                        borderColor: 'var(--border-strong)',
                        color: 'var(--text-primary)',
                      }}
                    />
                    {matchedCitizen && (
                      <div className="mt-1.5 text-[11px] flex flex-wrap items-center gap-1.5" style={{ color: 'var(--safe-green-text)' }}>
                        <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                        <span>
                          {t('Linked:', 'مرتبط بـ:')} {maskPhone(matchedCitizen.phone)} · {maskEmail(matchedCitizen.email)}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Auth Method Switcher */}
                  <div
                    className="grid grid-cols-3 gap-1 p-1 rounded-xl border text-[11px] font-semibold"
                    style={{ backgroundColor: 'var(--surface-muted)', borderColor: 'var(--border)' }}
                  >
                    {[
                      { id: 'passcode', icon: KeyRound, label: t('Passcode', 'رمز المرور') },
                      { id: 'otp', icon: Smartphone, label: 'OTP' },
                      { id: 'biometric', icon: ScanFace, label: t('Face ID', 'الوجه') },
                    ].map((m) => {
                      const Icon = m.icon;
                      const active = citizenMethod === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setCitizenMethod(m.id)}
                          className="py-1.5 rounded-lg flex items-center justify-center gap-1 transition"
                          style={
                            active
                              ? { backgroundColor: 'var(--surface)', color: 'var(--text-primary)', boxShadow: 'var(--shadow-sm)' }
                              : { color: 'var(--text-muted)' }
                          }
                        >
                          <Icon className="w-3 h-3" strokeWidth={1.75} />
                          <span>{m.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {citizenMethod === 'passcode' && (
                    <div>
                      <label className="text-xs font-semibold block mb-1" style={{ color: 'var(--text-secondary)' }}>
                        {t('6-Digit Passcode', 'رمز المرور (6 أرقام)')}
                      </label>
                      <input
                        type="password"
                        inputMode="numeric"
                        value={passcode}
                        onChange={(e) => setPasscode(e.target.value)}
                        placeholder="••••••"
                        className="w-full px-3.5 py-2.5 rounded-xl border text-sm font-mono focus:outline-none"
                        style={{
                          backgroundColor: 'var(--surface-muted)',
                          borderColor: 'var(--border-strong)',
                          color: 'var(--text-primary)',
                        }}
                      />
                    </div>
                  )}

                  {citizenMethod === 'otp' && (
                    <div className="space-y-2.5">
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <button
                          type="button"
                          onClick={() => setOtpChannel('phone')}
                          className="p-2 rounded-xl border flex items-center justify-center gap-1.5 font-semibold"
                          style={{
                            backgroundColor: otpChannel === 'phone' ? 'var(--safe-green-soft)' : 'var(--surface-muted)',
                            borderColor: otpChannel === 'phone' ? 'var(--safe-green-border)' : 'var(--border)',
                            color: otpChannel === 'phone' ? 'var(--safe-green-text)' : 'var(--text-secondary)',
                          }}
                        >
                          <Phone className="w-3.5 h-3.5" strokeWidth={1.75} />
                          <span>{t('Phone SMS', 'رسالة هاتف')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setOtpChannel('email')}
                          className="p-2 rounded-xl border flex items-center justify-center gap-1.5 font-semibold"
                          style={{
                            backgroundColor: otpChannel === 'email' ? 'var(--safe-green-soft)' : 'var(--surface-muted)',
                            borderColor: otpChannel === 'email' ? 'var(--safe-green-border)' : 'var(--border)',
                            color: otpChannel === 'email' ? 'var(--safe-green-text)' : 'var(--text-secondary)',
                          }}
                        >
                          <Mail className="w-3.5 h-3.5" strokeWidth={1.75} />
                          <span>{t('Linked Email', 'البريد المرتبط')}</span>
                        </button>
                      </div>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          value={otpCode}
                          onChange={(e) => setOtpCode(e.target.value)}
                          placeholder={t('Enter 6-digit OTP (123456)', 'أدخل رمز OTP (123456)')}
                          className="flex-1 px-3 py-2.5 rounded-xl border text-xs font-mono focus:outline-none"
                          style={{
                            backgroundColor: 'var(--surface-muted)',
                            borderColor: 'var(--border-strong)',
                            color: 'var(--text-primary)',
                          }}
                        />
                        <PressButton
                          onClick={handleSendOtp}
                          className="px-3 py-2 rounded-xl text-xs font-bold shrink-0 rouvia-btn-navy"
                        >
                          {otpSent ? t('Resend', 'إعادة') : t('Send OTP', 'إرسال')}
                        </PressButton>
                      </div>
                    </div>
                  )}

                  {citizenMethod === 'biometric' && (
                    <div
                      className="p-3.5 rounded-2xl border text-center space-y-2.5"
                      style={{ backgroundColor: 'var(--surface-muted)', borderColor: 'var(--border)' }}
                    >
                      <ScanFace className="w-10 h-10 mx-auto" style={{ color: 'var(--safe-green)' }} strokeWidth={1.5} />
                      <div className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                        {t('Face Recognition / Biometric Ready', 'التعرف على الوجه / البصمة الحيوية')}
                      </div>
                      <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        {t(
                          'Simulated future biometric sign-in linked to your National ID.',
                          'محاكاة مستقبلية لتسجيل الدخول ببصمة الوجه المرتبطة بالرقم القومي.'
                        )}
                      </p>
                      <PressButton
                        onClick={handleBiometricScan}
                        disabled={biometricScanning}
                        className="w-full py-2.5 rounded-xl text-xs font-bold rouvia-btn-green"
                      >
                        {biometricScanning
                          ? t('Scanning Face...', 'جاري مسح الوجه...')
                          : t('Verify Face ID (Simulated)', 'التحقق ببصمة الوجه (تجريبي)')}
                      </PressButton>
                    </div>
                  )}

                  {citizenMethod !== 'biometric' && (
                    <PressButton
                      type="submit"
                      className="w-full py-3 rounded-xl font-bold text-sm rouvia-btn-navy flex items-center justify-center gap-1.5"
                    >
                      <span>{t('Sign In & Enable Safety GPS', 'تسجيل الدخول وتفعيل الحماية')}</span>
                      <ForwardChevron className="w-4 h-4" />
                    </PressButton>
                  )}
                </form>
              ) : (
                <form onSubmit={handleCitizenRegister} className="space-y-2.5">
                  <input
                    type="text"
                    maxLength={14}
                    placeholder={t('National ID (14 digits) *', 'الرقم القومي (14 رقماً) *')}
                    value={regForm.nationalId}
                    onChange={(e) => setRegForm({ ...regForm, nationalId: e.target.value.replace(/\D/g, '') })}
                    className="w-full px-3 py-2 rounded-xl border text-xs font-mono"
                    style={{ backgroundColor: 'var(--surface-muted)', borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
                  />
                  <input
                    type="text"
                    placeholder={t('Full Name (Display only, not for login) *', 'الاسم الكامل (للعرض فقط) *')}
                    value={regForm.fullName}
                    onChange={(e) => setRegForm({ ...regForm, fullName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border text-xs"
                    style={{ backgroundColor: 'var(--surface-muted)', borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="email"
                      placeholder={t('Email Address *', 'البريد الإلكتروني *')}
                      value={regForm.email}
                      onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border text-xs"
                      style={{ backgroundColor: 'var(--surface-muted)', borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
                    />
                    <input
                      type="tel"
                      placeholder={t('Phone Number *', 'رقم الهاتف *')}
                      value={regForm.phone}
                      onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border text-xs"
                      style={{ backgroundColor: 'var(--surface-muted)', borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
                    />
                  </div>
                  <input
                    type="password"
                    placeholder={t('Create 6+ Digit Passcode *', 'إنشاء رمز مرور (6 أرقام+) *')}
                    value={regForm.passcode}
                    onChange={(e) => setRegForm({ ...regForm, passcode: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border text-xs font-mono"
                    style={{ backgroundColor: 'var(--surface-muted)', borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
                  />
                  <PressButton
                    type="submit"
                    className="w-full py-2.5 rounded-xl text-xs font-bold rouvia-btn-green flex items-center justify-center gap-1.5"
                  >
                    <UserPlus className="w-4 h-4" strokeWidth={1.75} />
                    <span>{t('Create Linked Citizen Account', 'إنشاء حساب مواطن مرتبط')}</span>
                  </PressButton>
                </form>
              )}

              {/* Location Privacy Explainer */}
              <div
                className="p-3 rounded-xl border flex items-start gap-2.5"
                style={{
                  backgroundColor: 'var(--safe-green-soft)',
                  borderColor: 'var(--safe-green-border)',
                }}
              >
                <Lock className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--safe-green-text)' }} strokeWidth={1.75} />
                <div className="text-[11px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  <div className="font-bold" style={{ color: 'var(--text-primary)' }}>
                    {t('National ID & Location Privacy', 'خصوصية الرقم القومي والموقع')}
                  </div>
                  <span>
                    {t(
                      'Your National ID stays masked on your profile and is never shown on public hazard maps.',
                      'يظهر رقمك القومي مقنّعاً دائماً في ملفك الشخصي ولا يُعرض أبداً على الخريطة العامة.'
                    )}
                  </span>
                </div>
              </div>
            </DepthCard>
          </motion.div>
        ) : (
          /* ================= AUTHORITY AUTH FLOW ================= */
          <motion.div
            key="authority-auth-panel"
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -8 }}
            transition={{ duration: 0.2, ease: ROUVIA_EASE }}
          >
            <DepthCard className="rounded-2xl p-4 space-y-3.5">
              <div className="flex items-start justify-between gap-2 border-b pb-2.5" style={{ borderColor: 'var(--border)' }}>
                <div>
                  <h2 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                    {t('Government & Authority Portal', 'بوابة الجهات المسؤولة والهيئات')}
                  </h2>
                  <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    {t('Restricted Operations Access · Admin Provisioned Only', 'دخول تشغيلي مقيد · بالتفعيل الإداري المعتمد فقط')}
                  </p>
                </div>
                <span
                  className="text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0"
                  style={{ backgroundColor: 'var(--sev-medium-soft)', color: 'var(--sev-medium)' }}
                >
                  RBAC
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <span style={{ color: 'var(--text-muted)' }}>{t('Test Officials:', 'حسابات اختبار:')}</span>
                <button
                  type="button"
                  onClick={() => {
                    setAuthIdentifier('ENG-CAIRO-04');
                    setAuthPasscode('889900');
                    setAuthToken('4455');
                    setErrorMsg('');
                  }}
                  className="px-2 py-0.5 rounded-full border font-mono"
                  style={{
                    backgroundColor: 'var(--surface-muted)',
                    borderColor: 'var(--border)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  ENG-CAIRO-04
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthIdentifier('INF-GIZA-12');
                    setAuthPasscode('774411');
                    setAuthToken('4455');
                    setErrorMsg('');
                  }}
                  className="px-2 py-0.5 rounded-full border font-mono"
                  style={{
                    backgroundColor: 'var(--surface-muted)',
                    borderColor: 'var(--border)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  INF-GIZA-12
                </button>
              </div>

              <form onSubmit={handleAuthorityLogin} className="space-y-2.5">
                <div>
                  <label className="text-xs font-semibold block mb-1" style={{ color: 'var(--text-secondary)' }}>
                    {t('Authority Badge ID or Official .gov Email', 'الرقم الوظيفي أو البريد الحكومي (.gov)')}
                  </label>
                  <input
                    type="text"
                    value={authIdentifier}
                    onChange={(e) => setAuthIdentifier(e.target.value)}
                    placeholder="ENG-CAIRO-04 / ops@cairo-roads.gov.eg"
                    className="w-full px-3.5 py-2.5 rounded-xl border text-xs font-mono focus:outline-none"
                    style={{
                      backgroundColor: 'var(--surface-muted)',
                      borderColor: 'var(--border-strong)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-xs font-semibold block mb-1" style={{ color: 'var(--text-secondary)' }}>
                      {t('Official Passcode', 'رمز المرور')}
                    </label>
                    <input
                      type="password"
                      value={authPasscode}
                      onChange={(e) => setAuthPasscode(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border text-xs font-mono focus:outline-none"
                      style={{
                        backgroundColor: 'var(--surface-muted)',
                        borderColor: 'var(--border-strong)',
                        color: 'var(--text-primary)',
                      }}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold block mb-1" style={{ color: 'var(--text-secondary)' }}>
                      {t('2FA Token (4455)', 'رمز التحقق (4455)')}
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      value={authToken}
                      onChange={(e) => setAuthToken(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border text-xs font-mono focus:outline-none"
                      style={{
                        backgroundColor: 'var(--surface-muted)',
                        borderColor: 'var(--border-strong)',
                        color: 'var(--text-primary)',
                      }}
                    />
                  </div>
                </div>

                <PressButton
                  type="submit"
                  className="w-full py-3 rounded-xl font-bold text-sm rouvia-btn-navy flex items-center justify-center gap-1.5"
                >
                  <span>{t('Access Authority Dashboard', 'دخول لوحة عمليات الجهة')}</span>
                  <ForwardChevron className="w-4 h-4" />
                </PressButton>
              </form>

              {/* Provisioning & Approval Flow */}
              <div
                className="p-3 rounded-xl border space-y-2"
                style={{ backgroundColor: 'var(--surface-muted)', borderColor: 'var(--border)' }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                    {t('No Public Self-Registration', 'لا يوجد تسجيل عام مفتوح')}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowProvisionModal((v) => !v);
                      setProvSubmitted(null);
                      setErrorMsg('');
                    }}
                    className="text-[11px] font-bold underline"
                    style={{ color: 'var(--safe-green-text)' }}
                  >
                    {showProvisionModal ? t('Hide Form', 'إخفاء') : t('Request Provisioning', 'طلب تفعيل رسمي')}
                  </button>
                </div>
                <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  {t(
                    'Authorized municipal engineers & directors must submit a verified provisioning request for administrative approval.',
                    'يجب على مسؤولي ومهندسي الجهات تقديم طلب تفعيل رسمي للموافقة الإدارية قبل الدخول.'
                  )}
                </p>

                <AnimatePresence>
                  {showProvisionModal && (
                    <motion.form
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      onSubmit={handleProvisionSubmit}
                      className="pt-2 border-t space-y-2 overflow-hidden"
                      style={{ borderColor: 'var(--border)' }}
                    >
                      <input
                        type="text"
                        placeholder={t('Official Full Name *', 'الاسم الرسمي الكامل *')}
                        value={provForm.officialName}
                        onChange={(e) => setProvForm({ ...provForm, officialName: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border text-xs"
                        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
                      />
                      <input
                        type="text"
                        placeholder={t('Authority / Directorate *', 'الهيئة / المديرية *')}
                        value={provForm.department}
                        onChange={(e) => setProvForm({ ...provForm, department: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border text-xs"
                        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="email"
                          placeholder="name@dept.gov.eg *"
                          value={provForm.govEmail}
                          onChange={(e) => setProvForm({ ...provForm, govEmail: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border text-xs"
                          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
                        />
                        <input
                          type="text"
                          placeholder={t('Gov Badge ID *', 'رقم الكارنيه *')}
                          value={provForm.badgeId}
                          onChange={(e) => setProvForm({ ...provForm, badgeId: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border text-xs font-mono"
                          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
                        />
                      </div>
                      <PressButton
                        type="submit"
                        className="w-full py-2 rounded-lg text-xs font-bold rouvia-btn-green"
                      >
                        {t('Submit Provisioning Request', 'إرسال طلب الاعتماد')}
                      </PressButton>
                    </motion.form>
                  )}
                </AnimatePresence>

                {provSubmitted && (
                  <div
                    className="p-2.5 rounded-lg border text-[11px] font-semibold"
                    style={{
                      backgroundColor: 'var(--safe-green-soft)',
                      borderColor: 'var(--safe-green-border)',
                      color: 'var(--safe-green-text)',
                    }}
                  >
                    {t(
                      `Request ${provSubmitted.refId} logged as "Pending Admin Approval" (${provSubmitted.badgeId}).`,
                      `تم تسجيل الطلب ${provSubmitted.refId} بحالة "بانتظار الموافقة الإدارية" (${provSubmitted.badgeId}).`
                    )}
                  </div>
                )}

                {provisioningRequests.length > 0 && (
                  <div className="pt-1 space-y-1">
                    <div className="text-[10px] font-bold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
                      {t('Recent Provisioning Queue', 'طلبات التفعيل الحالية')}
                    </div>
                    {provisioningRequests.slice(0, 2).map((req) => (
                      <div
                        key={req.refId}
                        className="flex items-center justify-between text-[11px] px-2 py-1 rounded-lg border"
                        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
                      >
                        <span className="truncate font-mono">{req.refId} · {req.badgeId}</span>
                        <span className="font-semibold shrink-0" style={{ color: 'var(--sev-medium)' }}>
                          {t('Pending', 'قيد المراجعة')}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </DepthCard>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
