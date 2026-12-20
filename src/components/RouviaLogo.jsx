import { useTheme } from '../context/ThemeContext';

export const TRANSPARENT_LOGO_LIGHT = './assets/rouvia-logo-light-transparent.png';
export const TRANSPARENT_LOGO_DARK = './assets/rouvia-logo-dark-transparent.png';
export const EGYPT_FLAG_LIGHT = './assets/egypt-flag-transparent.png';
export const EGYPT_FLAG_DARK = './assets/egypt-flag-dark-transparent.png';

/**
 * Official Transparent Rouvia Logo Component
 * Renders the genuine alpha-transparent PNG artwork directly on any background
 * with zero background rectangle, card, or border.
 */
export default function RouviaLogo({ className = 'h-9 w-auto', forceTheme }) {
  const { isDark } = useTheme();
  const useDarkAsset = forceTheme ? forceTheme === 'dark' : isDark;
  const src = useDarkAsset ? TRANSPARENT_LOGO_DARK : TRANSPARENT_LOGO_LIGHT;

  return (
    <img
      src={src}
      alt="Rouvia"
      className={`object-contain block select-none shrink-0 bg-transparent ${className}`}
      draggable={false}
    />
  );
}
