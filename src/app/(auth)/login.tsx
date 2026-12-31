import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { Alert, Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { describeError } from '@/auth/errors';
import { useSession } from '@/auth/session-store';
import { Button, Card, Field, Txt } from '@/ui/components';
import { cardShadow, fonts, radius, space, useTheme } from '@/ui/theme';

const FEATURES: { icon: 'today' | 'car-sport' | 'shield-checkmark'; text: string }[] = [
  { icon: 'today', text: 'Günün teslim ve iadeleri' },
  { icon: 'car-sport', text: 'Filo durumu cebinde' },
  { icon: 'shield-checkmark', text: 'Web panelle aynı hesap' },
];

export default function LoginScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const login = useSession((state) => state.login);
  const resetPassword = useSession((state) => state.resetPassword);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    if (!email.trim() || !password) {
      setError('E-posta ve şifreni gir.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await login(email, password);
    } catch (e) {
      setError(describeError(e));
    } finally {
      setBusy(false);
    }
  }

  async function forgot() {
    if (!email.trim()) {
      setError('Şifre sıfırlama bağlantısı için önce e-posta adresini yaz.');
      return;
    }
    try {
      await resetPassword(email);
      Alert.alert('E-posta gönderildi', 'Şifre sıfırlama bağlantısı e-posta adresine gönderildi.');
    } catch (e) {
      setError(describeError(e));
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: t.background }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled" bounces={false}>
        <LinearGradient colors={['#4f46e5', '#7c3aed', '#9333ea']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.hero, { paddingTop: insets.top + space.xxl }]}>
          <View style={styles.glow} />
          <View style={styles.logoRow}>
            <View style={styles.logo}><Image source={require('@/assets/images/logo-mark.png')} style={{ width: 42, height: 42 }} accessibilityIgnoresInvertColors /></View>
            <View>
              <Txt style={styles.brand}>Odivon</Txt>
              <Txt style={styles.brandSub}>Rent A Car</Txt>
            </View>
          </View>
          <Txt style={styles.heroTitle}>Sahadaki operasyonun{'\n'}cebinde.</Txt>
          <View style={{ gap: 10, marginTop: space.lg }}>
            {FEATURES.map((f) => (
              <View key={f.text} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View style={styles.featureIcon}><Ionicons name={f.icon} size={14} color="#fff" /></View>
                <Txt style={styles.featureText}>{f.text}</Txt>
              </View>
            ))}
          </View>
        </LinearGradient>

        <View style={[styles.sheet, { backgroundColor: t.background }]}>
          <Card style={[{ gap: space.lg, padding: space.xl, borderRadius: radius.xl }, cardShadow(t)]}>
            <View style={{ gap: 4 }}>
              <Txt variant="eyebrow">Personel girişi</Txt>
              <Txt variant="h1" accessibilityRole="header" style={{ fontSize: 24 }}>Tekrar hoş geldin</Txt>
              <Txt variant="muted">Web paneldeki hesabınla giriş yap.</Txt>
            </View>
            <Field label="E-posta" icon="mail-outline" placeholder="ornek@firma.com" value={email} onChangeText={setEmail}
              autoCapitalize="none" autoComplete="email" keyboardType="email-address" textContentType="username" />
            <Field label="Şifre" icon="lock-closed-outline" placeholder="••••••••" value={password} onChangeText={setPassword}
              secureTextEntry={!showPassword} autoComplete="password" textContentType="password" onSubmitEditing={submit} returnKeyType="go"
              trailing={
                <Pressable accessibilityRole="button" accessibilityLabel={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'} hitSlop={10} onPress={() => setShowPassword((v) => !v)}>
                  <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={19} color={t.textSubtle} />
                </Pressable>
              } />
            {error ? (
              <View accessibilityLiveRegion="polite" style={[styles.error, { backgroundColor: t.tones.danger.bg, borderColor: t.tones.danger.border }]}>
                <Ionicons name="alert-circle" size={18} color={t.tones.danger.solid} />
                <Txt variant="muted" tone="danger" style={{ flex: 1 }}>{error}</Txt>
              </View>
            ) : null}
            <Button label="Giriş yap" icon="arrow-forward" onPress={submit} loading={busy} />
            <Pressable accessibilityRole="button" onPress={forgot} hitSlop={8} style={{ alignSelf: 'center' }}>
              <Txt variant="bodyStrong" style={{ color: t.primary }}>Şifremi unuttum</Txt>
            </Pressable>
          </Card>
          <Txt variant="caption" tone="subtle" style={{ textAlign: 'center', marginTop: space.lg }}>Hesabın yok mu? Firma yöneticin seni panelden davet edebilir.</Txt>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  hero: { paddingHorizontal: space.xl, paddingBottom: 72, overflow: 'hidden' },
  glow: { position: 'absolute', width: 260, height: 260, borderRadius: 130, right: -80, top: -60, backgroundColor: 'rgba(255,255,255,0.12)' },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  logo: { width: 48, height: 48, borderRadius: 14, backgroundColor: '#0b1120', alignItems: 'center', justifyContent: 'center' },
  brand: { color: '#fff', fontFamily: fonts.black, fontSize: 18, letterSpacing: -0.3 },
  brandSub: { color: 'rgba(255,255,255,0.8)', fontFamily: fonts.semibold, fontSize: 12 },
  heroTitle: { color: '#fff', fontFamily: fonts.black, fontSize: 30, lineHeight: 36, letterSpacing: -0.8, marginTop: space.xxl },
  featureIcon: { width: 26, height: 26, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' },
  featureText: { color: 'rgba(255,255,255,0.92)', fontFamily: fonts.semibold, fontSize: 13.5 },
  sheet: { flex: 1, marginTop: -48, paddingHorizontal: space.lg, paddingBottom: space.xxl, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingTop: 0 },
  error: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: radius.md, borderWidth: 1 },
});
