import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mic, Volume2, VolumeX } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { BackButton } from '../NavIcons';
import { PressButton, ROUVIA_EASE } from '../MotionPrimitives';

export default function CitizenAlertsHud() {
  const { navigate } = useAuth();
  const { t, setReportDraftState } = useAppData();
  const [voiceAlerts, setVoiceAlerts] = useState(true);
  const [routeMode, setRouteMode] = useState('safer'); // 'current' | 'safer'

  return (
    <div
      className="text-white min-h-full p-4 space-y-4 flex flex-col justify-between"
      style={{
        background: 'radial-gradient(circle at 50% 0%, rgba(220,38,38,0.16) 0%, transparent 45%), linear-gradient(180deg, #07172E 0%, #050E1D 100%)',
      }}
    >
      <div className="space-y-4">
        {/* HUD Header with Slim Chevron Back Navigation */}
        <div className="flex items-center justify-between gap-2">
          <BackButton
            variant="hud"
            label={t('Exit HUD', 'خروج')}
            onClick={() => navigate('/citizen/home')}
          />

          <span className="text-[11px] px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-semibold border border-emerald-500/30 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            {t('Driving Mode', 'وضع القيادة')}
          </span>

          <PressButton
            onClick={() => setVoiceAlerts((v) => !v)}
            className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold flex items-center gap-1"
          >
            {voiceAlerts ? (
              <Volume2 className="w-3.5 h-3.5" strokeWidth={1.75} />
            ) : (
              <VolumeX className="w-3.5 h-3.5" strokeWidth={1.75} />
            )}
            <span>{voiceAlerts ? t('Voice ON', 'صوت مُفعّل') : t('Muted', 'صامت')}</span>
          </PressButton>
        </div>

        {/* Live Speed + Active Hazard Banner with Subtle Alert Pulse */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: ROUVIA_EASE }}
          className="rounded-3xl bg-red-600/20 border border-red-500/70 p-4 space-y-2.5 shadow-lg"
          style={{ boxShadow: '0 8px 28px rgba(220, 38, 38, 0.25), inset 0 1px 0 rgba(255,255,255,0.1)' }}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] px-2.5 py-1 rounded-full bg-red-600 text-white font-bold uppercase tracking-wide shadow">
              ⚠️ {t('Hazard Ahead · 180m', 'خطر أمامك · 180 متر')}
            </span>
            <span className="text-xl font-extrabold font-mono">
              62 <span className="text-xs font-normal text-slate-300">km/h</span>
            </span>
          </div>
          <div className="text-lg font-extrabold leading-snug">
            {t('Critical: Damaged Manhole in Center Lane', 'حرج: غطاء بالوعة تالف بالحارة الوسطى')}
          </div>
          <div className="text-xs text-red-200">
            {voiceAlerts
              ? `🔊 "${t('Caution: Road hazard 180 meters ahead. Keep left.', 'تحذير: خطر بالطريق بعد 180 متر، التزم اليسار.')}"`
              : t('Visual alert only (Voice alerts muted)', 'تنبيه مرئي فقط (الصوت مكتوم)')}
          </div>
        </motion.div>

        {/* Safer Route Comparison */}
        <div className="rounded-2xl bg-white/5 border border-white/10 p-3.5 space-y-2.5 backdrop-blur-sm">
          <div className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
            {t('Dynamic Safe Route Suggestion', 'اقتراح المسار الأكثر أماناً')}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => setRouteMode('current')}
              className={`p-3 rounded-xl border text-start transition ${
                routeMode === 'current'
                  ? 'bg-amber-500/20 border-amber-400 shadow-md'
                  : 'bg-white/5 border-white/10'
              }`}
            >
              <div className="text-xs text-slate-300">{t('Current Route', 'المسار الحالي')}</div>
              <div className="text-base font-bold mt-0.5">22 min</div>
              <div className="text-xs text-red-400 font-semibold mt-1">
                {t('3 High Hazards', '3 مخاطر عالية')}
              </div>
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => setRouteMode('safer')}
              className={`p-3 rounded-xl border text-start transition ${
                routeMode === 'safer'
                  ? 'bg-[#5F9560]/30 border-[#5F9560] shadow-md'
                  : 'bg-white/5 border-white/10'
              }`}
            >
              <div className="text-xs text-emerald-300 font-semibold">
                {t('Rouvia Safe Route', 'مسار Rouvia الآمن')}
              </div>
              <div className="text-base font-bold mt-0.5">24 min</div>
              <div className="text-xs text-emerald-400 font-semibold mt-1">
                {t('0 Critical Hazards', '0 مخاطر حرجة')}
              </div>
            </motion.button>
          </div>
        </div>
      </div>

      {/* Hands-Free Voice Quick Report CTA */}
      <PressButton
        onClick={() => {
          setReportDraftState((p) => ({ ...p, captureMode: 'voice' }));
          navigate('/citizen/report');
        }}
        className="w-full py-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 rouvia-btn-green"
      >
        <Mic className="w-5 h-5" strokeWidth={1.75} />
        <span>{t('Tap Anywhere to Voice-Report Hazard', 'اضغط للإبلاغ الصوتي السريع أثناء القيادة')}</span>
      </PressButton>
    </div>
  );
}
