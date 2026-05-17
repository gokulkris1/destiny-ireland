/**
 * TaraIcon - Goddess Tara of the Hill of Tara, Ireland
 * A Celtic-inspired mystical icon representing wisdom and guidance
 */

interface TaraIconProps {
  size?: number;
  className?: string;
}

export function TaraIcon({ size = 24, className = '' }: TaraIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {/* Halo/divine light */}
      <circle cx="12" cy="10" r="8" strokeOpacity="0.4" />
      
      {/* Head */}
      <circle cx="12" cy="10" r="5" />
      
      {/* Crown/star */}
      <path d="M12 4 L14 7 L17 7 L15 9 L16 12 L12 10 L8 12 L9 9 L7 7 L10 7 Z" />
      
      {/* Body/robe */}
      <path d="M9 14 Q12 13 15 14" />
      <path d="M8 16 L16 16" />
      <path d="M8 16 Q8 19 12 20 Q16 19 16 16" />
      
      {/* Arms/guidance */}
      <line x1="9" y1="14" x2="6" y2="17" />
      <line x1="15" y1="14" x2="18" y2="17" />
      
      {/* Celtic spiral accent */}
      <path d="M12 20 Q11 21 12 22" strokeOpacity="0.6" />
    </svg>
  );
}
