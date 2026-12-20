import { useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import { useAppData } from '../context/AppDataContext';
import {
  EGYPT_FLAG_DARK,
  EGYPT_FLAG_LIGHT,
  TRANSPARENT_LOGO_DARK,
  TRANSPARENT_LOGO_LIGHT,
} from './RouviaLogo';
import { ROUVIA_EASE } from './MotionPrimitives';

/**
 * Signature Rouvia Splash Screen (~2.8s)
 *
 * Composition:
 * - Very top edge: Standalone Egyptian Flag (zero white/gray halo, high-contrast in Dark Mode)
 * - Background composition: Continuous road-inspired light trail emerging softly from
 *   the lower horizon, flowing naturally behind the road-shaped R, and fading seamlessly
 *   into the upper composition (no abrupt edge cuts).
 * - Center: Transparent official Rouvia logo (navy in Light Mode, white in Dark Mode)
 * - Underneath logo: "AI-Powered Smart Road Safety & Infrastructure Monitoring"
 */
export default function SplashScreen({ onComplete }) {
  const { isDark } = useTheme();
  const { lang } = useAppData();
  const prefersReduced = useReducedMotion();

  const logoSrc = isDark ? TRANSPARENT_LOGO_DARK : TRANSPARENT_LOGO_LIGHT;
  const flagSrc = isDark ? EGYPT_FLAG_DARK : EGYPT_FLAG_LIGHT;

  const splashBg = isDark
    ? 'radial-gradient(circle at 52% 54%, rgba(95, 149, 96, 0.14) 0%, transparent 52%), linear-gradient(180deg, #040912 0%, #071324 62%, #050B16 100%)'
    : 'radial-gradient(circle at 52% 54%, rgba(95, 149, 96, 0.13) 0%, transparent 56%), linear-gradient(180deg, #FFFFFF 0%, #F4F7FB 100%)';

  useEffect(() => {
    const duration = prefersReduced ? 1150 : 2850;
    const timer = setTimeout(() => {
      onComplete?.();
    }, duration);
    return () => clearTimeout(timer);
  }, [onComplete, prefersReduced]);

  // Continuous curved road-journey trajectory running full-bleed across the splash canvas
  const roadTrailPath =
    'M -35 675 C 35 555, 72 440, 118 372 C 165 304, 245 316, 308 242 C 356 186, 392 128, 430 48';

  return (
    <motion.div
      key={`splash-${isDark ? 'dark' : 'light'}`}
      initial={{ opacity: 1 }}
      exit={{
        opacity: 0,
        scale: prefersReduced ? 1 : 1.02,
        transition: { duration: 0.4, ease: ROUVIA_EASE },
      }}
      className="absolute inset-0 z-50 flex flex-col justify-between overflow-hidden select-none"
      style={{ background: splashBg }}
      aria-label="Rouvia Signature Splash Screen"
    >
      {/* Subtle Ambient Green Glow Behind Center Composition (Never behind top flag) */}
      <motion.div
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1.05 }}
        transition={{ duration: prefersReduced ? 0.25 : 1.9, ease: ROUVIA_EASE }}
        className="absolute top-[54%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full blur-3xl pointer-events-none"
        style={{
          backgroundColor: isDark ? 'rgba(95, 149, 96, 0.16)' : 'rgba(95, 149, 96, 0.14)',
        }}
      />

      {/* INTEGRATED ROAD-INSPIRED LIGHT TRAIL (Full-Bleed Behind Logo, Zero Hard Cuts) */}
      <svg
        viewBox="0 0 390 690"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full z-0 pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          {/* Smooth zero-opacity fade at both start and end so the trail blends naturally */}
          <linearGradient id="rouviaTrailCore" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#5F9560" stopOpacity="0" />
            <stop offset="22%" stopColor="#5F9560" stopOpacity={isDark ? '0.45' : '0.35'} />
            <stop offset="50%" stopColor={isDark ? '#86EFAC' : '#4E824F'} stopOpacity={isDark ? '0.72' : '0.55'} />
            <stop offset="78%" stopColor="#5F9560" stopOpacity={isDark ? '0.38' : '0.28'} />
            <stop offset="100%" stopColor="#5F9560" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="rouviaTrailHalo" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#5F9560" stopOpacity="0" />
            <stop offset="30%" stopColor="#5F9560" stopOpacity={isDark ? '0.16' : '0.11'} />
            <stop offset="55%" stopColor="#86EFAC" stopOpacity={isDark ? '0.22' : '0.15'} />
            <stop offset="85%" stopColor="#5F9560" stopOpacity={isDark ? '0.1' : '0.06'} />
            <stop offset="100%" stopColor="#5F9560" stopOpacity="0" />
          </linearGradient>

          <filter id="rouviaTrailBlur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
        </defs>

        {/* Subtle companion road-horizon guide line */}
        <motion.path
          d="M -25 695 C 45 570, 82 456, 126 384 C 176 314, 256 328, 322 250 C 370 192, 405 135, 440 62"
          fill="none"
          stroke={isDark ? 'rgba(148, 163, 184, 0.12)' : 'rgba(11, 31, 58, 0.08)'}
          strokeWidth="1"
          strokeDasharray="6 8"
          initial={prefersReduced ? { opacity: 0.5 } : { pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: prefersReduced ? 0.3 : 1.7, delay: 0.35, ease: ROUVIA_EASE }}
        />

        {/* Soft ambient trail halo */}
        <motion.path
          d={roadTrailPath}
          fill="none"
          stroke="url(#rouviaTrailHalo)"
          strokeWidth="12"
          strokeLinecap="round"
          filter="url(#rouviaTrailBlur)"
          initial={prefersReduced ? { opacity: 0.6 } : { pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: prefersReduced ? 0.3 : 1.65, delay: 0.5, ease: ROUVIA_EASE }}
        />

        {/* Primary continuous luminous road trace */}
        <motion.path
          d={roadTrailPath}
          fill="none"
          stroke="url(#rouviaTrailCore)"
          strokeWidth="2"
          strokeLinecap="round"
          initial={prefersReduced ? { opacity: 0.7 } : { pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: prefersReduced ? 0.3 : 1.6, delay: 0.55, ease: ROUVIA_EASE }}
        />

        {/* Traveling journey light pulse gliding seamlessly from bottom-left beyond the logo */}
        {!prefersReduced && (
          <motion.path
            d={roadTrailPath}
            fill="none"
            stroke={isDark ? '#BBF7D0' : '#5F9560'}
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeDasharray="68 900"
            initial={{ strokeDashoffset: 120, opacity: 0 }}
            animate={{
              strokeDashoffset: [120, -760],
              opacity: [0, 0.9, 0.85, 0],
            }}
            transition={{
              duration: 1.75,
              delay: 0.75,
              times: [0, 0.18, 0.78, 1],
              ease: ROUVIA_EASE,
            }}
          />
        )}
      </svg>

      {/* 1. VERY TOP EDGE: Standalone Egyptian Flag Layer
          - Light Mode: Completely stationary, fully visible from frame 0 (no entrance, drop, unfold, or scale)
          - Dark Mode: Existing unfolding & gentle wave animation preserved */}
      <div className="relative z-10 w-full flex justify-start items-start pointer-events-none">
        {!isDark ? (
          <img
            src={flagSrc}
            alt="Egyptian Flag"
            width={391}
            height={254}
            className="w-40 sm:w-44 h-auto object-contain block"
            draggable={false}
          />
        ) : prefersReduced ? (
          <motion.img
            src={flagSrc}
            alt="Egyptian Flag"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.35 }}
            className="w-40 sm:w-44 h-auto object-contain block"
            draggable={false}
          />
        ) : (
          <motion.div
            style={{ transformOrigin: '0% 0%', perspective: '700px' }}
            initial={{
              opacity: 0,
              scaleX: 0.38,
              scaleY: 0.86,
              y: -12,
              skewY: 3.2,
            }}
            animate={{
              opacity: [0, 1, 1],
              scaleX: [0.38, 1.02, 1],
              scaleY: [0.86, 1.01, 1],
              y: [-12, 1, 0],
              skewY: [3.2, -1.4, 1.0, -0.5, 0],
            }}
            transition={{
              duration: 1.4,
              times: [0, 0.55, 1],
              ease: ROUVIA_EASE,
            }}
          >
            <motion.img
              src={flagSrc}
              alt="Egyptian Flag"
              animate={{
                skewY: [0, 0.85, -0.65, 0.35, 0],
                scaleX: [1, 1.014, 0.992, 1.006, 1],
              }}
              transition={{
                duration: 2.3,
                delay: 1.3,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="w-40 sm:w-44 h-auto object-contain block"
              draggable={false}
            />
          </motion.div>
        )}
      </div>

      {/* 2. CENTER COMPOSITION: Transparent Official Rouvia Logo (Unobscured) + Tagline */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-7 pb-12 text-center space-y-5">
        <motion.div
          initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.92, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: prefersReduced ? 0.35 : 0.8, delay: prefersReduced ? 0.1 : 0.65, ease: ROUVIA_EASE }}
          className="relative w-full max-w-[270px]"
        >
          <img
            src={logoSrc}
            alt="Rouvia Official Logo"
            className="w-full h-auto object-contain block mx-auto select-none"
            draggable={false}
          />
        </motion.div>

        {/* Precision green divider + Tagline underneath */}
        <div className="space-y-2.5 flex flex-col items-center max-w-[290px]">
          <motion.div
            initial={prefersReduced ? false : { scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{ duration: 0.55, delay: prefersReduced ? 0.15 : 1.05, ease: ROUVIA_EASE }}
            className="h-0.5 w-20 rounded-full"
            style={{ background: 'linear-gradient(90deg, transparent, var(--safe-green), transparent)' }}
          />

          <motion.p
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: prefersReduced ? 0.3 : 0.65, delay: prefersReduced ? 0.2 : 1.25, ease: ROUVIA_EASE }}
            className="text-xs sm:text-[13px] font-bold leading-relaxed tracking-wide"
            style={{ color: isDark ? '#E2E8F0' : '#0B1F3A' }}
          >
            AI-Powered Smart Road Safety &amp; Infrastructure Monitoring
          </motion.p>

          {lang === 'ar' && (
            <motion.p
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: prefersReduced ? 0.25 : 1.4, ease: ROUVIA_EASE }}
              className="text-[11px] font-semibold"
              style={{ color: 'var(--safe-green-text)' }}
            >
              مراقبة سلامة الطرق والبنية التحتية بالذكاء الاصطناعي
            </motion.p>
          )}
        </div>
      </div>

      {/* Bottom Subtle Safe-Green Indicator */}
      <div className="relative z-10 pb-6 px-12">
        <div
          className="h-0.5 w-full max-w-[140px] mx-auto rounded-full overflow-hidden"
          style={{ backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(11,31,58,0.08)' }}
        >
          <motion.div
            initial={{ width: '0%' }}
            animate={{ width: '100%' }}
            transition={{ duration: prefersReduced ? 0.9 : 2.55, ease: ROUVIA_EASE }}
            className="h-full rounded-full"
            style={{ background: 'var(--safe-green-grad)' }}
          />
        </div>
      </div>
    </motion.div>
  );
}
