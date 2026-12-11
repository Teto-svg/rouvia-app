import { useState } from 'react';
import { motion } from 'framer-motion';
import { Clock, PlusCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { ForwardChevron } from '../NavIcons';
import {
  AnimatedProgressBar,
  DepthCard,
  PressButton,
  StaggerGrid,
  StaggerItem,
} from '../MotionPrimitives';

export default function CitizenTracking() {
  const { navigate } = useAuth();
  const { t, reports, setEvalTargetId, showToast } = useAppData();
  const [trackingTab, setTrackingTab] = useState('active'); // 'active' | 'resolved' | 'all'

  const filtered = reports.filter((r) => {
    if (trackingTab === 'all') return true;
    if (trackingTab === 'resolved') return r.status === 'Resolved' || r.status === 'Closed';
    return r.status !== 'Resolved' && r.status !== 'Closed';
  });

  const getStatusStyle = (status) => {
    if (status === 'Resolved' || status === 'Closed') {
      return { backgroundColor: 'var(--safe-green-soft)', color: 'var(--safe-green-text)' };
    }
    if (status === 'Duplicate' || status === 'Needs Info') {
      return { backgroundColor: 'var(--sev-medium-soft)', color: 'var(--sev-medium)' };
    }
    if (status === 'Reopened') {
      return { backgroundColor: 'var(--sev-critical-soft)', color: 'var(--sev-critical)' };
    }
    return { backgroundColor: 'var(--info-soft)', color: 'var(--info)' };
  };

  return (
    <div className="p-4 space-y-3.5">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
          {t('Report Tracking', 'متابعة البلاغات')}
        </h2>
        <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
          {filtered.length} {t('Reports', 'بلاغات')}
        </span>
      </div>

      {/* Tabs */}
      <div
        className="grid grid-cols-3 gap-1 p-1 rounded-2xl text-xs font-semibold border"
        style={{
          backgroundColor: 'var(--surface-muted)',
          borderColor: 'var(--border)',
          boxShadow: 'var(--shadow-sm)',
        }}
      >
        {[
          { id: 'active', label: t('Active', 'نشطة') },
          { id: 'resolved', label: t('Resolved', 'تم إصلاحها') },
          { id: 'all', label: t('All', 'الكل') },
        ].map((tab) => (
          <motion.button
            key={tab.id}
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={() => setTrackingTab(tab.id)}
            className="py-1.5 rounded-xl transition"
            style={
              trackingTab === tab.id
                ? { backgroundColor: 'var(--surface)', color: 'var(--text-primary)', boxShadow: 'var(--shadow-sm)' }
                : { color: 'var(--text-muted)' }
            }
          >
            {tab.label}
          </motion.button>
        ))}
      </div>

      {/* Report List or Empty State */}
      {filtered.length === 0 ? (
        <DepthCard className="rounded-2xl p-6 text-center space-y-2.5">
          <div className="text-2xl">📋</div>
          <div className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
            {t('No reports in this view', 'لا توجد بلاغات في هذا القسم')}
          </div>
          <PressButton
            onClick={() => navigate('/citizen/report')}
            className="px-4 py-2 rounded-xl text-xs font-bold rouvia-btn-green"
          >
            {t('Submit New Report', 'تقديم بلاغ جديد')}
          </PressButton>
        </DepthCard>
      ) : (
        <StaggerGrid className="space-y-3">
          {filtered.map((r) => (
            <StaggerItem key={r.id}>
              <DepthCard interactive className="rounded-2xl p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono font-bold" style={{ color: 'var(--text-muted)' }}>
                    #{r.id} · {t(r.date, r.dateAr)}
                  </span>
                  <span className="text-[11px] px-2 py-0.5 rounded-full font-bold" style={getStatusStyle(r.status)}>
                    {r.status}
                  </span>
                </div>

                <div>
                  <div className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                    {t(r.title, r.titleAr)}
                  </div>
                  <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    📍 {t(r.loc, r.locAr)}
                  </div>
                </div>

                <div className="space-y-1.5 pt-0.5">
                  <AnimatedProgressBar
                    step={r.step}
                    total={6}
                    color={
                      r.status === 'Resolved' || r.status === 'Closed'
                        ? 'var(--safe-green)'
                        : r.status === 'Reopened'
                        ? 'var(--sev-critical)'
                        : 'var(--info)'
                    }
                  />
                  <div className="flex justify-between text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    <span className="truncate">{r.team}</span>
                    <span className="font-semibold shrink-0" style={{ color: 'var(--text-primary)' }}>
                      {r.eta}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2 pt-0.5">
                  {r.status === 'Resolved' ? (
                    <PressButton
                      onClick={() => {
                        setEvalTargetId(r.id);
                        navigate('/citizen/evaluate');
                      }}
                      className="flex-1 py-2 rounded-xl text-xs font-bold rouvia-btn-green flex items-center justify-center gap-1"
                    >
                      <span>{t('Evaluate Repair Quality', 'تقييم جودة الإصلاح')}</span>
                      <ForwardChevron className="w-3.5 h-3.5" />
                    </PressButton>
                  ) : (
                    <>
                      <PressButton
                        onClick={() =>
                          showToast(t(`Additional evidence attached to #${r.id}`, `تم إرفاق دليل إضافي للبلاغ #${r.id}`))
                        }
                        className="flex-1 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 border"
                        style={{
                          backgroundColor: 'var(--surface-muted)',
                          borderColor: 'var(--border)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        <PlusCircle className="w-3.5 h-3.5" strokeWidth={1.75} />
                        <span>{t('Add Evidence', 'دليل إضافي')}</span>
                      </PressButton>
                      <PressButton
                        onClick={() =>
                          showToast(t(`Authority SLA: ${r.slaHoursLeft}h remaining`, `المهلة المتبقية للجهة: ${r.slaHoursLeft} ساعة`))
                        }
                        className="px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1"
                        style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}
                      >
                        <Clock className="w-3.5 h-3.5" strokeWidth={1.75} />
                        <span>SLA</span>
                      </PressButton>
                    </>
                  )}
                </div>
              </DepthCard>
            </StaggerItem>
          ))}
        </StaggerGrid>
      )}
    </div>
  );
}
