import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export const ROUVIA_EASE = [0.22, 1, 0.36, 1];

export const pageVariants = {
  initial: { opacity: 0, y: 10 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.24, ease: ROUVIA_EASE },
  },
  exit: {
    opacity: 0,
    y: -6,
    transition: { duration: 0.16, ease: ROUVIA_EASE },
  },
};

export const staggerContainerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.045,
      delayChildren: 0.02,
    },
  },
};

export const staggerItemVariants = {
  hidden: { opacity: 0, y: 10 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.28, ease: ROUVIA_EASE },
  },
};

export function PageContainer({ children, className = '' }) {
  const prefersReduced = useReducedMotion();
  return (
    <motion.div
      variants={pageVariants}
      initial={prefersReduced ? false : 'initial'}
      animate="animate"
      exit={prefersReduced ? undefined : 'exit'}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerGrid({ children, className = '' }) {
  const prefersReduced = useReducedMotion();
  return (
    <motion.div
      variants={staggerContainerVariants}
      initial={prefersReduced ? false : 'hidden'}
      animate="show"
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className = '' }) {
  return (
    <motion.div variants={staggerItemVariants} className={className}>
      {children}
    </motion.div>
  );
}

export function DepthCard({ children, className = '', style = {}, onClick, interactive = false }) {
  if (onClick) {
    return (
      <motion.button
        type="button"
        onClick={onClick}
        whileHover={{ y: -1.5 }}
        whileTap={{ scale: 0.98 }}
        transition={{ duration: 0.18, ease: ROUVIA_EASE }}
        className={`rouvia-card ${className}`}
        style={style}
      >
        {children}
      </motion.button>
    );
  }

  return (
    <motion.div
      whileHover={interactive ? { y: -1.5 } : undefined}
      transition={{ duration: 0.18, ease: ROUVIA_EASE }}
      className={`rouvia-card ${className}`}
      style={style}
    >
      {children}
    </motion.div>
  );
}

export function PressButton({
  children,
  onClick,
  type = 'button',
  disabled = false,
  className = '',
  style = {},
  ariaLabel,
  ariaPressed,
}) {
  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      aria-pressed={ariaPressed}
      whileHover={disabled ? undefined : { y: -1 }}
      whileTap={disabled ? undefined : { scale: 0.97 }}
      transition={{ duration: 0.15, ease: ROUVIA_EASE }}
      className={className}
      style={style}
    >
      {children}
    </motion.button>
  );
}

export function AnimatedCounter({ value }) {
  const prefersReduced = useReducedMotion();
  const numericTarget = Number(value) || 0;
  const [display, setDisplay] = useState(prefersReduced ? numericTarget : 0);

  useEffect(() => {
    if (prefersReduced) {
      setDisplay(numericTarget);
      return;
    }
    let rafId;
    const start = performance.now();
    const duration = 550;
    const from = 0;

    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(from + (numericTarget - from) * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [numericTarget, prefersReduced]);

  return <span>{display}</span>;
}

export function AnimatedProgressBar({ step = 1, total = 6, color = 'var(--info)' }) {
  const prefersReduced = useReducedMotion();
  const pct = Math.min(100, Math.max(8, Math.round((step / total) * 100)));

  return (
    <div
      className="h-2 w-full rounded-full overflow-hidden"
      style={{ backgroundColor: 'var(--surface-muted)' }}
      role="progressbar"
      aria-valuenow={step}
      aria-valuemin={0}
      aria-valuemax={total}
    >
      <motion.div
        className="h-full rounded-full"
        style={{ backgroundColor: color }}
        initial={prefersReduced ? { width: `${pct}%` } : { width: '0%' }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: prefersReduced ? 0 : 0.65, ease: ROUVIA_EASE }}
      />
    </div>
  );
}
