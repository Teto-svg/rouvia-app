import { motion } from 'framer-motion';
import { Bell, Car, CheckCircle2, Leaf, ShieldAlert, Sparkles, Trees } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import RouviaLogo from '../RouviaLogo';
import { ForwardChevron } from '../NavIcons';
import {
  AnimatedCounter,
  AnimatedProgressBar,
  DepthCard,
  PressButton,
  StaggerGrid,
  StaggerItem,
} from '../MotionPrimitives';

export default function CitizenHome({ onOpenNotifications }) {
  const { session, navigate } = useAuth();
  const { t, isOffline, offlineQueue, reports, notifications, setEvalTargetId, lang } = useAppData();

  const unreadCount = notifications.filter((n) => n.role === 'citizen' && !n.read).length;
  const nearbyHazards = reports.filter((r) => r.status !== 'Closed' && r.status !== 'Duplicate').length;
  const myReports = reports.filter(
    (r) => r.reporterCitizenId === session?.id || r.id === 'RV-2048' || r.id === 'RV-2031'
  );
  const pendingEval = reports.find((r) => r.status === 'Resolved' && !r.evalOutcome);
  const activeReport = reports.find((r) => r.status === 'In Progress') || reports[0];

  const displayName = lang === 'ar' ? session?.fullNameAr || session?.fullName : session?.fullName;

  return (
    <StaggerGrid className="p-4 space-y-4">
      {/* Top Bar */}
      <StaggerItem className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <RouviaLogo className="h-7 w-auto" />
          <div className="min-w-0 border-s ps-2.5" style={{ borderColor: 'var(--border)' }}>
            <div className="text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>
              {t('Good Afternoon,', 'مساء الخير،')}
            </div>
            <div className="text-sm font-extrabold tracking-tight truncate" style={{ color: 'var(--text-primary)' }}>
              {displayName}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {/* Driving Mode is a Citizen feature */}
          <PressButton
            onClick={() => navigate('/citizen/alerts')}
            className="px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 rouvia-btn-navy"
          >
            <Car className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>{t('Drive Mode', 'القيادة')}</span>
          </PressButton>

          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={onOpenNotifications}
            aria-label={t('Open notifications', 'فتح الإشعارات')}
            className="w-9 h-9 rounded-full border flex items-center justify-center relative rouvia-card"
            style={{ color: 'var(--text-primary)' }}
          >
            <Bell className="w-4 h-4" strokeWidth={1.75} />
            {unreadCount > 0 && (
              <motion.span
                initial={{ scale: 0.6 }}
                animate={{ scale: [1, 1.25, 1] }}
                transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
                className="w-2.5 h-2.5 rounded-full absolute top-1.5 right-1.5 ring-2"
                style={{ backgroundColor: 'var(--sev-critical)', '--tw-ring-color': 'var(--surface)' }}
              />
            )}
          </motion.button>
        </div>
      </StaggerItem>

      {/* Offline Status Banner */}
      {isOffline && (
        <StaggerItem>
          <div
            className="p-3 rounded-2xl border flex items-center justify-between gap-2"
            style={{
              backgroundColor: 'var(--sev-medium-soft)',
              borderColor: 'var(--sev-medium-border)',
              color: 'var(--sev-medium)',
            }}
          >
            <div className="text-xs">
              <span className="font-bold">{t('Offline Mode Active:', 'وضع عدم الاتصال:')}</span>{' '}
              <span>
                {offlineQueue.length} {t('draft(s) waiting to sync.', 'مسودة بانتظار المزامنة.')}
              </span>
            </div>
            <button
              type="button"
              onClick={() => navigate('/citizen/profile')}
              className="text-xs font-bold underline shrink-0"
            >
              {t('View', 'عرض')}
            </button>
          </div>
        </StaggerItem>
      )}

      {/* Primary AI Action Hero with 3D Depth & Ambient Glow */}
      <StaggerItem>
        <div
          className="rounded-3xl text-white p-4 space-y-3.5 relative overflow-hidden border border-white/10"
          style={{
            background: 'var(--brand-navy-hero)',
            boxShadow: 'var(--shadow-elevated), inset 0 1px 0 rgba(255,255,255,0.14)',
          }}
        >
          {/* Ambient radial glow */}
          <div
            className="absolute -top-10 -right-10 w-36 h-36 rounded-full blur-2xl pointer-events-none"
            style={{ backgroundColor: 'rgba(95, 149, 96, 0.25)' }}
          />
          <div className="space-y-1 relative z-10">
            <span className="inline-flex items-center gap-1.5 text-[11px] px-2.5 py-0.5 rounded-full bg-[#5F9560]/25 text-emerald-200 font-semibold border border-[#5F9560]/50 backdrop-blur-sm">
              <Sparkles className="w-3 h-3" strokeWidth={1.75} />
              YOLOv8 AI Ready
            </span>
            <h2 className="text-base font-extrabold tracking-tight pt-0.5">
              {t('Spot a Road Hazard?', 'هل لاحظت مشكلة بالطريق؟')}
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              {t(
                'Snap a photo or voice note — AI detects damage & severity automatically.',
                'صوّر المشكلة وسيقوم الذكاء الاصطناعي بتصنيفها وتقييم خطورتها فوراً.'
              )}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2.5 relative z-10">
            <PressButton
              onClick={() => navigate('/citizen/report')}
              className="py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 rouvia-btn-green"
            >
              <span>📷</span>
              <span>{t('AI Report Now', 'بلاغ ذكي الآن')}</span>
            </PressButton>
            <PressButton
              onClick={() => navigate('/citizen/alerts')}
              className="py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-xs flex items-center justify-center gap-1.5 border border-white/15 backdrop-blur-sm"
            >
              <ShieldAlert className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>{t('Driving Alerts', 'تنبيهات القيادة')}</span>
            </PressButton>
          </div>
        </div>
      </StaggerItem>

      {/* KPI Summary Cards with Animated Counters */}
      <StaggerItem className="grid grid-cols-3 gap-2.5">
        <DepthCard
          onClick={() => navigate('/citizen/map')}
          className="p-3 rounded-2xl text-start transition"
        >
          <div className="text-lg font-extrabold tabular-nums" style={{ color: 'var(--sev-critical)' }}>
            <AnimatedCounter value={nearbyHazards} />
          </div>
          <div className="text-[11px] font-medium leading-tight mt-0.5" style={{ color: 'var(--text-muted)' }}>
            {t('Hazards Nearby', 'أخطار قريبة')}
          </div>
        </DepthCard>

        <DepthCard
          onClick={() => navigate('/citizen/tracking')}
          className="p-3 rounded-2xl text-start transition"
        >
          <div className="text-lg font-extrabold tabular-nums" style={{ color: 'var(--text-primary)' }}>
            <AnimatedCounter value={myReports.length} />
          </div>
          <div className="text-[11px] font-medium leading-tight mt-0.5" style={{ color: 'var(--text-muted)' }}>
            {t('My Reports', 'بلاغاتي')}
          </div>
        </DepthCard>

        <DepthCard
          onClick={() => navigate('/citizen/profile')}
          className="p-3 rounded-2xl text-start transition"
        >
          <div className="text-lg font-extrabold tabular-nums" style={{ color: 'var(--safe-green)' }}>
            <AnimatedCounter value={session?.points ?? 420} />
          </div>
          <div className="text-[11px] font-medium leading-tight mt-0.5" style={{ color: 'var(--text-muted)' }}>
            {t('Safety Points', 'نقاط الأمان')}
          </div>
        </DepthCard>
      </StaggerItem>

      {/* 100 Million Trees Initiative Entry Card */}
      <StaggerItem>
        <motion.button
          type="button"
          whileHover={{ y: -1.5 }}
          whileTap={{ scale: 0.985 }}
          onClick={() => navigate('/trees')}
          className="w-full text-start rounded-2xl p-3.5 border flex items-center justify-between gap-3 transition"
          style={{
            background:
              'linear-gradient(135deg, rgba(95, 149, 96, 0.16) 0%, rgba(47, 94, 48, 0.07) 100%)',
            borderColor: 'var(--safe-green-border)',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 text-white relative"
              style={{ background: 'var(--safe-green-grad)', boxShadow: 'var(--shadow-btn-green)' }}
            >
              <Trees className="w-5 h-5" strokeWidth={1.75} />
              <Leaf className="w-3 h-3 absolute -top-1 -right-1 text-emerald-200" strokeWidth={2} />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-extrabold truncate" style={{ color: 'var(--text-primary)' }}>
                {t('100 Million Trees Initiative', 'مبادرة 100 مليون شجرة')}
              </div>
              <div className="text-[11px] truncate" style={{ color: 'var(--safe-green-text)' }}>
                {t('Green Roads & Environmental Support', 'دعم التشجير والطرق الخضراء')}
              </div>
            </div>
          </div>
          <ForwardChevron className="w-4 h-4" />
        </motion.button>
      </StaggerItem>

      {/* Action Needed: Repair Evaluation Banner */}
      {pendingEval && (
        <StaggerItem>
          <div
            className="rounded-2xl p-3.5 border flex items-center justify-between gap-3"
            style={{
              backgroundColor: 'var(--safe-green-soft)',
              borderColor: 'var(--safe-green-border)',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            <div className="space-y-0.5 min-w-0">
              <div className="text-xs font-bold flex items-center gap-1.5" style={{ color: 'var(--text-primary)' }}>
                <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: 'var(--safe-green)' }} strokeWidth={1.75} />
                <span className="truncate">{t('Repair Completed — Needs Review', 'تم الإصلاح — بانتظار تقييمك')}</span>
              </div>
              <div className="text-[11px] truncate" style={{ color: 'var(--text-secondary)' }}>
                #{pendingEval.id} · {t(pendingEval.loc, pendingEval.locAr)}
              </div>
            </div>
            <PressButton
              onClick={() => {
                setEvalTargetId(pendingEval.id);
                navigate('/citizen/evaluate');
              }}
              className="shrink-0 px-3 py-2 rounded-xl text-xs font-bold rouvia-btn-green"
            >
              {t('Evaluate', 'تقييم')}
            </PressButton>
          </div>
        </StaggerItem>
      )}

      {/* Active Report Tracker Preview */}
      {activeReport && (
        <StaggerItem>
          <DepthCard interactive className="rounded-2xl p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                {t(`Active Report #${activeReport.id}`, `بلاغ نشط #${activeReport.id}`)}
              </span>
              <span
                className="text-[11px] px-2 py-0.5 rounded-full font-semibold"
                style={{ backgroundColor: 'var(--info-soft)', color: 'var(--info)' }}
              >
                {activeReport.status}
              </span>
            </div>
            <div className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
              {t(activeReport.title, activeReport.titleAr)} — {t(activeReport.loc, activeReport.locAr)}
            </div>
            <AnimatedProgressBar
              step={activeReport.step}
              total={6}
              color={activeReport.step >= 5 ? 'var(--safe-green)' : 'var(--info)'}
            />
            <div className="flex items-center justify-between text-[11px]" style={{ color: 'var(--text-muted)' }}>
              <span>{t('Assigned:', 'الجهة:')} {activeReport.team}</span>
              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/citizen/tracking')}
                className="font-bold inline-flex items-center gap-0.5"
                style={{ color: 'var(--text-primary)' }}
              >
                <span>{t('Details', 'التفاصيل')}</span>
                <ForwardChevron className="w-3.5 h-3.5" />
              </motion.button>
            </div>
          </DepthCard>
        </StaggerItem>
      )}
    </StaggerGrid>
  );
}
