interface LogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  variant?: 'full' | 'icon' | 'wordmark';
  light?: boolean;
}

const SIZES = { xs: 24, sm: 32, md: 44, lg: 64 };

export function Logo({ size = 'md', variant = 'full', light = false }: LogoProps) {
  const px = SIZES[size];
  const textColor = light ? '#FFFFFF' : '#009E60';
  const goldColor = light ? '#FFD166' : '#E8960A';

  const icon = (
    <svg
      width={px}
      height={px}
      viewBox="0 0 44 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <circle cx="22" cy="13" r="9" fill={light ? 'rgba(255,255,255,0.9)' : '#009E60'} />
      <circle cx="14" cy="27" r="9" fill={light ? 'rgba(255,255,255,0.9)' : '#009E60'} />
      <circle cx="30" cy="27" r="9" fill={light ? 'rgba(255,255,255,0.9)' : '#009E60'} />
      <circle cx="22" cy="22" r="6" fill={light ? '#009E60' : '#FFFFFF'} />
      <circle cx="22" cy="22" r="3.5" fill={goldColor} />
      <rect x="20.5" y="35" width="3" height="7" rx="1.5" fill={light ? 'rgba(255,255,255,0.7)' : '#009E60'} />
    </svg>
  );

  if (variant === 'icon') return icon;

  if (variant === 'wordmark') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1 }}>
        <span style={{ fontFamily: 'Raleway, sans-serif', fontWeight: 800, fontSize: px * 0.5, color: textColor, letterSpacing: '-0.02em' }}>Destiny</span>
        <span style={{ fontFamily: 'Raleway, sans-serif', fontWeight: 600, fontSize: px * 0.35, color: goldColor, letterSpacing: '0.05em', marginTop: 1 }}>IRELAND</span>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: px * 0.2 }}>
      {icon}
      <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1 }}>
        <span style={{ fontFamily: 'Raleway, sans-serif', fontWeight: 800, fontSize: Math.max(14, px * 0.45), color: textColor, letterSpacing: '-0.02em' }}>Destiny</span>
        <span style={{ fontFamily: 'Raleway, sans-serif', fontWeight: 600, fontSize: Math.max(10, px * 0.32), color: goldColor, letterSpacing: '0.04em', marginTop: 1 }}>IRELAND</span>
      </div>
    </div>
  );
}
