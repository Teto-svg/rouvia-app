import { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { BackButton } from '../NavIcons';
import { DepthCard, PressButton } from '../MotionPrimitives';

export default function CitizenEvaluate() {
  const { addCitizenPoints, navigate } = useAuth();
  const { t, reports, evalTargetId, evaluateReportRepair, showToast } = useAppData();

  const target =
    reports.find((r) => r.id === evalTargetId) ||
    reports.find((r) => r.status === 'Resolved') ||
    reports[0];

  const [evalTab, setEvalTab] = useState('side'); // 'side' | 'after'
  const [rating, setRating] = useState(4);
  const [checks, setChecks] = useState({ removed: true, level: true });

  const handleOutcome = (outcome) => {
    evaluateReportRepair(target.id, outcome);
    if (outcome === 'closed') {
      addCitizenPoints(25);
      showToast(t('Thank you! Repair verified & closed (+25 pts)', 'شكراً لك! تم تأكيد الإصلاح وإغلاق البلاغ (+25 نقطة)'));
    } else {
      showToast(t('Report reopened & escalated to supervisor', 'تمت إعادة فتح البلاغ وتصعيده للمشرف'));
    }
  };

  return (
    <div className="p-4 space-y-3.5">
      {/* Header with Slim Back Navigation */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <BackButton onClick={() => navigate('/citizen/tracking')} ariaLabel={t('Back to Tracking', 'العودة للمتابعة')} />
          <h2 className="text-base font-bold truncate" style={{ color: 'var(--text-primary)' }}>
            {t('Repair Quality Evaluation', 'تقييم جودة الإصلاح')}
          </h2>
        </div>
        <span className="text-xs font-mono font-bold shrink-0" style={{ color: 'var(--text-muted)' }}>
          #{target?.id}
        </span>
      </div>

      {/* Before vs After Photo Comparison */}
      <DepthCard className="rounded-2xl p-3 space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold" style={{ color: 'var(--text-primary)' }}>
            {t('Evidence Comparison', 'مقارنة الصور قبل وبعد')}
          </span>
          <div
            className="flex gap-1 p-0.5 rounded-xl font-semibold border"
            style={{ backgroundColor: 'var(--surface-muted)', borderColor: 'var(--border)' }}
          >
            <button
              type="button"
              onClick={() => setEvalTab('side')}
              className="px-2 py-0.5 rounded-lg text-[11px]"
              style={
                evalTab === 'side'
                  ? { backgroundColor: 'var(--surface)', color: 'var(--text-primary)', boxShadow: 'var(--shadow-sm)' }
                  : { color: 'var(--text-muted)' }
              }
            >
              {t('Side/Side', 'مقارنة')}
            </button>
            <button
              type="button"
              onClick={() => setEvalTab('after')}
              className="px-2 py-0.5 rounded-lg text-[11px]"
              style={
                evalTab === 'after'
                  ? { backgroundColor: 'var(--surface)', color: 'var(--text-primary)', boxShadow: 'var(--shadow-sm)' }
                  : { color: 'var(--text-muted)' }
              }
            >
              {t('After', 'بعد')}
            </button>
          </div>
        </div>

        <div className={`grid ${evalTab === 'side' ? 'grid-cols-2' : 'grid-cols-1'} gap-2`}>
          {evalTab === 'side' && (
            <div className="rounded-xl overflow-hidden border border-red-400/40 bg-slate-800 p-2 text-center space-y-1">
              <svg viewBox="0 0 120 75" className="w-full h-20 rounded bg-slate-700">
                <circle cx="60" cy="38" r="20" fill="#0F172A" stroke="#DC2626" strokeWidth="2.5" strokeDasharray="4,2" />
              </svg>
              <div className="text-[11px] font-bold text-red-300">{t('BEFORE (Citizen)', 'قبل (المواطن)')}</div>
            </div>
          )}
          <div className="rounded-xl overflow-hidden border border-emerald-400/40 bg-slate-800 p-2 text-center space-y-1">
            <svg viewBox="0 0 120 75" className="w-full h-20 rounded bg-slate-600">
              <circle cx="60" cy="38" r="19" fill="#94A3B8" stroke="#5F9560" strokeWidth="2.5" />
              <line x1="48" y1="38" x2="72" y2="38" stroke="#475569" strokeWidth="2" />
            </svg>
            <div className="text-[11px] font-bold text-emerald-300">
              {t('AFTER (Maintenance)', 'بعد (فريق الصيانة)')}
            </div>
          </div>
        </div>
      </DepthCard>

      {/* Rating & Checklist */}
      <DepthCard className="rounded-2xl p-3.5 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
            {t('Rate Repair Quality', 'تقييم جودة التنفيذ')}
          </span>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <motion.button
                key={n}
                type="button"
                whileTap={{ scale: 0.85 }}
                onClick={() => setRating(n)}
                aria-label={`${n} stars`}
                className={`text-lg ${n <= rating ? 'text-amber-400' : 'text-slate-400'}`}
              >
                ★
              </motion.button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={checks.removed}
              onChange={() => setChecks((c) => ({ ...c, removed: !c.removed }))}
              className="accent-[#5F9560]"
            />
            <span>{t('Hazard completely resolved', 'تمت إزالة الخطر بالكامل')}</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={checks.level}
              onChange={() => setChecks((c) => ({ ...c, level: !c.level }))}
              className="accent-[#5F9560]"
            />
            <span>{t('Road surface is level & safe', 'سطح الطريق مستوٍ وآمن')}</span>
          </label>
        </div>
      </DepthCard>

      {target?.evalOutcome ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="p-3.5 rounded-2xl border text-xs font-bold text-center"
          style={
            target.evalOutcome === 'closed'
              ? {
                  backgroundColor: 'var(--safe-green-soft)',
                  borderColor: 'var(--safe-green-border)',
                  color: 'var(--safe-green-text)',
                }
              : {
                  backgroundColor: 'var(--sev-critical-soft)',
                  borderColor: 'var(--sev-critical-border)',
                  color: 'var(--sev-critical)',
                }
          }
        >
          {target.evalOutcome === 'closed'
            ? t(
                `✅ Report #${target.id} Closed! Authority KPI updated (+25 pts)`,
                `✅ تم إغلاق البلاغ #${target.id} وتحديث مؤشر أداء الجهة (+25 نقطة)`
              )
            : t(
                `🔄 Report #${target.id} Reopened & Escalated to Authority Supervisor`,
                `🔄 تمت إعادة فتح البلاغ #${target.id} وتصعيده لمشرف الجهة`
              )}
        </motion.div>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          <PressButton
            onClick={() => handleOutcome('reopened')}
            className="py-3 rounded-xl border font-bold text-xs"
            style={{
              backgroundColor: 'var(--sev-critical-soft)',
              borderColor: 'var(--sev-critical-border)',
              color: 'var(--sev-critical)',
            }}
          >
            {t('Not Fixed · Reopen', 'غير مكتمل · إعادة فتح')}
          </PressButton>
          <PressButton
            onClick={() => handleOutcome('closed')}
            className="py-3 rounded-xl font-bold text-xs rouvia-btn-green"
          >
            {t('Confirm Fix & Close', 'تأكيد وإغلاق البلاغ')}
          </PressButton>
        </div>
      )}
    </div>
  );
}
