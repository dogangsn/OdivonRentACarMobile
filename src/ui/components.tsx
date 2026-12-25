import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { type ComponentProps, type ReactNode, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, type TextProps, TextInput, type TextInputProps, View, type ViewStyle } from 'react-native';

import { cardShadow, fonts, radius, space, type Tone, useTheme } from './theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];

/* ---------- Tipografi ---------- */

type Variant = 'eyebrow' | 'h1' | 'h2' | 'title' | 'body' | 'bodyStrong' | 'muted' | 'caption' | 'kpi';

const upper = (node: ReactNode) => (typeof node === 'string' ? node.toLocaleUpperCase('tr-TR') : node);

export function Txt({ variant = 'body', tone, style, children, ...rest }: TextProps & { variant?: Variant; tone?: Tone | 'muted' | 'subtle' }) {
  const t = useTheme();
  const color = tone === 'muted' ? t.textMuted : tone === 'subtle' ? t.textSubtle : tone ? t.tones[tone].fg : variant === 'muted' || variant === 'caption' ? t.textMuted : variant === 'eyebrow' ? t.primary : t.text;
  return <Text {...rest} style={[type[variant], { color }, style]}>{variant === 'eyebrow' ? upper(children) : children}</Text>;
}

const type = StyleSheet.create({
  eyebrow: { fontFamily: fonts.bold, fontSize: 11, letterSpacing: 1.1 },
  h1: { fontFamily: fonts.black, fontSize: 26, letterSpacing: -0.6, lineHeight: 32 },
  h2: { fontFamily: fonts.black, fontSize: 18, letterSpacing: -0.3 },
  title: { fontFamily: fonts.bold, fontSize: 15, letterSpacing: -0.1 },
  body: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 20 },
  bodyStrong: { fontFamily: fonts.bold, fontSize: 14 },
  muted: { fontFamily: fonts.semibold, fontSize: 12.5 },
  caption: { fontFamily: fonts.semibold, fontSize: 11.5 },
  kpi: { fontFamily: fonts.black, fontSize: 30, letterSpacing: -1, lineHeight: 34 },
});

/* ---------- Yüzeyler ---------- */

export function Card({ children, style, padded = true }: { children: ReactNode; style?: ViewStyle | ViewStyle[]; padded?: boolean }) {
  const t = useTheme();
  return <View style={[{ backgroundColor: t.surface, borderColor: t.border, borderWidth: 1, borderRadius: radius.lg, padding: padded ? space.lg : 0 }, cardShadow(t), style]}>{children}</View>;
}

export function IconBadge({ icon, tone = 'primary', size = 40 }: { icon: IconName; tone?: Tone; size?: number }) {
  const t = useTheme();
  const c = t.tones[tone];
  return (
    <View style={{ width: size, height: size, borderRadius: radius.md, backgroundColor: c.bg, alignItems: 'center', justifyContent: 'center' }}>
      <Ionicons name={icon} size={Math.round(size * 0.5)} color={c.solid} />
    </View>
  );
}

export function Badge({ label, tone, dot = true }: { label: string; tone: Tone; dot?: boolean }) {
  const t = useTheme();
  const c = t.tones[tone];
  return (
    <View style={[styles.badge, { backgroundColor: c.bg, borderColor: c.border }]}>
      {dot ? <View style={[styles.dot, { backgroundColor: c.solid }]} /> : null}
      <Text style={[styles.badgeText, { color: c.fg }]}>{label.toLocaleUpperCase('tr-TR')}</Text>
    </View>
  );
}

/** Plaka, TR plaka görünümüne yakın küçük bir etiket. */
export function Plate({ value }: { value: string }) {
  const t = useTheme();
  return (
    <View style={[styles.plate, { borderColor: t.borderStrong, backgroundColor: t.surfaceMuted }]}>
      <View style={styles.plateTr}><Text style={styles.plateTrText}>TR</Text></View>
      <Text style={[styles.plateText, { color: t.text }]}>{value}</Text>
    </View>
  );
}

