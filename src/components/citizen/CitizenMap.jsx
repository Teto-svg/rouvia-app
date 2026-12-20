import { useState } from 'react';
import { motion } from 'framer-motion';
import { ThumbsUp } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { HAZARD_CATEGORIES } from '../../data/mockData';
import { PressButton, ROUVIA_EASE } from '../MotionPrimitives';

export default function CitizenMap() {
  const { addCitizenPoints } = useAuth();
  const { t, lang, reports, confirmReportPin, showToast } = useAppData();

  const [mapLayer, setMapLayer] = useState('pins'); // 'pins' | 'heatmap'
  const [mapFilter, setMapFilter] = useState('All');
  const [selectedPinId, setSelectedPinId] = useState(reports[0]?.id || 'RV-2048');

  const filters = ['All', ...HAZARD_CATEGORIES.slice(0, 5).map((c) => c.id)];
  const visiblePins =
    mapFilter === 'All' ? reports : reports.filter((p) => p.cat === mapFilter);
  const selected =
    visiblePins.find((p) => p.id === selectedPinId) || visiblePins[0] || null;

  const getSevColor = (sev) => {
    if (sev === 'Critical') return 'var(--sev-critical)';
    if (sev === 'High') return 'var(--sev-high)';
    return 'var(--sev-medium)';
  };

  return (
    <div className="flex flex-col h-full">
      {/* Top Filter Strip */}
      <div
        className="p-3 border-b space-y-2 shrink-0 rouvia-glass"
        style={{ borderColor: 'var(--border)' }}
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
            {t('Road Risk Map', 'خريطة مخاطر الطرق')}
          </h2>
          <div
            className="flex p-0.5 rounded-xl text-[11px] font-semibold border"
            style={{ backgroundColor: 'var(--surface-muted)', borderColor: 'var(--border)' }}
          >
            <button
              type="button"
              onClick={() => setMapLayer('pins')}
              className="px-2.5 py-1 rounded-lg transition"
              style={
                mapLayer === 'pins'
                  ? { backgroundColor: 'var(--surface)', color: 'var(--text-primary)', boxShadow: 'var(--shadow-sm)' }
                  : { color: 'var(--text-muted)' }
              }
            >
              {t('Pins', 'علامات')}
            </button>
            <button
              type="button"
              onClick={() => setMapLayer('heatmap')}
              className="px-2.5 py-1 rounded-lg transition"
              style={
                mapLayer === 'heatmap'
                  ? { background: 'var(--brand-navy-grad)', color: '#FFFFFF' }
                  : { color: 'var(--text-muted)' }
              }
            >
              {t('Heatmap', 'حرارية')}
            </button>
          </div>
        </div>

        <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
          {filters.map((f) => {
            const active = mapFilter === f;
            const catObj = HAZARD_CATEGORIES.find((c) => c.id === f);
            const label = f === 'All' ? t('All', 'الكل') : lang === 'ar' ? catObj?.ar : catObj?.en;
            return (
              <motion.button
                key={f}
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() => setMapFilter(f)}
                className="shrink-0 text-[11px] px-2.5 py-1 rounded-full border font-medium"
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
                {label}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Interactive Vector Map Canvas */}
      <div
        className="relative flex-1 overflow-hidden min-h-[260px]"
        style={{ backgroundColor: 'var(--map-land)' }}
      >
        <svg viewBox="0 0 360 320" className="w-full h-full">
          <rect width="360" height="320" fill="var(--map-land)" />
          <path d="M0,90 Q180,75 360,115" stroke="var(--map-road)" strokeWidth="14" fill="none" />
          <path d="M0,210 Q160,230 360,190" stroke="var(--map-road)" strokeWidth="18" fill="none" />
          <path d="M110,0 L130,320" stroke="var(--map-road)" strokeWidth="12" fill="none" />
          <path d="M250,0 L235,320" stroke="var(--map-road)" strokeWidth="16" fill="none" />
          <rect x="20" y="120" width="70" height="60" rx="12" fill="var(--map-park)" />

          {mapLayer === 'heatmap' && (
            <>
              <circle cx="100" cy="95" r="48" fill="#DC2626" opacity="0.30" />
              <circle cx="100" cy="95" r="24" fill="#DC2626" opacity="0.45" />
              <circle cx="188" cy="140" r="42" fill="#EA580C" opacity="0.28" />
              <circle cx="265" cy="200" r="45" fill="#D97706" opacity="0.30" />
            </>
          )}
        </svg>

        {/* Animated Hazard Markers */}
        {visiblePins.map((p, idx) => {
          const active = selected?.id === p.id;
          const isCritical = p.sev === 'Critical';
          return (
            <motion.button
              key={p.id}
              type="button"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: active ? 1.2 : 1, opacity: 1 }}
              transition={{ duration: 0.28, delay: idx * 0.04, ease: ROUVIA_EASE }}
              whileTap={{ scale: 0.92 }}
              onClick={() => setSelectedPinId(p.id)}
              style={{
                left: `${p.x}%`,
                top: `${p.y}%`,
                backgroundColor: getSevColor(p.sev),
                boxShadow: '0 4px 12px rgba(0,0,0,0.28)',
              }}
              aria-label={`${p.title} (${p.sev})`}
              className={`absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full text-white text-xs font-bold border-2 flex items-center justify-center ${
                active ? 'border-white z-10 ring-2 ring-blue-400' : 'border-white/85'
              }`}
            >
              {isCritical && (
                <span
                  className="absolute inset-0 rounded-full pulse-ring pointer-events-none"
                  style={{ border: '2px solid var(--sev-critical)' }}
                />
              )}
              <span className="relative z-10">{isCritical ? '!' : p.confirms}</span>
            </motion.button>
          );
        })}

        {/* User GPS Indicator */}
        <div
          style={{ left: '48%', top: '55%' }}
          className="absolute w-4 h-4 rounded-full bg-blue-600 border-2 border-white shadow-md"
          title={t('Your Location', 'موقعك الحالي')}
        >
          <span className="absolute -inset-1.5 rounded-full bg-blue-500/35 pulse-ring pointer-events-none" />
        </div>
      </div>

      {/* Bottom Sheet for Selected Pin */}
      <motion.div
        key={selected?.id || 'empty'}
        initial={{ y: 8, opacity: 0.85 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.2, ease: ROUVIA_EASE }}
        className="border-t p-3.5 shrink-0"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--border)',
          boxShadow: '0 -4px 18px rgba(11,31,58,0.06)',
        }}
      >
        {!selected ? (
          <div className="flex items-center justify-between text-xs py-1">
            <span style={{ color: 'var(--text-muted)' }}>
              {t(`No "${mapFilter}" hazards found nearby.`, `لا توجد بلاغات "${mapFilter}" في هذه المنطقة.`)}
            </span>
            <button
              type="button"
              onClick={() => setMapFilter('All')}
              className="font-bold underline"
              style={{ color: 'var(--safe-green-text)' }}
            >
              {t('Clear Filter', 'إعادة ضبط')}
            </button>
          </div>
        ) : (
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span
                  className="text-[11px] px-2 py-0.5 rounded-full text-white font-bold"
                  style={{ backgroundColor: getSevColor(selected.sev) }}
                >
                  {selected.sev}
                </span>
                <span className="text-[11px] font-semibold" style={{ color: 'var(--text-muted)' }}>
                  AI {selected.aiConfidence}% · #{selected.id}
                </span>
              </div>
              <div className="text-sm font-bold mt-1 truncate" style={{ color: 'var(--text-primary)' }}>
                {t(selected.title, selected.titleAr)}
              </div>
              <div className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                📍 {t(selected.loc, selected.locAr)} · {selected.status}
              </div>
            </div>
            <PressButton
              onClick={() => {
                confirmReportPin(selected.id);
                addCitizenPoints(5);
                showToast(
                  t(
                    'Hazard confirmed (+5 pts)! Priority score increased.',
                    'تم تأكيد الخطر (+5 نقاط) ورفع أولوية الصيانة.'
                  )
                );
              }}
              className="shrink-0 px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5"
              style={{
                backgroundColor: 'var(--safe-green-soft)',
                borderColor: 'var(--safe-green-border)',
                color: 'var(--safe-green-text)',
              }}
            >
              <ThumbsUp className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>
                {t('Confirm', 'تأكيد')} ({selected.confirms})
              </span>
            </PressButton>
          </div>
        )}
      </motion.div>
    </div>
  );
}
