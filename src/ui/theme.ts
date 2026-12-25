import { useColorScheme } from 'react-native';

/**
 * Odivon tasarım dili (web panel ile aynı): slate yüzeyler, indigo→mor vurgu,
 * yumuşak semantik rozetler. Koyu temada saf siyah yerine lacivert (#0b1120).
 */
export type Tone = 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'purple' | 'neutral';

interface ToneColors { bg: string; fg: string; border: string; solid: string }

const lightTones: Record<Tone, ToneColors> = {
  primary: { bg: '#eef2ff', fg: '#4338ca', border: '#c7d2fe', solid: '#6366f1' },
  success: { bg: '#ecfdf5', fg: '#047857', border: '#a7f3d0', solid: '#10b981' },
  warning: { bg: '#fffbeb', fg: '#b45309', border: '#fde68a', solid: '#f59e0b' },
  danger: { bg: '#fff1f2', fg: '#be123c', border: '#fecdd3', solid: '#f43f5e' },
  info: { bg: '#f0f9ff', fg: '#0369a1', border: '#bae6fd', solid: '#0ea5e9' },
  purple: { bg: '#faf5ff', fg: '#7e22ce', border: '#e9d5ff', solid: '#a855f7' },
  neutral: { bg: '#f1f5f9', fg: '#475569', border: '#e2e8f0', solid: '#64748b' },
};

const darkTones: Record<Tone, ToneColors> = {
  primary: { bg: 'rgba(30,27,75,0.7)', fg: '#a5b4fc', border: 'rgba(99,102,241,0.35)', solid: '#818cf8' },
  success: { bg: 'rgba(2,44,34,0.7)', fg: '#6ee7b7', border: 'rgba(16,185,129,0.3)', solid: '#34d399' },
  warning: { bg: 'rgba(69,26,3,0.7)', fg: '#fcd34d', border: 'rgba(245,158,11,0.3)', solid: '#fbbf24' },
  danger: { bg: 'rgba(76,5,25,0.7)', fg: '#fda4af', border: 'rgba(244,63,94,0.3)', solid: '#fb7185' },
  info: { bg: 'rgba(8,47,73,0.7)', fg: '#7dd3fc', border: 'rgba(14,165,233,0.3)', solid: '#38bdf8' },
  purple: { bg: 'rgba(59,7,100,0.7)', fg: '#d8b4fe', border: 'rgba(168,85,247,0.3)', solid: '#c084fc' },
  neutral: { bg: 'rgba(30,41,59,0.8)', fg: '#cbd5e1', border: '#334155', solid: '#94a3b8' },
};

const light = {
  dark: false,
  background: '#f8fafc',
  surface: '#ffffff',
  surfaceMuted: '#f8fafc',
  border: 'rgba(226,232,240,0.9)',
  borderStrong: '#e2e8f0',
  text: '#0f172a',
  textMuted: '#64748b',
  textSubtle: '#94a3b8',
  primary: '#4f46e5',
  gradient: ['#6366f1', '#9333ea'] as const,
  onPrimary: '#ffffff',
  shadow: '#0f172a',
  tones: lightTones,
};

const dark: typeof light = {
  dark: true,
  background: '#0b1120',
  surface: '#111a2e',
  surfaceMuted: '#1e293b',
  border: '#1e293b',
  borderStrong: '#334155',
  text: '#f8fafc',
  textMuted: '#94a3b8',
  textSubtle: '#64748b',
  primary: '#818cf8',
  gradient: ['#6366f1', '#9333ea'] as const,
  onPrimary: '#ffffff',
  shadow: '#000000',
  tones: darkTones,
};

export type Theme = typeof light;

export function useTheme(): Theme {
  return useColorScheme() === 'dark' ? dark : light;
}

/** Plus Jakarta Sans ağırlıkları (src/app/_layout.tsx içinde yüklenir). */
export const fonts = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  black: 'PlusJakartaSans_800ExtraBold',
} as const;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28 } as const;
export const radius = { sm: 8, md: 12, lg: 16, xl: 24, pill: 999 } as const;

export function cardShadow(t: Theme) {
  return t.dark
    ? {}
    : { shadowColor: t.shadow, shadowOpacity: 0.05, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 1 };
}