export function Avatar({ name, size = 40 }: { name: string; size?: number }) {
  const t = useTheme();
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toLocaleUpperCase('tr')).join('') || '?';
  return (
    <LinearGradient colors={t.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: '#fff', fontFamily: fonts.bold, fontSize: size * 0.38 }}>{initials}</Text>
    </LinearGradient>
  );
}

/* ---------- Eylemler ---------- */

export function Button({ label, onPress, loading, disabled, icon, variant = 'primary', size = 'md' }: {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  icon?: IconName;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md';
}) {
  const t = useTheme();
  const inactive = disabled || loading;
  const color = variant === 'primary' ? '#ffffff' : variant === 'danger' ? t.tones.danger.fg : variant === 'ghost' ? t.primary : t.text;
  const height = size === 'sm' ? 36 : 50;
  const content = loading ? <ActivityIndicator color={color} /> : (
    <View style={styles.buttonInner}>
      {icon ? <Ionicons name={icon} size={size === 'sm' ? 15 : 18} color={color} /> : null}
      <Text style={[styles.buttonText, { color, fontSize: size === 'sm' ? 12.5 : 14.5 }]}>{label}</Text>
    </View>
  );
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [{ opacity: inactive ? 0.55 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] }]}>
      {variant === 'primary' ? (
        <LinearGradient colors={t.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.button, { height }, styles.primaryShadow]}>
          {content}
        </LinearGradient>
      ) : (
        <View style={[styles.button, { height, borderWidth: variant === 'ghost' ? 0 : 1, borderColor: variant === 'danger' ? t.tones.danger.border : t.borderStrong, backgroundColor: variant === 'danger' ? t.tones.danger.bg : variant === 'ghost' ? 'transparent' : t.surface }]}>
          {content}
        </View>
      )}
    </Pressable>
  );
}

/* ---------- Form ---------- */

export function Field({ label, icon, trailing, ...input }: TextInputProps & { label: string; icon?: IconName; trailing?: ReactNode }) {
  const t = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      <Txt variant="caption" style={{ color: t.text, fontFamily: fonts.bold }}>{label}</Txt>
      <View style={[styles.inputWrap, { borderColor: focused ? t.tones.primary.solid : t.borderStrong, backgroundColor: t.dark ? t.surfaceMuted : t.surface }, focused && { shadowColor: '#6366f1', shadowOpacity: 0.25, shadowRadius: 6, shadowOffset: { width: 0, height: 0 } }]}>
        {icon ? <Ionicons name={icon} size={18} color={focused ? t.tones.primary.solid : t.textSubtle} /> : null}
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor={t.textSubtle}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[styles.input, { color: t.text }]}
          {...input}
        />
        {trailing}
      </View>
    </View>
  );
}

export function SearchBar({ value, onChange, placeholder }: { value: string; onChange: (value: string) => void; placeholder: string }) {
  const t = useTheme();
  return (
    <View style={[styles.inputWrap, { borderColor: t.borderStrong, backgroundColor: t.surface, height: 46 }, cardShadow(t)]}>
      <Ionicons name="search" size={18} color={t.textSubtle} />
      <TextInput
        accessibilityLabel={placeholder}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={t.textSubtle}
        autoCorrect={false}
        autoCapitalize="none"
        style={[styles.input, { color: t.text }]}
      />
      {value ? (
        <Pressable accessibilityLabel="Aramayı temizle" hitSlop={10} onPress={() => onChange('')}>
          <Ionicons name="close-circle" size={18} color={t.textSubtle} />
        </Pressable>
      ) : null}
    </View>
  );
}

