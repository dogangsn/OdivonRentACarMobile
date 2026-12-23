import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { describeError } from '@/auth/errors';
import { useSession } from '@/auth/session-store';
import { Button, Field, Muted } from '@/ui/components';
import { font, space, useTheme } from '@/ui/theme';

export default function LoginScreen() {
  const t = useTheme();
  const login = useSession((state) => state.login);
  const resetPassword = useSession((state) => state.resetPassword);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
    <SafeAreaView style={{ flex: 1, backgroundColor: t.background }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <View style={{ gap: space.xs }}>
            <Text style={[styles.brand, { color: t.primary }]}>Odivon</Text>
            <Text accessibilityRole="header" style={[styles.heading, { color: t.text }]}>Rent A Car personel girişi</Text>
            <Muted>Web paneldeki hesabınla giriş yap.</Muted>
          </View>
          <Field label="E-posta" value={email} onChangeText={setEmail} autoCapitalize="none" autoComplete="email" keyboardType="email-address" textContentType="username" />
          <Field label="Şifre" value={password} onChangeText={setPassword} secureTextEntry autoComplete="password" textContentType="password" onSubmitEditing={submit} returnKeyType="go" />
          {error ? <Text accessibilityLiveRegion="polite" style={{ color: t.danger }}>{error}</Text> : null}
          <Button label="Giriş yap" onPress={submit} loading={busy} />
          <Button label="Şifremi unuttum" variant="ghost" onPress={forgot} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center', padding: space.xl, gap: space.lg },
  brand: { fontSize: font.title, fontWeight: '700', letterSpacing: 0.5 },
  heading: { fontSize: font.display, fontWeight: '700' },
});
