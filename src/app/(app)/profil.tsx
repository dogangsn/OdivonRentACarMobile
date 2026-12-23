import { ScrollView, View } from 'react-native';

import { useRentSession } from '@/api/rentacar';
import { useSession } from '@/auth/session-store';
import { appVersion } from '@/config/env';
import { roleLabel } from '@/i18n/labels';
import { Body, Button, Card, Muted, Title } from '@/ui/components';
import { space, useTheme } from '@/ui/theme';

export default function ProfileScreen() {
  const t = useTheme();
  const profile = useSession((state) => state.profile);
  const branchId = useSession((state) => state.branchId);
  const setBranch = useSession((state) => state.setBranch);
  const logout = useSession((state) => state.logout);
  const session = useRentSession(true);
  const allowed = (session.data?.branches ?? []).filter((b) => b.active && (session.data?.allBranches || session.data?.branchIds.includes(b.id)));

  return (
    <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.lg }}>
      <Card>
        <Title>{profile?.displayName || profile?.email}</Title>
        {profile?.tenantName ? <Body>{profile.tenantName}</Body> : null}
        <Muted>{roleLabel[profile?.role ?? ''] ?? profile?.role}</Muted>
      </Card>

      <Card>
        <Title>Şube</Title>
        <Muted>Listeler seçili şubeye göre süzülür.</Muted>
        <View style={{ gap: space.sm }}>
          {(session.data?.allBranches || allowed.length > 1) ? (
            <Button label={branchId === null ? '✓ Tüm şubeler' : 'Tüm şubeler'} variant={branchId === null ? 'primary' : 'ghost'} onPress={() => setBranch(null)} />
          ) : null}
          {allowed.map((b) => (
            <Button key={b.id} label={branchId === b.id ? `✓ ${b.name}` : b.name} variant={branchId === b.id ? 'primary' : 'ghost'} onPress={() => setBranch(b.id)} />
          ))}
        </View>
      </Card>

      <Button label="Çıkış yap" variant="danger" onPress={logout} />
      <Muted style={{ textAlign: 'center', color: t.textMuted }}>Sürüm {appVersion}</Muted>
    </ScrollView>
  );
}
