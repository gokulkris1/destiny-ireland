export const COLORS = {
  primary: '#1B5E20',
  primary2: '#2E7D32',
  primary3: '#43A047',
  primaryLight: '#E8F5E9',
  primaryLight2: '#C8E6C9',
  gold: '#F9A825',
  goldDark: '#F57F17',
  goldLight: '#FFF8E1',
  dark: '#1A1A2E',
  textSecondary: '#546E7A',
  textLight: '#90A4AE',
  border: '#E0E0E0',
  bg: '#F0F4F8',
  surface: '#FFFFFF',
  error: '#C62828',
  errorLight: '#FFEBEE',
  success: '#2E7D32',
  warning: '#F9A825',
  info: '#1565C0',
  infoLight: '#E3F2FD',
} as const;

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
