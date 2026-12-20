import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  CreditCard,
  Droplets,
  Info,
  Leaf,
  Loader2,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Sun,
  Trees,
  Wind,
} from 'lucide-react';
import { useAuth, getDefaultRoute } from '../context/AuthContext';
import { useAppData } from '../context/AppDataContext';
import RouviaLogo from './RouviaLogo';
import { BackButton, ForwardChevron } from './NavIcons';
import { DepthCard, PressButton, ROUVIA_EASE, StaggerGrid, StaggerItem } from './MotionPrimitives';

const PRESET_AMOUNTS = [50, 100, 250, 500];

/**
 * Future Payment Gateway Integration Hook
 * Replace with verified payment gateway SDK / backend checkout session creation.
 */
function buildGatewayPayload({ amountEgp, method, contributorType, receiptEmail }) {
  return {
    initiative: '100-million-trees',
    currency: 'EGP',
    amount: Number(amountEgp),
    gatewayMethod: method,
    contributorType,
    receiptEmail: receiptEmail || null,
    mode: 'FRONTEND_DEMO',
  };
}

export default function TreesInitiativePage() {
  const { session, navigate } = useAuth();
  const { t, lang, showToast } = useAppData();

  const donationRef = useRef(null);

  // Verified initiative telemetry is intentionally null until connected to an official verified API.
  const verifiedTelemetry = null;

  const [step, setStep] = useState('select'); // 'select' | 'review' | 'demo_receipt'
  const [selectedPreset, setSelectedPreset] = useState(100);
  const [customAmount, setCustomAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('card'); // 'card' | 'meeza' | 'wallet'
  const [receiptEmail, setReceiptEmail] = useState('');
  const [processing, setProcessing] = useState(false);
  const [demoRef, setDemoRef] = useState(null);
  const [formError, setFormError] = useState('');

  const returnRoute = getDefaultRoute(session);
  const activeAmount = customAmount.trim() !== '' ? Number(customAmount) : selectedPreset;

  const scrollToDonate = () => {
    donationRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleReview = (e) => {
    e.preventDefault();
    setFormError('');
    if (!Number.isFinite(activeAmount) || activeAmount < 10) {
      setFormError(
        t('Please choose or enter an amount of at least 10 EGP.', 'يرجى اختيار أو إدخال مبلغ لا يقل عن 10 جنيهات.')
      );
      return;
    }
    setStep('review');
  };

  const handleDemoSubmit = () => {
    setFormError('');
    setProcessing(true);

    // Prepare structured payload for future real payment gateway integration
    buildGatewayPayload({
      amountEgp: activeAmount,
      method: paymentMethod,
      contributorType: session ? session.role : 'guest',
      receiptEmail,
    });

    setTimeout(() => {
      setProcessing(false);
      const refCode = `DEMO-TREE-${Math.floor(1000 + Math.random() * 8999)}`;
      setDemoRef({
        refCode,
        amount: activeAmount,
        method: paymentMethod,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      });
      setStep('demo_receipt');
      showToast(
        t(
          'Frontend demo receipt generated (No real charge made)',
          'تم إنشاء إيصال عرض تجريبي (لم يتم خصم أي مبلغ فعلي)'
        )
      );
    }, 750);
  };

  const resetDemoFlow = () => {
    setDemoRef(null);
    setStep('select');
    setFormError('');
  };

  return (
    <StaggerGrid className="p-4 space-y-4 pb-8" style={{ background: 'var(--app-bg-grad)' }}>
      {/* Top Navigation Bar */}
      <StaggerItem className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <BackButton
            onClick={() => navigate(returnRoute)}
            label={session ? t('Back', 'رجوع') : t('Main App', 'الرئيسية')}
            ariaLabel={t('Return to main application', 'العودة للتطبيق الرئيسي')}
          />
          <RouviaLogo className="h-6 w-auto" />
        </div>

        <span
          className="text-[11px] font-bold px-2.5 py-1 rounded-full border shrink-0"
          style={{
            backgroundColor: 'var(--safe-green-soft)',
            borderColor: 'var(--safe-green-border)',
            color: 'var(--safe-green-text)',
          }}
        >
          {session ? t('Registered User', 'مستخدم مسجل') : t('Guest Access', 'دخول كزائر')}
        </span>
      </StaggerItem>

      {/* Hero Section with Nature-Inspired Gradients & Tree Visuals */}
      <StaggerItem>
        <div
          className="rounded-3xl text-white p-5 space-y-3.5 relative overflow-hidden border border-white/15"
          style={{
            background:
              'linear-gradient(140deg, #0B1F3A 0%, #17462B 52%, #397542 100%)',
            boxShadow: 'var(--shadow-elevated), inset 0 1px 0 rgba(255,255,255,0.16)',
          }}
        >
          {/* Decorative Ambient Botanical Glow & Vector Foliage */}
          <div
            className="absolute -top-12 -right-10 w-44 h-44 rounded-full blur-3xl pointer-events-none"
            style={{ backgroundColor: 'rgba(134, 239, 172, 0.25)' }}
          />
          <svg
            viewBox="0 0 120 120"
            className="absolute -bottom-3 right-2 w-28 h-28 opacity-15 pointer-events-none"
            aria-hidden="true"
          >
            <circle cx="60" cy="46" r="32" fill="#86EFAC" />
            <circle cx="38" cy="58" r="22" fill="#6EE7B7" />
            <circle cx="82" cy="58" r="22" fill="#6EE7B7" />
            <rect x="55" y="68" width="10" height="44" rx="4" fill="#D1FAE5" />
          </svg>

          <div className="relative z-10 space-y-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-400/20 text-emerald-100 font-semibold border border-emerald-300/35">
              <Leaf className="w-3.5 h-3.5" strokeWidth={1.75} />
              {t('Environmental Sustainability', 'الاستدامة البيئية')}
            </span>

            <h1 className="text-xl font-extrabold tracking-tight leading-snug">
              {t('100 Million Trees Initiative', 'مبادرة 100 مليون شجرة')}
            </h1>

            <p className="text-xs text-emerald-50/90 leading-relaxed">
              {t(
                'Supporting greener roadways, urban shade, and cleaner air along Egypt’s infrastructure corridors. Open for both citizens and guest visitors.',
                'دعم تشجير المحاور والطرق، توفير الظل الحضري، وتحسين جودة الهواء على امتداد شبكة الطرق. متاحة للمواطنين والزوار دون اشتراط تسجيل حساب.'
              )}
            </p>
          </div>

          <div className="relative z-10 pt-1">
            <PressButton
              onClick={scrollToDonate}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-bold bg-white text-[#0B1F3A] shadow-md inline-flex items-center justify-center gap-1.5"
            >
              <Trees className="w-4 h-4 text-[#467A47]" strokeWidth={1.75} />
              <span>{t('Contribute to Green Roads', 'ساهم في تشجير الطرق الآن')}</span>
              <ForwardChevron className="w-3.5 h-3.5" />
            </PressButton>
          </div>
        </div>
      </StaggerItem>

      {/* Verified Progress Visualization (Rendered ONLY when verified data is connected) */}
      <StaggerItem>
        {verifiedTelemetry ? (
          <DepthCard className="rounded-2xl p-4 space-y-2">
            {/* Reserved for live verified initiative progress data */}
          </DepthCard>
        ) : (
          <DepthCard className="rounded-2xl p-3.5 flex items-start gap-2.5">
            <Info className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--info)' }} strokeWidth={1.75} />
            <div className="text-[11px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              <div className="font-bold" style={{ color: 'var(--text-primary)' }}>
                {t('Verified Initiative Telemetry Pending', 'بيانات التقدم الموثقة غير متصلة حالياً')}
              </div>
              <span>
                {t(
                  'Live planting counts and progress charts are shown only when connected to an official verified initiative data feed.',
                  'تظهر مؤشرات وأرقام التشجير الحية فقط عند الربط المباشر بقاعدة بيانات رسمية موثقة للمبادرة.'
                )}
              </span>
            </div>
          </DepthCard>
        )}
      </StaggerItem>

      {/* How Contributions Support Environmental Goals */}
      <StaggerItem className="space-y-2">
        <h2 className="text-xs font-bold uppercase tracking-wider px-0.5" style={{ color: 'var(--text-muted)' }}>
          {t('Environmental Impact Goals', 'أهداف الدعم البيئي')}
        </h2>
        <div className="grid grid-cols-3 gap-2">
          {[
            {
              icon: Sun,
              title: t('Roadside Shade', 'ظل للطرق'),
              desc: t('Reduces urban asphalt heat', 'يقلل حرارة الأسفلت'),
            },
            {
              icon: Wind,
              title: t('Cleaner Air', 'هواء أنقى'),
              desc: t('Filters traffic emissions', 'تنقية عوادم المركبات'),
            },
            {
              icon: Droplets,
              title: t('Sapling Care', 'رعاية مستدامة'),
              desc: t('Supports irrigation & growth', 'دعم الري والنمو'),
            },
          ].map((pillar) => {
            const Icon = pillar.icon;
            return (
              <DepthCard key={pillar.title} className="p-2.5 rounded-2xl text-center space-y-1.5">
                <div
                  className="w-8 h-8 rounded-xl mx-auto flex items-center justify-center"
                  style={{ backgroundColor: 'var(--safe-green-soft)', color: 'var(--safe-green)' }}
                >
                  <Icon className="w-4 h-4" strokeWidth={1.75} />
                </div>
                <div className="text-[11px] font-bold leading-tight" style={{ color: 'var(--text-primary)' }}>
                  {pillar.title}
                </div>
                <div className="text-[10px] leading-snug" style={{ color: 'var(--text-muted)' }}>
                  {pillar.desc}
                </div>
              </DepthCard>
            );
          })}
        </div>
      </StaggerItem>

      {/* ================= DONATION FLOW (FRONTEND DEMONSTRATION) ================= */}
      <StaggerItem>
        <div ref={donationRef}>
          <DepthCard className="rounded-3xl p-4 space-y-3.5">
            <div className="flex items-center justify-between gap-2 border-b pb-2.5" style={{ borderColor: 'var(--border)' }}>
              <div className="flex items-center gap-2">
                <div
                  className="w-7 h-7 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: 'var(--safe-green-soft)', color: 'var(--safe-green)' }}
                >
                  <Trees className="w-4 h-4" strokeWidth={1.75} />
                </div>
                <div>
                  <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                    {t('Donation Flow', 'تجربة المساهمة')}
                  </h3>
                  <p className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                    {t('Guest & Citizen Friendly', 'متاحة للزوار والأعضاء')}
                  </p>
                </div>
              </div>

              <span
                className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                style={{ backgroundColor: 'var(--sev-medium-soft)', color: 'var(--sev-medium)' }}
              >
                {t('Demo Mode', 'وضع عرض')}
              </span>
            </div>

            {/* Honest Frontend Demonstration Notice */}
            <div
              className="p-2.5 rounded-xl border text-[11px] leading-relaxed"
              style={{
                backgroundColor: 'var(--surface-muted)',
                borderColor: 'var(--border)',
                color: 'var(--text-secondary)',
              }}
            >
              <strong style={{ color: 'var(--text-primary)' }}>
                {t('Frontend Demonstration:', 'عرض واجهة فقط:')}
              </strong>{' '}
              {t(
                'Structured for future secure payment gateway integration. No live gateway is connected and no real charge is processed.',
                'مصمم وجاهز للربط المستقبلي ببوابة دفع إلكتروني آمنة. لا توجد بوابة دفع فعلية متصلة حالياً ولن يتم خصم أي مبالغ حقيقية.'
              )}
            </div>

            {formError && (
              <div
                role="alert"
                className="p-2.5 rounded-xl border text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--sev-critical-soft)',
                  borderColor: 'var(--sev-critical-border)',
                  color: 'var(--sev-critical)',
                }}
              >
                {formError}
              </div>
            )}

            <AnimatePresence mode="wait">
              {/* STEP 1: AMOUNT SELECTION */}
              {step === 'select' && (
                <motion.form
                  key="donate-select"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: ROUVIA_EASE }}
                  onSubmit={handleReview}
                  className="space-y-3"
                >
                  <div>
                    <label className="text-xs font-bold block mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                      {t('Choose Contribution Amount (EGP)', 'اختر قيمة المساهمة (جنيه مصري)')}
                    </label>
                    <div className="grid grid-cols-4 gap-1.5">
                      {PRESET_AMOUNTS.map((amt) => {
                        const active = customAmount.trim() === '' && selectedPreset === amt;
                        return (
                          <motion.button
                            key={amt}
                            type="button"
                            whileTap={{ scale: 0.94 }}
                            onClick={() => {
                              setSelectedPreset(amt);
                              setCustomAmount('');
                              setFormError('');
                            }}
                            className="py-2 rounded-xl border text-xs font-bold transition"
                            style={
                              active
                                ? {
                                    background: 'var(--safe-green-grad)',
                                    color: '#FFFFFF',
                                    borderColor: 'var(--safe-green)',
                                    boxShadow: 'var(--shadow-btn-green)',
                                  }
                                : {
                                    backgroundColor: 'var(--surface-muted)',
                                    color: 'var(--text-primary)',
                                    borderColor: 'var(--border)',
                                  }
                            }
                          >
                            {amt}
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold block mb-1" style={{ color: 'var(--text-secondary)' }}>
                      {t('Or Enter Custom Amount (Min 10 EGP)', 'أو أدخل مبلغاً مخصصاً (الحد الأدنى 10 جنيهات)')}
                    </label>
                    <input
                      type="number"
                      min="10"
                      step="1"
                      inputMode="numeric"
                      value={customAmount}
                      onChange={(e) => {
                        setCustomAmount(e.target.value);
                        setFormError('');
                      }}
                      placeholder={t('e.g. 150', 'مثال: 150')}
                      className="w-full px-3.5 py-2.5 rounded-xl border text-sm font-mono focus:outline-none"
                      style={{
                        backgroundColor: 'var(--surface-muted)',
                        borderColor: 'var(--border-strong)',
                        color: 'var(--text-primary)',
                      }}
                    />
                  </div>

                  <PressButton
                    type="submit"
                    className="w-full py-3 rounded-xl text-xs font-bold rouvia-btn-green flex items-center justify-center gap-1.5"
                  >
                    <span>
                      {t(
                        `Review ${Number.isFinite(activeAmount) && activeAmount > 0 ? activeAmount : 0} EGP Contribution`,
                        `مراجعة مساهمة ${Number.isFinite(activeAmount) && activeAmount > 0 ? activeAmount : 0} ج.م`
                      )}
                    </span>
                    <ForwardChevron className="w-4 h-4" />
                  </PressButton>
                </motion.form>
              )}

              {/* STEP 2: REVIEW & GATEWAY ADAPTER SELECTION */}
              {step === 'review' && (
                <motion.div
                  key="donate-review"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: ROUVIA_EASE }}
                  className="space-y-3"
                >
                  <div
                    className="p-3 rounded-2xl border space-y-1.5 text-xs"
                    style={{ backgroundColor: 'var(--surface-muted)', borderColor: 'var(--border)' }}
                  >
                    <div className="flex justify-between">
                      <span style={{ color: 'var(--text-muted)' }}>{t('Initiative', 'المبادرة')}</span>
                      <span className="font-bold" style={{ color: 'var(--text-primary)' }}>
                        {t('100 Million Trees', '100 مليون شجرة')}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span style={{ color: 'var(--text-muted)' }}>{t('Contributor', 'المساهم')}</span>
                      <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                        {session ? (lang === 'ar' ? session.fullNameAr : session.fullName) : t('Guest Visitor', 'زائر')}
                      </span>
                    </div>
                    <div className="flex justify-between pt-1 border-t" style={{ borderColor: 'var(--border)' }}>
                      <span className="font-bold" style={{ color: 'var(--text-primary)' }}>
                        {t('Total Amount', 'الإجمالي')}
                      </span>
                      <span className="font-extrabold text-sm font-mono" style={{ color: 'var(--safe-green-text)' }}>
                        {activeAmount} EGP
                      </span>
                    </div>
                  </div>

                  {/* Gateway Method Selector */}
                  <div>
                    <div className="text-xs font-bold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                      {t('Payment Gateway Adapter (Ready for Integration)', 'وسيلة الدفع (جاهزة للربط)')}
                    </div>
                    <div className="grid grid-cols-3 gap-1.5 text-[11px] font-semibold">
                      {[
                        { id: 'card', icon: CreditCard, label: t('Bank Card', 'بطاقة بنكية') },
                        { id: 'meeza', icon: ShieldCheck, label: t('Meeza', 'ميزة') },
                        { id: 'wallet', icon: Smartphone, label: t('Wallet', 'محفظة') },
                      ].map((m) => {
                        const Icon = m.icon;
                        const active = paymentMethod === m.id;
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => setPaymentMethod(m.id)}
                            className="p-2 rounded-xl border flex flex-col items-center gap-1 transition"
                            style={
                              active
                                ? {
                                    backgroundColor: 'var(--safe-green-soft)',
                                    borderColor: 'var(--safe-green-border)',
                                    color: 'var(--safe-green-text)',
                                  }
                                : {
                                    backgroundColor: 'var(--surface-muted)',
                                    borderColor: 'var(--border)',
                                    color: 'var(--text-secondary)',
                                  }
                            }
                          >
                            <Icon className="w-4 h-4" strokeWidth={1.75} />
                            <span>{m.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <input
                    type="email"
                    value={receiptEmail}
                    onChange={(e) => setReceiptEmail(e.target.value)}
                    placeholder={t('Optional email for future official receipt', 'بريد إلكتروني اختياري للإيصال الرسمي')}
                    className="w-full px-3 py-2 rounded-xl border text-xs"
                    style={{
                      backgroundColor: 'var(--surface-muted)',
                      borderColor: 'var(--border-strong)',
                      color: 'var(--text-primary)',
                    }}
                  />

                  <div className="grid grid-cols-2 gap-2">
                    <BackButton
                      onClick={() => setStep('select')}
                      label={t('Edit Amount', 'تعديل المبلغ')}
                      className="w-full py-2.5"
                    />
                    <PressButton
                      onClick={handleDemoSubmit}
                      disabled={processing}
                      className="py-2.5 rounded-xl text-xs font-bold rouvia-btn-navy flex items-center justify-center gap-1.5"
                    >
                      {processing ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>{t('Simulating...', 'جاري المحاكاة...')}</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5" strokeWidth={1.75} />
                          <span>{t('Simulate Gateway', 'محاكاة البوابة')}</span>
                        </>
                      )}
                    </PressButton>
                  </div>
                </motion.div>
              )}

              {/* STEP 3: HONEST DEMO RECEIPT (Never claims real payment processed) */}
              {step === 'demo_receipt' && demoRef && (
                <motion.div
                  key="donate-receipt"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25, ease: ROUVIA_EASE }}
                  className="space-y-3"
                >
                  <div
                    className="p-4 rounded-2xl border text-center space-y-2"
                    style={{
                      backgroundColor: 'var(--safe-green-soft)',
                      borderColor: 'var(--safe-green-border)',
                    }}
                  >
                    <CheckCircle2 className="w-9 h-9 mx-auto" style={{ color: 'var(--safe-green)' }} strokeWidth={1.75} />
                    <div className="text-sm font-extrabold" style={{ color: 'var(--text-primary)' }}>
                      {t('Demo Donation Reference Created', 'تم إنشاء مرجع التبرع التجريبي')}
                    </div>
                    <div className="text-xs font-mono font-bold" style={{ color: 'var(--safe-green-text)' }}>
                      {demoRef.refCode} · {demoRef.amount} EGP
                    </div>
                    <p className="text-[11px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      {t(
                        'Frontend Simulation Only: No real payment gateway was contacted and no funds were transferred. Connect a verified gateway endpoint to enable live confirmations.',
                        'محاكاة واجهة فقط: لم يتم الاتصال ببوابة دفع حقيقية ولم يتم تحويل أي أموال. يُفعّل التحصيل الفعلي عند ربط بوابة دفع رسمية.'
                      )}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <PressButton
                      onClick={resetDemoFlow}
                      className="py-2.5 rounded-xl border text-xs font-bold"
                      style={{
                        backgroundColor: 'var(--surface-muted)',
                        borderColor: 'var(--border)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      {t('Try Another Amount', 'تجربة مبلغ آخر')}
                    </PressButton>
                    <PressButton
                      onClick={() => navigate(returnRoute)}
                      className="py-2.5 rounded-xl text-xs font-bold rouvia-btn-navy"
                    >
                      {t('Return to Rouvia', 'العودة للتطبيق')}
                    </PressButton>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </DepthCard>
        </div>
      </StaggerItem>
    </StaggerGrid>
  );
}