/** Yatay kaydırılan filtre çipleri. */
export function Chips<K extends string>({ options, value, onChange }: { options: { key: K; label: string; count?: number }[]; value: K; onChange: (key: K) => void }) {
  const t = useTheme();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm }} style={{ marginHorizontal: -space.lg }} contentInset={{ left: 0 }}>
      <View style={{ width: space.lg - space.sm }} />
      {options.map((o) => {
        const active = o.key === value;
        return (
          <Pressable key={o.key} accessibilityRole="button" accessibilityState={{ selected: active }} onPress={() => onChange(o.key)}
            style={[styles.chip, { backgroundColor: active ? t.tones.primary.bg : t.surface, borderColor: active ? t.tones.primary.border : t.borderStrong }]}>
            <Text style={[styles.chipText, { color: active ? t.tones.primary.fg : t.textMuted }]}>{o.label}</Text>
            {o.count !== undefined ? (
              <View style={[styles.chipCount, { backgroundColor: active ? t.tones.primary.solid : t.surfaceMuted }]}>
                <Text style={[styles.chipCountText, { color: active ? '#fff' : t.textMuted }]}>{o.count}</Text>
              </View>
            ) : null}
          </Pressable>
        );
      })}
      <View style={{ width: space.lg - space.sm }} />
    </ScrollView>
  );
}

/* ---------- Sayfa parçaları ---------- */

export function PageHeader({ eyebrow, title, subtitle, right }: { eyebrow?: string; title: string; subtitle?: string; right?: ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: space.md }}>
      <View style={{ flex: 1, gap: 2 }}>
        {eyebrow ? <Txt variant="eyebrow">{eyebrow}</Txt> : null}
        <Txt variant="h1" accessibilityRole="header">{title}</Txt>
        {subtitle ? <Txt variant="muted" style={{ marginTop: 2 }}>{subtitle}</Txt> : null}
      </View>
      {right}
    </View>
  );
}

export function SectionHeader({ icon, tone = 'primary', title, subtitle, action }: { icon: IconName; tone?: Tone; title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
      <IconBadge icon={icon} tone={tone} size={36} />
      <View style={{ flex: 1 }}>
        <Txt variant="h2" accessibilityRole="header">{title}</Txt>
        {subtitle ? <Txt variant="caption">{subtitle}</Txt> : null}
      </View>
      {action}
    </View>
  );
}

export function KpiCard({ label, value, suffix, icon, tone, footnote, footTone }: {
  label: string; value: string; suffix?: string; icon: IconName; tone: Tone; footnote?: string; footTone?: Tone;
}) {
  return (
    <Card style={{ flexGrow: 1, flexBasis: '46%', gap: space.md, padding: space.lg }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: space.sm }}>
        <Txt variant="eyebrow" tone="muted" style={{ flex: 1, fontSize: 10 }} numberOfLines={2}>{label}</Txt>
        <IconBadge icon={icon} tone={tone} size={34} />
      </View>
      <View>
        <Text numberOfLines={1} adjustsFontSizeToFit>
          <Txt variant="kpi">{value}</Txt>
          {suffix ? <Txt variant="title" tone="subtle"> {suffix}</Txt> : null}
        </Text>
        {footnote ? <Txt variant="caption" tone={footTone ?? 'muted'} style={{ marginTop: 4 }} numberOfLines={1}>{footnote}</Txt> : null}
      </View>
    </Card>
  );
}

/** Liste satırı: solda zaman kutusu veya avatar, ortada başlık/alt bilgi, sağda rozet. */
export function ListCard({ leading, title, chip, subtitle, meta, trailing, onPress, accessibilityHint, flat }: {
  flat?: boolean; leading?: ReactNode; title: string; chip?: ReactNode; subtitle?: string; meta?: string; trailing?: ReactNode; onPress?: () => void; accessibilityHint?: string;
}) {
  const t = useTheme();
  const body = (
    <View style={[styles.listCard, flat ? { backgroundColor: t.surfaceMuted, borderColor: 'transparent', padding: 12 } : [{ backgroundColor: t.surface, borderColor: t.border }, cardShadow(t)]]}>
      {leading}
      <View style={{ flex: 1, gap: 3 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm, flexWrap: 'wrap' }}>
          <Txt variant="title" numberOfLines={1} style={{ flexShrink: 1 }}>{title}</Txt>
          {chip}
        </View>
        {subtitle ? <Txt variant="muted" numberOfLines={1}>{subtitle}</Txt> : null}
        {meta ? <Txt variant="caption" tone="subtle" numberOfLines={1}>{meta}</Txt> : null}
      </View>
      {trailing}
    </View>
  );
  if (!onPress) return body;
  return <Pressable accessibilityRole="button" accessibilityHint={accessibilityHint} onPress={onPress} style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}>{body}</Pressable>;
}

