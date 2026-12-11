import { useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import { useAppData } from '../context/AppDataContext';
import RouviaLogo from './RouviaLogo';
import { ROUVIA_EASE } from './MotionPrimitives';

/**
 * Signature Rouvia Brand Splash Screen (~2.6s)
 * Theme-aware (reads Light/Dark token before render to prevent flash)
 * Respects reduced-motion accessibility preferences.
 */
export default function SplashScreen({ onComplete }) {
  const { isDark } = useTheme();
  const { lang } = useAppData();
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const duration = prefersReduced ? 1100 : 2650;
    const timer = setTimeout(() => {
      onComplete?.();
    }, duration);
    return () => clearTimeout(timer);
  }, [onComplete, prefersReduced]);

  return (
    <motion.div
      key="rouvia-splash"
      initial={{ opacity: 1 }}
      exit={{
        opacity: 0,
        scale: prefersReduced ? 1 : 1.025,
        transition: { duration: 0.42, ease: ROUVIA_EASE },
      }}
      className="absolute inset-0 z-50 flex flex-col items-center justify-between px-6 py-10 overflow-hidden select-none"
      style={{ background: 'var(--splash-bg)' }}
      aria-label="Rouvia Startup Experience"
    >
      {/* Subtle Ambient Horizon & Highway Grid Lines */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1.08 }}
          transition={{ duration: prefersReduced ? 0.2 : 2.2, ease: ROUVIA_EASE }}
          className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 rounded-full blur-3xl"
          style={{ backgroundColor: 'var(--splash-glow)' }}
        />

        {/* Minimal architectural road-vector backdrop */}
        <svg
          viewBox="0 0 380 690"
          className="w-full h-full opacity-[0.08]"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M40,690 Q165,420 190,0"
            stroke={isDark ? '#86EFAC' : '#0B1F3A'}
            strokeWidth="1.5"
            fill="none"
          />
          <path
            d="M340,690 Q215,420 190,0"
            stroke={isDark ? '#86EFAC' : '#0B1F3A'}
            strokeWidth="1.5"
            fill="none"
          />
          <line
            x1="190"
            y1="690"
            x2="190"
            y2="340"
            stroke={isDark ? '#5F9560' : '#0B1F3A'}
            strokeWidth="2"
            strokeDasharray="10,12"
          />
        </svg>
      </div>

      {/* Top Subtle Institutional Badge */}
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.15, ease: ROUVIA_EASE }}
        className="relative z-10 text-[10px] font-bold uppercase tracking-[0.22em] px-3 py-1 rounded-full border"
        style={{
          color: 'var(--safe-green-text)',
          backgroundColor: 'var(--safe-green-soft)',
          borderColor: 'var(--safe-green-border)',
        }}
      >
        {lang === 'ar' ? 'منظومة الطرق الذكية' : 'Smart Infrastructure Network'}
      </motion.div>

      {/* Center Logo Reveal + Wordmark + Tagline */}
      <div className="relative z-10 flex flex-col items-center text-center space-y-5">
        {/* Elevated Logo Emblem Container with Subtle Light Sweep */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, scale: 0.86, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: prefersReduced ? 0.3 : 0.85, delay: 0.15, ease: ROUVIA_EASE }}
          className="relative px-7 py-5 rounded-3xl border overflow-hidden"
          style={{
            backgroundColor: isDark ? 'rgba(17, 30, 50, 0.72)' : 'rgba(255, 255, 255, 0.82)',
            borderColor: 'var(--border)',
            boxShadow: 'var(--shadow-elevated), var(--highlight-inset)',
            backdropFilter: 'blur(14px)',
          }}
        >
          {/* Specular Light Sweep across Logo */}
          {!prefersReduced && (
            <motion.div
              initial={{ x: '-140%' }}
              animate={{ x: '220%' }}
              transition={{ duration: 1.15, delay: 0.75, ease: ROUVIA_EASE }}
              className="absolute inset-y-0 w-20 -skew-x-12 pointer-events-none"
              style={{
                background: isDark
                  ? 'linear-gradient(90deg, transparent, rgba(134, 239, 172, 0.22), transparent)'
                  : 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.78), transparent)',
              }}
            />
          )}
          <RouviaLogo className="h-14 w-auto relative z-10" />
        </motion.div>

        {/* ROUVIA Wordmark & Precision Line */}
        <div className="space-y-2.5 flex flex-col items-center">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, letterSpacing: '0.45em', y: 6 }}
            animate={{ opacity: 1, letterSpacing: '0.28em', y: 0 }}
            transition={{ duration: prefersReduced ? 0.25 : 0.75, delay: 0.65, ease: ROUVIA_EASE }}
            className="text-xl font-extrabold uppercase pl-[0.28em]"
            style={{ color: 'var(--text-primary)' }}
          >
            ROUVIA
          </motion.div>

          <motion.div
            initial={prefersReduced ? false : { scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{ duration: prefersReduced ? 0.2 : 0.6, delay: 0.95, ease: ROUVIA_EASE }}
            className="h-0.5 w-16 rounded-full"
            style={{ background: 'linear-gradient(90deg, transparent, var(--safe-green), transparent)' }}
          />

          {/* Signature Brand Tagline */}
          <motion.p
            initial={prefersReduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: prefersReduced ? 0.25 : 0.65, delay: 1.15, ease: ROUVIA_EASE }}
            className="text-sm font-semibold tracking-wide"
            style={{ color: 'var(--text-secondary)' }}
          >
            Smart Roads. Safer Journeys.
          </motion.p>

          {lang === 'ar' && (
            <motion.p
              initial={prefersReduced ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 1.3, ease: ROUVIA_EASE }}
              className="text-xs font-semibold"
              style={{ color: 'var(--safe-green-text)' }}
            >
              طرق ذكية. رحلات أكثر أماناً.
            </motion.p>
          )}
        </div>
      </div>

      {/* Bottom Minimal Progress Trace (Not a generic spinner) */}
      <div className="relative z-10 w-full max-w-[180px] space-y-2 text-center">
        <div
          className="h-1 w-full rounded-full overflow-hidden"
          style={{ backgroundColor: 'var(--border)' }}
        >
          <motion.div
            initial={{ width: '0%' }}
            animate={{ width: '100%' }}
            transition={{ duration: prefersReduced ? 0.8 : 2.3, ease: ROUVIA_EASE }}
            className="h-full rounded-full"
            style={{ background: 'var(--safe-green-grad)' }}
          />
        </div>
        <div className="text-[10px] font-medium tracking-wider uppercase" style={{ color: 'var(--text-muted)' }}>
          {lang === 'ar' ? 'تأمين الجلسة...' : 'Initializing Safety Grid'}
        </div>
      </div>
    </motion.div>
  );
}
