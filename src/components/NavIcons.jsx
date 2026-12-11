import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useAppData } from '../context/AppDataContext';

const ICON_STROKE = 1.75;

/**
 * Slim, modern back-navigation control using directional ChevronLeft (mirrored in RTL).
 * Never uses an X icon for backward navigation.
 */
export function BackButton({
  onClick,
  label,
  variant = 'surface', // 'surface' | 'hud' | 'ghost'
  className = '',
  ariaLabel,
}) {
  const { lang, t } = useAppData();
  const isRtl = lang === 'ar';
  const Icon = isRtl ? ChevronRight : ChevronLeft;

  const variantStyle =
    variant === 'hud'
      ? {
          backgroundColor: 'rgba(255, 255, 255, 0.1)',
          borderColor: 'rgba(255, 255, 255, 0.16)',
          color: '#FFFFFF',
        }
      : variant === 'ghost'
      ? {
          backgroundColor: 'transparent',
          borderColor: 'transparent',
          color: 'var(--text-primary)',
        }
      : {
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--border)',
          color: 'var(--text-primary)',
          boxShadow: 'var(--shadow-sm)',
        };

  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel || label || t('Go back', 'رجوع')}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.93, x: isRtl ? 2 : -2 }}
      transition={{ duration: 0.15 }}
      className={`inline-flex items-center justify-center gap-1 rounded-xl border font-semibold transition-colors ${
        label ? 'px-2.5 py-1.5 text-xs' : 'w-8 h-8'
      } ${className}`}
      style={variantStyle}
    >
      <Icon className="w-4 h-4 shrink-0" strokeWidth={ICON_STROKE} />
      {label && <span>{label}</span>}
    </motion.button>
  );
}

/**
 * Directional forward indicator (ChevronRight in LTR, ChevronLeft in RTL).
 */
export function ForwardChevron({ className = 'w-4 h-4' }) {
  const { lang } = useAppData();
  const Icon = lang === 'ar' ? ChevronLeft : ChevronRight;
  return <Icon className={`${className} shrink-0`} strokeWidth={ICON_STROKE} />;
}

/**
 * Genuine close / dismiss button for modals, sheets, and dismissible alerts.
 */
export function CloseButton({ onClick, ariaLabel = 'Close', className = '', size = 'md' }) {
  const dim = size === 'sm' ? 'w-6 h-6' : 'w-8 h-8';
  const iconSize = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';

  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.9 }}
      transition={{ duration: 0.14 }}
      className={`inline-flex items-center justify-center rounded-xl border transition-colors ${dim} ${className}`}
      style={{
        backgroundColor: 'var(--surface-muted)',
        borderColor: 'var(--border)',
        color: 'var(--text-secondary)',
      }}
    >
      <X className={iconSize} strokeWidth={ICON_STROKE} />
    </motion.button>
  );
}
