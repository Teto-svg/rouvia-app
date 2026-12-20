import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, Camera, Loader2, MapPin, Mic, Sparkles, Video } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { HAZARD_CATEGORIES } from '../../data/mockData';
import { BackButton, CloseButton, ForwardChevron } from '../NavIcons';
import { DepthCard, PressButton, ROUVIA_EASE } from '../MotionPrimitives';

export default function CitizenReport() {
  const { session, navigate, addCitizenPoints } = useAuth();
  const {
    t,
    lang,
    isOffline,
    reportDraftState,
    setReportDraftState,
    submitNewCitizenReport,
    confirmReportPin,
    showToast,
  } = useAppData();

  const [scanning, setScanning] = useState(false);
  const [voiceRecording, setVoiceRecording] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);

  const { captureMode, aiScenario, gpsAvailable, selectedCategory, manualPinCoords, description } =
    reportDraftState;

  const isDup = aiScenario === 'duplicate';
  const isLow = aiScenario === 'low_conf';

  const triggerScan = (scenario) => {
    setScanning(true);
    setReportDraftState((prev) => ({
      ...prev,
      aiScenario: scenario,
      selectedCategory:
        scenario === 'duplicate' ? 'Manholes' : scenario === 'pothole' ? 'Potholes' : prev.selectedCategory,
    }));
    setTimeout(() => setScanning(false), 650);
  };

  const handleConfirmExisting = () => {
    confirmReportPin('RV-2031');
    addCitizenPoints(10);
    showToast(t('Confirmed existing report #RV-2031 (+10 pts)', 'تم تأكيد البلاغ القائم #RV-2031 (+10 نقاط)'));
    navigate('/citizen/tracking');
  };

  const handleSubmit = () => {
    const res = submitNewCitizenReport({
      title: `${selectedCategory} Hazard`,
      cat: selectedCategory,
      loc: gpsAvailable ? 'Salah Salem Rd, Nasr City' : `Pinned (${manualPinCoords})`,
      sev: isDup ? 'Critical' : isLow ? 'Medium' : 'High',
      aiConfidence: isDup ? 97 : isLow ? 48 : 94,
      citizenId: session?.id,
      coords: gpsAvailable ? '30.0626° N, 31.3456° E' : manualPinCoords,
      notes: description,
    });

    if (res.offline) {
      showToast(t('Saved offline! Will auto-sync when online.', 'تم الحفظ محلياً وسيتم الرفع فور عودة الاتصال.'));
      navigate('/citizen/profile');
    } else {
      addCitizenPoints(15);
      showToast(
        t(
          `Report #${res.report.id} submitted & verified (+15 pts)!`,
          `تم إرسال البلاغ #${res.report.id} والتحقق منه (+15 نقطة)!`
        )
      );
      navigate('/citizen/tracking');
    }
  };

  return (
    <div className="p-4 space-y-3.5 relative">
      {/* Header with Slim Back Button */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <BackButton onClick={() => navigate('/citizen/home')} ariaLabel={t('Back to Home', 'العودة للرئيسية')} />
          <h2 className="text-base font-bold truncate" style={{ color: 'var(--text-primary)' }}>
            {t('Report Road Problem', 'إبلاغ عن مشكلة طريق')}
          </h2>
        </div>
        <span
          className="text-[11px] px-2.5 py-0.5 rounded-full font-semibold shrink-0"
          style={
            gpsAvailable
              ? { backgroundColor: 'var(--safe-green-soft)', color: 'var(--safe-green-text)' }
              : { backgroundColor: 'var(--sev-critical-soft)', color: 'var(--sev-critical)' }
          }
        >
          {gpsAvailable ? '📍 GPS ±5m' : t('⚠ No GPS', '⚠ لا يوجد GPS')}
        </span>
      </div>

      {/* Capture Mode Tabs */}
      <div
        className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl text-xs font-semibold border"
        style={{
          backgroundColor: 'var(--surface-muted)',
          borderColor: 'var(--border)',
          boxShadow: 'var(--shadow-sm)',
        }}
      >
        {[
          { id: 'photo', icon: Camera, label: t('Photo', 'صورة') },
          { id: 'video', icon: Video, label: t('Video', 'فيديو') },
          { id: 'voice', icon: Mic, label: t('Voice', 'صوتي') },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = captureMode === tab.id;
          return (
            <motion.button
              key={tab.id}
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => setReportDraftState((p) => ({ ...p, captureMode: tab.id }))}
              className="py-1.5 rounded-xl flex items-center justify-center gap-1 transition"
              style={
                active
                  ? { backgroundColor: 'var(--surface)', color: 'var(--text-primary)', boxShadow: 'var(--shadow-sm)' }
                  : { color: 'var(--text-muted)' }
              }
            >
              <Icon className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>{tab.label}</span>
            </motion.button>
          );
        })}
      </div>

      {/* Evidence & YOLOv8 AI Detection Box */}
      {captureMode === 'voice' ? (
        <div
          className="text-white rounded-3xl p-5 text-center space-y-3 border border-white/10"
          style={{ background: 'var(--brand-navy-hero)', boxShadow: 'var(--shadow-elevated)' }}
        >
          <div
            className="w-14 h-14 mx-auto rounded-full flex items-center justify-center text-2xl relative"
            style={{ background: 'var(--safe-green-grad)', boxShadow: 'var(--shadow-btn-green)' }}
          >
            <Mic className="w-6 h-6 text-white" strokeWidth={1.75} />
            {voiceRecording && (
              <span className="absolute inset-0 rounded-full border-2 border-emerald-300 pulse-ring" />
            )}
          </div>
          <div className="text-sm font-bold">
            {voiceRecording
              ? t('Listening... Speak hazard details', 'جاري التسجيل... صف المشكلة')
              : t('Tap to Record Hands-Free Voice Report', 'اضغط لتسجيل بلاغ صوتي أثناء القيادة')}
          </div>
          <PressButton
            onClick={() => {
              const next = !voiceRecording;
              setVoiceRecording(next);
              if (!next) {
                setReportDraftState((p) => ({
                  ...p,
                  description: t(
                    'Voice Transcript: Deep pothole near Nasr City bridge.',
                    'نص صوتي: حفرة عميقة قرب كوبري مدينة نصر.'
                  ),
                }));
                showToast(t('Voice note transcribed into report', 'تم تحويل التسجيل الصوتي إلى نص'));
              }
            }}
            className="px-4 py-2 rounded-xl bg-white text-[#0B1F3A] text-xs font-bold shadow"
          >
            {voiceRecording ? t('Stop & Transcribe', 'إيقاف وتحويل لنص') : t('Start Voice Note', 'بدء التسجيل')}
          </PressButton>
        </div>
      ) : (
        <div
          className="relative rounded-2xl overflow-hidden border h-44 flex items-center justify-center bg-slate-800"
          style={{ borderColor: 'var(--border-strong)', boxShadow: 'var(--shadow-card)' }}
        >
          <svg viewBox="0 0 320 170" className="w-full h-full object-cover">
            <rect width="320" height="170" fill="#334155" />
            <path d="M0,170 L95,30 L225,30 L320,170 Z" fill="#475569" />
            <line x1="160" y1="35" x2="160" y2="165" stroke="#CBD5E1" strokeWidth="3" strokeDasharray="14,10" />
            {isDup ? (
              <circle cx="190" cy="108" r="24" fill="#1E293B" stroke="#94A3B8" strokeWidth="3" strokeDasharray="6,3" />
            ) : (
              <ellipse cx="185" cy="112" rx="36" ry="20" fill="#0F172A" stroke="#1E293B" strokeWidth="4" />
            )}

            {!scanning &&
              (isLow ? (
                <>
                  <rect x="135" y="78" width="102" height="62" fill="none" stroke="#F59E0B" strokeWidth="2.5" strokeDasharray="5,3" />
                  <rect x="135" y="56" width="136" height="22" rx="4" fill="#F59E0B" />
                  <text x="142" y="71" fill="#0F172A" fontSize="11.5" fontWeight="bold">
                    Uncertain · 48% Conf.
                  </text>
                </>
              ) : (
                <>
                  <rect x="138" y="82" width="96" height="58" fill="none" stroke={isDup ? '#DC2626' : '#22C55E'} strokeWidth="2.5" />
                  <rect x="138" y="60" width="144" height="22" rx="4" fill={isDup ? '#DC2626' : '#5F9560'} />
                  <text x="144" y="75" fill="#FFFFFF" fontSize="11.5" fontWeight="bold">
                    {isDup ? 'Manhole · 97% AI' : 'Pothole · 94% AI'}
                  </text>
                </>
              ))}
          </svg>

          {scanning && (
            <div className="absolute inset-0 bg-black/55 backdrop-blur-[1px] flex flex-col items-center justify-center text-white gap-2">
              <div className="absolute top-0 left-0 right-0 h-1 bg-emerald-400 ai-scan-beam" />
              <Loader2 className="w-6 h-6 animate-spin text-emerald-400" />
              <span className="text-xs font-semibold">{t('Analyzing with YOLOv8...', 'جاري التحليل بالذكاء الاصطناعي...')}</span>
            </div>
          )}

          <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between text-[11px]">
            <span className="px-2.5 py-1 rounded-lg bg-black/70 backdrop-blur-sm text-white font-medium flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-emerald-400" strokeWidth={1.75} />
              YOLOv8 {captureMode === 'video' ? 'Frame Scan' : 'Vision'}
            </span>
            <div className="flex gap-1">
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={() => triggerScan('pothole')}
                className="px-2 py-1 rounded-lg bg-white/95 text-[#0B1F3A] font-bold shadow"
              >
                94%
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={() => triggerScan('duplicate')}
                className="px-2 py-1 rounded-lg bg-white/95 text-red-700 font-bold shadow"
              >
                Dup
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={() => triggerScan('low_conf')}
                className="px-2 py-1 rounded-lg bg-white/95 text-amber-700 font-bold shadow"
              >
                48%
              </motion.button>
            </div>
          </div>
        </div>
      )}

      {/* Edge-case 1: Duplicate Alert */}
      <AnimatePresence>
        {isDup && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="p-3 rounded-2xl border space-y-2"
            style={{
              backgroundColor: 'var(--sev-critical-soft)',
              borderColor: 'var(--sev-critical-border)',
            }}
          >
            <div className="text-xs font-bold flex items-center gap-1.5" style={{ color: 'var(--sev-critical)' }}>
              <AlertTriangle className="w-4 h-4 shrink-0" strokeWidth={1.75} />
              <span>{t('Duplicate Report Detected (18m away)', 'تم رصد بلاغ مشابه على بُعد 18 متر')}</span>
            </div>
            <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
              {t(
                '18 citizens already reported this open manhole. Confirming boosts maintenance priority!',
                'أبلغ 18 مواطناً عن هذه البالوعة بالفعل. تأكيدك يرفع أولوية الصيانة فوراً.'
              )}
            </p>
            <div className="grid grid-cols-2 gap-2">
              <PressButton
                onClick={handleConfirmExisting}
                className="py-2 rounded-xl text-white text-xs font-bold"
                style={{ background: 'var(--sev-critical-grad)' }}
              >
                {t('Confirm Existing (+1)', 'تأكيد البلاغ (+1)')}
              </PressButton>
              <PressButton
                onClick={() => triggerScan('pothole')}
                className="py-2 rounded-xl border text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--sev-critical-border)',
                  color: 'var(--sev-critical)',
                }}
              >
                {t('Submit Separate', 'إرسال كبلاغ منفصل')}
              </PressButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edge-case 2: Low AI Confidence */}
      {isLow && (
        <div
          className="p-3 rounded-2xl border space-y-1"
          style={{
            backgroundColor: 'var(--sev-medium-soft)',
            borderColor: 'var(--sev-medium-border)',
          }}
        >
          <div className="text-xs font-bold" style={{ color: 'var(--sev-medium)' }}>
            ⚠️ {t('Low AI Confidence (48%) — Manual Verification Needed', 'دقة الذكاء الاصطناعي منخفضة (48%)')}
          </div>
          <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
            {t(
              'Image may be blurry. Retake photo or select the hazard category manually below.',
              'الصورة غير واضحة بما يكفي. أعد التصوير أو اختر التصنيف يدوياً بالأسفل.'
            )}
          </p>
        </div>
      )}

      {/* Location Row + Manual Pin Fallback */}
      <DepthCard className="p-3 rounded-2xl flex items-center justify-between gap-2">
        <div className="text-xs min-w-0">
          <div className="font-bold flex items-center gap-1" style={{ color: 'var(--text-primary)' }}>
            <MapPin className="w-3.5 h-3.5" style={{ color: 'var(--safe-green)' }} strokeWidth={1.75} />
            <span>{gpsAvailable ? t('Auto-Tagged Location', 'الموقع التلقائي (GPS)') : t('Manual Pin Active', 'تحديد يدوي للموقع')}</span>
          </div>
          <div className="truncate text-[11px]" style={{ color: 'var(--text-muted)' }}>
            {gpsAvailable ? '30.0626° N, 31.3456° E · Nasr City' : manualPinCoords}
          </div>
        </div>
        <div className="flex gap-1.5 shrink-0">
          <PressButton
            onClick={() => setReportDraftState((p) => ({ ...p, gpsAvailable: !p.gpsAvailable }))}
            className="px-2.5 py-1.5 rounded-xl text-[11px] font-semibold border"
            style={{
              backgroundColor: 'var(--surface-muted)',
              borderColor: 'var(--border)',
              color: 'var(--text-primary)',
            }}
          >
            {gpsAvailable ? t('Drop GPS', 'فقد GPS') : t('Restore GPS', 'استعادة')}
          </PressButton>
          {!gpsAvailable && (
            <PressButton
              onClick={() => setShowPinModal(true)}
              className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold rouvia-btn-navy"
            >
              {t('Pin Map', 'تحديد')}
            </PressButton>
          )}
        </div>
      </DepthCard>

      {/* Category Chips & AI Severity */}
      <DepthCard className="p-3 rounded-2xl space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
            {t('Problem Category', 'تصنيف المشكلة')}
          </span>
          <span
            className="text-[11px] px-2 py-0.5 rounded-full font-bold"
            style={
              isDup
                ? { backgroundColor: 'var(--sev-critical-soft)', color: 'var(--sev-critical)' }
                : isLow
                ? { backgroundColor: 'var(--sev-medium-soft)', color: 'var(--sev-medium)' }
                : { backgroundColor: 'var(--sev-high-soft)', color: 'var(--sev-high)' }
            }
          >
            {t('Severity:', 'الخطورة:')} {isDup ? 'Critical' : isLow ? 'Review' : 'High'}
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {HAZARD_CATEGORIES.slice(0, 6).map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <motion.button
                key={cat.id}
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() => setReportDraftState((p) => ({ ...p, selectedCategory: cat.id }))}
                className="text-[11px] px-2.5 py-1 rounded-full border font-medium transition"
                style={
                  active
                    ? { background: 'var(--brand-navy-grad)', color: '#FFFFFF', borderColor: 'var(--brand-navy)' }
                    : {
                        backgroundColor: 'var(--surface-muted)',
                        color: 'var(--text-secondary)',
                        borderColor: 'var(--border)',
                      }
                }
              >
                {lang === 'ar' ? cat.ar : cat.en}
              </motion.button>
            );
          })}
        </div>
      </DepthCard>

      {/* Notes Input */}
      <textarea
        rows={2}
        value={description}
        onChange={(e) => setReportDraftState((p) => ({ ...p, description: e.target.value }))}
        placeholder={t('Optional road landmark or lane note...', 'ملاحظات إضافية عن الحارة أو معلم قريب...')}
        className="w-full p-3 rounded-2xl border text-xs focus:outline-none"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--border-strong)',
          color: 'var(--text-primary)',
          boxShadow: 'var(--shadow-sm)',
        }}
      />

      {/* Submit CTA */}
      <PressButton
        onClick={handleSubmit}
        className={`w-full py-3 rounded-2xl font-bold text-sm flex items-center justify-center gap-1.5 ${
          isOffline ? 'text-white' : 'rouvia-btn-green'
        }`}
        style={isOffline ? { backgroundColor: 'var(--sev-medium)', boxShadow: 'var(--shadow-sm)' } : undefined}
      >
        <span>
          {isOffline
            ? t('💾 Save to Offline Queue (Auto-Sync)', '💾 حفظ في قائمة عدم الاتصال')
            : t('Submit Verified Report', 'إرسال البلاغ للتحقق')}
        </span>
        {!isOffline && <ForwardChevron className="w-4 h-4" />}
      </PressButton>

      {/* Manual Pin Fallback Modal */}
      <AnimatePresence>
        {showPinModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-30 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            onClick={() => setShowPinModal(false)}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              transition={{ duration: 0.2, ease: ROUVIA_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="w-full rounded-3xl border p-4 space-y-3"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border-strong)',
                boxShadow: 'var(--shadow-elevated)',
              }}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                  {t('Manual Map Pin Fallback', 'تحديد الموقع يدوياً على الخريطة')}
                </h3>
                <CloseButton onClick={() => setShowPinModal(false)} ariaLabel={t('Close modal', 'إغلاق')} />
              </div>

              <div
                className="h-32 rounded-2xl border relative flex items-center justify-center cursor-crosshair"
                style={{ backgroundColor: 'var(--map-land)', borderColor: 'var(--border)' }}
                onClick={() => {
                  setReportDraftState((p) => ({
                    ...p,
                    manualPinCoords: '30.0581° N, 31.3392° E (Manual Pin)',
                  }));
                }}
              >
                <MapPin className="w-7 h-7" style={{ color: 'var(--sev-critical)' }} strokeWidth={1.75} />
                <span className="absolute bottom-2 text-[10px] px-2 py-0.5 rounded bg-black/65 text-white">
                  {manualPinCoords}
                </span>
              </div>

              <PressButton
                onClick={() => setShowPinModal(false)}
                className="w-full py-2.5 rounded-xl text-xs font-bold rouvia-btn-green"
              >
                {t('Confirm Pin Location', 'تأكيد الموقع المحدد')}
              </PressButton>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
