import { View, Text } from 'react-native';
import { COLORS } from '../theme';

interface LogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  variant?: 'full' | 'icon' | 'wordmark';
  light?: boolean;
}

const SIZES = { xs: 24, sm: 32, md: 44, lg: 64 };

export function Logo({ size = 'md', variant = 'full', light = false }: LogoProps) {
  const px = SIZES[size];
  const leaf = light ? 'rgba(255,255,255,0.9)' : COLORS.primary;
  const stem = light ? 'rgba(255,255,255,0.7)' : COLORS.primary;
  const textColor = light ? '#FFFFFF' : COLORS.primary;
  const goldColor = light ? '#FFD166' : COLORS.gold;

  const icon = (
    <View style={{ width: px, height: px, position: 'relative' }}>
      <View style={{ position: 'absolute', left: px * 0.29, top: 0, width: px * 0.42, height: px * 0.42, borderRadius: 999, backgroundColor: leaf }} />
      <View style={{ position: 'absolute', left: px * 0.03, top: px * 0.33, width: px * 0.42, height: px * 0.42, borderRadius: 999, backgroundColor: leaf }} />
      <View style={{ position: 'absolute', right: px * 0.03, top: px * 0.33, width: px * 0.42, height: px * 0.42, borderRadius: 999, backgroundColor: leaf }} />
      <View style={{ position: 'absolute', left: px * 0.36, top: px * 0.36, width: px * 0.28, height: px * 0.28, borderRadius: 999, backgroundColor: light ? COLORS.primary : '#FFFFFF' }} />
      <View style={{ position: 'absolute', left: px * 0.42, top: px * 0.42, width: px * 0.16, height: px * 0.16, borderRadius: 999, backgroundColor: goldColor }} />
      <View style={{ position: 'absolute', left: px * 0.46, bottom: 0, width: px * 0.08, height: px * 0.2, borderRadius: 999, backgroundColor: stem }} />
    </View>
  );

  if (variant === 'icon') return icon;

  if (variant === 'wordmark') {
    return (
      <View style={{ flexDirection: 'column' }}>
        <Text style={{ fontSize: px * 0.45, fontWeight: '800', color: textColor, lineHeight: px * 0.45 }}>Destiny</Text>
        <Text style={{ fontSize: px * 0.3, fontWeight: '700', color: goldColor, letterSpacing: 0.8 }}>IRELAND</Text>
      </View>
    );
  }

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: px * 0.2 }}>
      {icon}
      <View style={{ flexDirection: 'column' }}>
        <Text style={{ fontSize: px * 0.42, fontWeight: '800', color: textColor, lineHeight: px * 0.45 }}>Destiny</Text>
        <Text style={{ fontSize: px * 0.28, fontWeight: '700', color: goldColor, letterSpacing: 0.8 }}>IRELAND</Text>
      </View>
    </View>
  );
}