export function TimeBox({ time, tone = 'primary' }: { time: string; tone?: Tone }) {
  const t = useTheme();
  const c = t.tones[tone];
  return (
    <View style={[styles.timeBox, { backgroundColor: c.bg }]}>
      <Text style={[styles.timeText, { color: c.fg }]}>{time}</Text>
    </View>
  );
}

export function StateView({ loading, error, empty, icon = 'file-tray-outline', onRetry }: { loading?: boolean; error?: string | null; empty?: string; icon?: IconName; onRetry?: () => void }) {
  if (loading) return <Skeleton />;
  if (error) {
    return (
      <Card style={styles.state}>
        <IconBadge icon="cloud-offline-outline" tone="danger" size={48} />
        <Txt variant="body" style={{ textAlign: 'center' }}>{error}</Txt>
        {onRetry ? <Button label="Tekrar dene" icon="refresh" variant="secondary" size="sm" onPress={onRetry} /> : null}
      </Card>
    );
  }
  if (empty) {
    return (
      <View style={[styles.state, { paddingVertical: space.xl }]}>
        <IconBadge icon={icon} tone="neutral" size={44} />
        <Txt variant="muted" style={{ textAlign: 'center' }}>{empty}</Txt>
      </View>
    );
  }
  return null;
}

export function Skeleton({ rows = 3 }: { rows?: number }) {
  const t = useTheme();
  return (
    <View style={{ gap: space.sm }} accessibilityLabel="Yükleniyor">
      {Array.from({ length: rows }, (_, i) => (
        <View key={i} style={[styles.listCard, { backgroundColor: t.surface, borderColor: t.border }]}>
          <View style={{ width: 52, height: 44, borderRadius: radius.md, backgroundColor: t.surfaceMuted }} />
          <View style={{ flex: 1, gap: 8 }}>
            <View style={{ width: '60%', height: 12, borderRadius: 6, backgroundColor: t.surfaceMuted }} />
            <View style={{ width: '40%', height: 10, borderRadius: 5, backgroundColor: t.surfaceMuted }} />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { flexDirection: 'row', alignItems: 'center', gap: 5, borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: 8, paddingVertical: 3, alignSelf: 'flex-start' },
  dot: { width: 6, height: 6, borderRadius: 3 },
  badgeText: { fontSize: 10.5, fontFamily: fonts.bold, letterSpacing: 0.3 },
  plate: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 6, overflow: 'hidden' },
  plateTr: { backgroundColor: '#1d4ed8', paddingHorizontal: 3, alignSelf: 'stretch', justifyContent: 'center' },
  plateTrText: { color: '#fff', fontSize: 7, fontFamily: fonts.bold },
  plateText: { fontFamily: fonts.bold, fontSize: 10.5, letterSpacing: 0.8, paddingHorizontal: 6, paddingVertical: 2 },
  button: { borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.lg },
  primaryShadow: { shadowColor: '#6366f1', shadowOpacity: 0.3, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 3 },
  buttonInner: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  buttonText: { fontFamily: fonts.bold },
  inputWrap: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 50, borderWidth: 1, borderRadius: radius.md, paddingHorizontal: 14 },
  input: { flex: 1, fontSize: 14.5, fontFamily: fonts.medium, paddingVertical: 10 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: 12, height: 34 },
  chipText: { fontFamily: fonts.bold, fontSize: 12.5 },
  chipCount: { minWidth: 20, height: 18, borderRadius: 9, paddingHorizontal: 5, alignItems: 'center', justifyContent: 'center' },
  chipCountText: { fontFamily: fonts.bold, fontSize: 10.5 },
  state: { alignItems: 'center', gap: space.md, padding: space.xl },
  listCard: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: 14, borderRadius: radius.lg, borderWidth: 1 },
  timeBox: { width: 56, height: 46, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  timeText: { fontFamily: fonts.black, fontSize: 15, letterSpacing: -0.3 },
});
