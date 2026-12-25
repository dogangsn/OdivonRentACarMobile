import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, View } from 'react-native';

import { useRentSession } from '@/api/rentacar';
import { useSession } from '@/auth/session-store';
import { appVersion } from '@/config/env';
import { roleLabel } from '@/i18n/labels';
import { Avatar, Badge, Button, Card, IconBadge, PageHeader, SectionHeader, Skeleton, Txt } from '@/ui/components';
import { Screen } from '@/ui/screen';
import { radius, space, useTheme } from '@/ui/theme';

export default function ProfileScreen() {
  const t = useTheme();
  const profile = useSession((state) => state.profile);
  const branchId = useSession((state) => state.branchId);
  const setBranch = useSession((state) => state.setBranch);
  const logout = useSession((state) => state.logout);
  const session = useRentSession(true);
  const data = session.data;
  const allowed = (data?.branches ?? []).filter((b) => b.active && (data?.allBranches || data?.branchIds.includes(b.id)));
  const options = [...(data?.allBranches || allowed.length > 1 ? [{ id: null, name: 'Tüm şubeler', detail: `${allowed.length} şube` }] : []),
    ...allowed.map((b) => ({ id: b.id as string | null, name: b.name, detail: b.address || b.code }))];
  const name = profile?.displayName || profile?.email?.split('@')[0] || '';

  return (
    <Screen>
      <PageHeader eyebrow="Hesap" title="Profil" />

      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: space.lg }}>
        <Avatar name={name || 'O'} size={56} />
        <View style={{ flex: 1, gap: 4 }}>
          <Txt variant="h2" numberOfLines={1}>{name}</Txt>
          <Txt variant="muted" numberOfLines={1}>{profile?.email}</Txt>
          <View style={{ flexDirection: 'row', gap: space.sm, marginTop: 2 }}>
            <Badge label={roleLabel[profile?.role ?? ''] ?? profile?.role ?? ''} tone="purple" dot={false} />
          </View>
        </View>
      </Card>

      <Card style={{ gap: space.md }}>
        <SectionHeader icon="business" tone="info" title="Çalışılan şube" subtitle="Listeler seçili şubeye göre süzülür" />
        {session.isLoading ? <Skeleton rows={2} /> : options.map((o) => {
          const selected = branchId === o.id;
          return (
            <Pressable key={o.id ?? 'all'} accessibilityRole="radio" accessibilityState={{ checked: selected }} onPress={() => setBranch(o.id)}
              style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, padding: 12, borderRadius: radius.md, borderWidth: 1,
                borderColor: selected ? t.tones.primary.border : t.border, backgroundColor: selected ? t.tones.primary.bg : t.surface }}>
              <IconBadge icon={o.id ? 'location' : 'layers'} tone={selected ? 'primary' : 'neutral'} size={36} />
              <View style={{ flex: 1 }}>
                <Txt variant="title">{o.name}</Txt>
                {o.detail ? <Txt variant="caption" numberOfLines={1}>{o.detail}</Txt> : null}
              </View>
              <Ionicons name={selected ? 'checkmark-circle' : 'ellipse-outline'} size={22} color={selected ? t.tones.primary.solid : t.textSubtle} />
            </Pressable>
          );
        })}
      </Card>

      <Button label="Çıkış yap" icon="log-out-outline" variant="danger" onPress={logout} />
      <Txt variant="caption" tone="subtle" style={{ textAlign: 'center' }}>Odivon Rent A Car · Sürüm {appVersion}</Txt>
    </Screen>
  );
}
