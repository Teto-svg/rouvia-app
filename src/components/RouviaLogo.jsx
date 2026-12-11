import { useTheme } from '../context/ThemeContext';

export default function RouviaLogo({ className = 'h-10 w-auto', forceLightText = false }) {
  const { isDark } = useTheme();
  const navyOrLight = forceLightText || isDark ? '#F1F5F9' : '#0B1F3A';
  const roadDash = forceLightText || isDark ? '#0B1F3A' : '#FFFFFF';

  return (
    <svg viewBox="0 0 185 52" className={className} aria-label="Rouvia Logo" role="img">
      {/* Green pyramids + tree motif */}
      <polygon points="10,16 19,6 28,16" fill="#5F9560" opacity="0.9" />
      <polygon points="20,16 26,9 32,16" fill="#467A47" />
      <line x1="19" y1="6" x2="19" y2="1" stroke="#5F9560" strokeWidth="1.5" />
      <circle cx="19" cy="3" r="3" fill="#6E9E68" opacity="0.85" />

      {/* Road curved leg of R */}
      <path d="M5,46 C10,30 22,22 36,22 L36,27 C25,27 17,33 14,46 Z" fill={navyOrLight} />
      <path
        d="M9.5,45 C14,32 23,25 34,24.5"
        stroke={roadDash}
        strokeWidth="1.4"
        strokeDasharray="3,2.5"
        fill="none"
      />

      {/* R stem + loop */}
      <path
        d="M26,16 H42 C50,16 54,20 54,26 C54,31 50,34 45,35 L55,46 H45 L36,36 H32 V46 H26 Z M32,22 V30 H41 C45,30 47,28.5 47,26 C47,23.5 45,22 41,22 Z"
        fill={navyOrLight}
      />

      {/* ouvia wordmark */}
      <text
        x="57"
        y="45"
        fontFamily="system-ui,-apple-system,sans-serif"
        fontWeight="800"
        fontSize="31"
        fill={navyOrLight}
        letterSpacing="-0.5"
      >
        ouvia
      </text>

      {/* Green pin dot over i */}
      <path
        d="M128,11 C124,11 121,14 121,18 C121,23 128,28 128,28 C128,28 135,23 135,18 C135,14 132,11 128,11 Z"
        fill="#5F9560"
      />
      <circle cx="128" cy="18" r="2.6" fill="#FFFFFF" />
    </svg>
  );
}
