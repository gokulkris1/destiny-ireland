export const COLORS = {
  primary: '#009E60',
  primary2: '#007A4A',
  primary3: '#33B57A',
  primaryLight: '#E8F5EE',
  primaryLight2: '#C5E8D8',
  gold: '#E8960A',
  goldDark: '#B57208',
  goldLight: '#FDF3DC',
  dark: '#1C2B1C',
  textSecondary: '#4A6741',
  textLight: '#8AAE8A',
  border: '#D5E8D8',
  bg: '#F5FAF7',
  surface: '#FFFFFF',
  error: '#C62828',
  errorLight: '#FFEBEE',
  success: '#009E60',
  warning: '#E8960A',
  info: '#1565C0',
  infoLight: '#E3F2FD',
} as const;

export const EUR_TO_INR = 90;

export function formatFeeINR(eur: number): string {
  const inr = Math.round(eur * EUR_TO_INR);
  return `₹${inr.toLocaleString('en-IN')}`;
}

export function formatFeeEUR(eur: number): string {
  return `€${eur.toLocaleString('en-IE')}`;
}

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const BORDER_RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  pill: 50,
} as const;

export const FONT_SIZE = {
  xs: 11,
  sm: 12,
  base: 14,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 24,
  xxxl: 28,
} as const;

export const MATCH_STATUS_CONFIG = {
  likely: { label: 'Likely Admit', color: '#2E7D32', bgColor: '#E8F5E9' },
  borderline: { label: 'Borderline', color: '#F57F17', bgColor: '#FFF8E1' },
  unlikely: { label: 'Unlikely', color: '#C62828', bgColor: '#FFEBEE' },
} as const;

export const INTAKE_COLORS = {
  January: '#1565C0',
  April: '#6A1B9A',
  September: '#1B5E20',
} as const;

export const NativeTheme = {
  colors: COLORS,
  spacing: SPACING,
  borderRadius: BORDER_RADIUS,
  fontSize: FONT_SIZE,
};
