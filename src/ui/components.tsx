import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, type TextInputProps, View, type ViewStyle } from 'react-native';

import type { Tone } from '@/i18n/labels';

import { font, radius, space, useTheme } from './theme';

export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  const t = useTheme();
  return <View style={[styles.card, { backgroundColor: t.surface, borderColor: t.border }, style]}>{children}</View>;
}

export function Title({ children }: { children: ReactNode }) {
  const t = useTheme();
  return <Text accessibilityRole="header" style={[styles.title, { color: t.text }]}>{children}</Text>;
}

export function Muted({ children, style }: { children: ReactNode; style?: object }) {
  const t = useTheme();
  return <Text style={[styles.muted, { color: t.textMuted }, style]}>{children}</Text>;
}

export function Body({ children, style }: { children: ReactNode; style?: object }) {
  const t = useTheme();
  return <Text style={[styles.body, { color: t.text }, style]}>{children}</Text>;
}

export function Badge({ label, tone }: { label: string; tone: Tone }) {
  const t = useTheme();
  const color = tone === 'neutral' ? t.neutral : t[tone];
  return (
    <View style={[styles.badge, { borderColor: color }]}>
      <Text style={[styles.badgeText, { color }]}>{label}</Text>
    </View>
  );
}

export function Button({ label, onPress, loading, disabled, variant = 'primary' }: {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'ghost' | 'danger';
}) {
  const t = useTheme();
  const inactive = disabled || loading;
  const background = variant === 'primary' ? t.primary : 'transparent';
  const color = variant === 'primary' ? t.onPrimary : variant === 'danger' ? t.danger : t.primary;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [styles.button, { backgroundColor: background, opacity: inactive ? 0.6 : pressed ? 0.85 : 1 }]}>
      {loading ? <ActivityIndicator color={color} /> : <Text style={[styles.buttonText, { color }]}>{label}</Text>}
    </Pressable>
  );
}

export function Field({ label, ...input }: TextInputProps & { label: string }) {
  const t = useTheme();
  return (
    <View style={{ gap: space.xs }}>
      <Text style={[styles.label, { color: t.text }]}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={t.textMuted}
        style={[styles.input, { color: t.text, borderColor: t.border, backgroundColor: t.surface }]}
        {...input}
      />
    </View>
  );
}

export function SearchBar({ value, onChange, placeholder }: { value: string; onChange: (value: string) => void; placeholder: string }) {
  const t = useTheme();
  return (
    <TextInput
      accessibilityLabel={placeholder}
      value={value}
      onChangeText={onChange}
      placeholder={placeholder}
      placeholderTextColor={t.textMuted}
      autoCorrect={false}
      autoCapitalize="none"
      clearButtonMode="while-editing"
      style={[styles.input, { color: t.text, borderColor: t.border, backgroundColor: t.surface, marginHorizontal: space.lg, marginVertical: space.sm }]}
    />
  );
}

/** Yükleniyor / hata / boş durumları için ortak görünüm. */
export function StateView({ loading, error, empty, onRetry }: { loading?: boolean; error?: string | null; empty?: string; onRetry?: () => void }) {
  const t = useTheme();
  if (loading) return <View style={styles.state}><ActivityIndicator color={t.primary} /></View>;
  if (error) {
    return (
      <View style={styles.state}>
        <Body style={{ textAlign: 'center' }}>{error}</Body>
        {onRetry ? <Button label="Tekrar dene" variant="ghost" onPress={onRetry} /> : null}
      </View>
    );
  }
  if (empty) return <View style={styles.state}><Muted style={{ textAlign: 'center' }}>{empty}</Muted></View>;
  return null;
}

export function Row({ title, subtitle, meta, right }: { title: string; subtitle?: string; meta?: string; right?: ReactNode }) {
  const t = useTheme();
  return (
    <View style={[styles.row, { backgroundColor: t.surface, borderColor: t.border }]}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={[styles.rowTitle, { color: t.text }]} numberOfLines={1}>{title}</Text>
        {subtitle ? <Text style={[styles.muted, { color: t.textMuted }]} numberOfLines={1}>{subtitle}</Text> : null}
        {meta ? <Text style={[styles.caption, { color: t.textMuted }]} numberOfLines={1}>{meta}</Text> : null}
      </View>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.lg, padding: space.lg, gap: space.sm },
  title: { fontSize: font.title, fontWeight: '600' },
  body: { fontSize: font.body },
  muted: { fontSize: 14 },
  caption: { fontSize: font.caption },
  label: { fontSize: 14, fontWeight: '500' },
  badge: { borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: space.sm, paddingVertical: 2, alignSelf: 'flex-start' },
  badgeText: { fontSize: font.caption, fontWeight: '600' },
  button: { minHeight: 48, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.lg },
  buttonText: { fontSize: font.body, fontWeight: '600' },
  input: { minHeight: 48, borderWidth: 1, borderRadius: radius.md, paddingHorizontal: space.md, fontSize: font.body },
  state: { padding: space.xxl, alignItems: 'center', gap: space.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.lg, marginHorizontal: space.lg, marginBottom: space.sm, borderRadius: radius.md, borderWidth: StyleSheet.hairlineWidth },
  rowTitle: { fontSize: font.body, fontWeight: '600' },
});
