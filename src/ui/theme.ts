import { useColorScheme } from 'react-native';

/** Web paneldeki Tailwind token'ları (src/tailwind.css) ile aynı renkler. */
const palette = {
  primary: '#4f46e5',
  primarySoft: '#eef2ff',
  primaryDark: '#818cf8',
  success: '#16a34a',
  warning: '#d97706',
  danger: '#dc2626',
  info: '#0284c7',
  neutral: '#64748b',
};

const light = {
  ...palette,
  background: '#f8fafc',
  surface: '#ffffff',
  border: '#e2e8f0',
  text: '#0f172a',
  textMuted: '#64748b',
  onPrimary: '#ffffff',
};

const dark: typeof light = {
  ...palette,
  primary: palette.primaryDark,
  primarySoft: '#1e1b4b',
  background: '#020617',
  surface: '#0f172a',
  border: '#1e293b',
  text: '#f1f5f9',
  textMuted: '#94a3b8',
  onPrimary: '#0f172a',
};

export type Theme = typeof light;

export function useTheme(): Theme {
  return useColorScheme() === 'dark' ? dark : light;
}

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radius = { sm: 8, md: 12, lg: 16, pill: 999 } as const;
export const font = { caption: 12, body: 15, title: 17, heading: 22, display: 28 } as const;
