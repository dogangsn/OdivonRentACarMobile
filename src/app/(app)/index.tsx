import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { useDashboard, useLookups, useRentals, useReservations, useRentSession } from '@/api/rentacar';
import { describeError } from '@/auth/errors';
import { useSession } from '@/auth/session-store';
import { rentalStatus, reservationStatus } from '@/i18n/labels';
import { formatLongDate, formatMoney, formatTime, isToday } from '@/lib/format';
import { Avatar, Badge, Card, KpiCard, ListCard, PageHeader, Plate, SectionHeader, Skeleton, StateView, TimeBox, Txt } from '@/ui/components';
import { Screen } from '@/ui/screen';
import { space } from '@/ui/theme';

export default function TodayScreen() {
  const profile = useSession((state) => state.profile);
  const branchId = useSession((state) => state.branchId);
  const session = useRentSession(true);
  const dashboard = useDashboard();
  const reservations = useReservations();
  const rentals = useRentals();
  const lookups = useLookups();

  // Liste çekildiği anı "şimdi" kabul eder; yenileyince güncellenir.
  const now = rentals.dataUpdatedAt || reservations.dataUpdatedAt;
  const today = (iso: string) => isToday(iso, new Date(now));
  const pickups = (reservations.data?.items ?? [])
    .filter((r) => ['confirmed', 'pending_payment'].includes(r.status) && today(r.pickupAt))
    .sort((a, b) => a.pickupAt.localeCompare(b.pickupAt));
  const active = (rentals.data?.items ?? []).filter((r) => r.status === 'checked_out' || r.status === 'overdue');
  const returns = active.filter((r) => today(r.expectedReturnAt)).sort((a, b) => a.expectedReturnAt.localeCompare(b.expectedReturnAt));
  const overdue = active.filter((r) => Date.parse(r.expectedReturnAt) < now && !today(r.expectedReturnAt));

  const refreshing = dashboard.isRefetching || reservations.isRefetching || rentals.isRefetching;
  const refresh = () => {
    void Promise.all([dashboard.refetch(), reservations.refetch(), rentals.refetch()]);
  };
  const error = dashboard.error ?? reservations.error ?? rentals.error;
  const stats = dashboard.data;
  const name = profile?.displayName || profile?.email?.split('@')[0] || '';
  const branchName = branchId ? session.data?.branches.find((b) => b.id === branchId)?.name : 'Tüm şubeler';

  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      <PageHeader
        eyebrow={`Bugünün operasyonu · ${formatLongDate(new Date(now || 0))}`}
        title={name ? `Merhaba, ${name.split(' ')[0]}` : 'Merhaba'}
        subtitle={`${profile?.tenantName ?? 'Odivon Rent A Car'} · ${branchName ?? 'Şube'}`}
        right={
          <Pressable accessibilityRole="button" accessibilityLabel="Profil ve şube seçimi" onPress={() => router.navigate('/profil')}>
            <Avatar name={name || 'O'} size={44} />
          </Pressable>
        }
      />

      {error && !stats ? <StateView error={describeError(error)} onRetry={refresh} /> : null}

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.md }}>
        <KpiCard label="Müsait / Toplam" value={stats ? String(stats.available) : '–'} suffix={stats ? `/ ${stats.vehicles}` : undefined} icon="car-sport" tone="primary"
          footnote={stats ? `${stats.maintenance} araç bakımda` : ' '} />
        <KpiCard label="Kiradaki araçlar" value={stats ? String(stats.rented) : '–'} icon="key" tone="success"
          footnote={stats ? `Doluluk %${stats.utilizationRate.toLocaleString('tr-TR')}` : ' '} footTone="success" />
        <KpiCard label="Bugünkü tahsilat" value={stats ? formatMoney(stats.todayRevenue) : '–'} icon="wallet" tone="purple" footnote="Kasa ve online" footTone="purple" />
        <KpiCard label="Geciken iade" value={stats ? String(stats.overdueRentals) : '–'} icon="alert-circle" tone={stats?.overdueRentals ? 'danger' : 'neutral'}
          footnote={stats ? `${stats.upcomingReservations} teslim bekliyor` : ' '} footTone="warning" />
      </View>

      <Card style={{ gap: space.md }}>
        <SectionHeader icon="arrow-up-circle" tone="primary" title="Bugün teslim edilecek" subtitle={`${pickups.length} araç planlandı`} />
        {reservations.isLoading ? <Skeleton rows={2} /> : pickups.length ? pickups.map((r) => {
          const v = lookups.vehicle(r.vehicleId);
          return (
            <ListCard flat key={r.id}
              leading={<TimeBox time={formatTime(r.pickupAt)} />}
              title={lookups.customerName(r.customerId)}
              chip={v ? <Plate value={v.plate} /> : undefined}
              subtitle={v ? `${v.brand} ${v.model}` : undefined}
              meta={`${r.price.rentalDays} gün · ${formatMoney(r.price.totalAmount)}`}
              trailing={<Badge {...reservationStatus[r.status]} />} />
          );
        }) : <StateView empty="Bugün teslim edilecek araç yok." icon="checkmark-done-circle-outline" />}
      </Card>

      <Card style={{ gap: space.md }}>
        <SectionHeader icon="arrow-down-circle" tone="success" title="Bugün iade beklenen" subtitle={`${returns.length} araç bekleniyor`} />
        {rentals.isLoading ? <Skeleton rows={2} /> : returns.length ? returns.map((r) => {
          const v = lookups.vehicle(r.vehicleId);
          return (
            <ListCard flat key={r.id}
              leading={<TimeBox time={formatTime(r.expectedReturnAt)} tone="success" />}
              title={lookups.customerName(r.customerId)}
              chip={v ? <Plate value={v.plate} /> : undefined}
              subtitle={`Sözleşme ${r.contractNumber}`}
              trailing={<Badge {...rentalStatus[r.status]} />} />
          );
        }) : <StateView empty="Bugün iade beklenen araç yok." icon="checkmark-done-circle-outline" />}
      </Card>

      {overdue.length ? (
        <Card style={{ gap: space.md }}>
          <SectionHeader icon="warning" tone="danger" title="Gecikenler" subtitle={`${overdue.length} kiralama iade tarihini geçti`} />
          {overdue.map((r) => {
            const v = lookups.vehicle(r.vehicleId);
            return (
              <ListCard flat key={r.id}
                leading={<TimeBox time={`${Math.max(1, Math.floor((now - Date.parse(r.expectedReturnAt)) / 86_400_000))} g`} tone="danger" />}
                title={lookups.customerName(r.customerId)}
                chip={v ? <Plate value={v.plate} /> : undefined}
                subtitle={`Sözleşme ${r.contractNumber}`}
                trailing={<Badge label="Gecikmede" tone="danger" />} />
            );
          })}
        </Card>
      ) : null}

      <Txt variant="caption" tone="subtle" style={{ textAlign: 'center' }}>Yenilemek için aşağı çek</Txt>
    </Screen>
  );
}
