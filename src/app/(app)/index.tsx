import type { ReactNode } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { useDashboard, useLookups, useRentals, useReservations } from '@/api/rentacar';
import { describeError } from '@/auth/errors';
import { rentalStatus, reservationStatus } from '@/i18n/labels';
import { formatMoney, formatTime, isToday } from '@/lib/format';
import { Badge, Body, Card, Muted, Row, StateView, Title } from '@/ui/components';
import { font, space, useTheme } from '@/ui/theme';

export default function TodayScreen() {
  const t = useTheme();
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

  if (error && !dashboard.data) return <StateView error={describeError(error)} onRetry={refresh} />;

  const stats = dashboard.data;
  return (
    <ScrollView contentContainerStyle={{ paddingVertical: space.lg, gap: space.lg }} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={t.primary} />}>
      <View style={styles.stats}>
        <Stat label="Müsait araç" value={stats ? `${stats.available}/${stats.vehicles}` : '–'} />
        <Stat label="Kirada" value={stats ? String(stats.rented) : '–'} />
        <Stat label="Geciken iade" value={stats ? String(stats.overdueRentals) : '–'} danger={!!stats?.overdueRentals} />
        <Stat label="Bugünkü tahsilat" value={stats ? formatMoney(stats.todayRevenue) : '–'} />
      </View>

      <Section title={`Bugünkü teslimler (${pickups.length})`} loading={reservations.isLoading} empty="Bugün teslim edilecek araç yok.">
        {pickups.map((r) => (
          <Row key={r.id} title={`${formatTime(r.pickupAt)} · ${lookups.customerName(r.customerId)}`} subtitle={lookups.vehicleLabel(r.vehicleId)} right={<Badge {...reservationStatus[r.status]} />} />
        ))}
      </Section>

      <Section title={`Bugünkü iadeler (${returns.length})`} loading={rentals.isLoading} empty="Bugün iade beklenen araç yok.">
        {returns.map((r) => (
          <Row key={r.id} title={`${formatTime(r.expectedReturnAt)} · ${lookups.customerName(r.customerId)}`} subtitle={lookups.vehicleLabel(r.vehicleId)} meta={`Sözleşme ${r.contractNumber}`} right={<Badge {...rentalStatus[r.status]} />} />
        ))}
      </Section>

      {overdue.length ? (
        <Section title={`Gecikenler (${overdue.length})`}>
          {overdue.map((r) => (
            <Row key={r.id} title={lookups.customerName(r.customerId)} subtitle={lookups.vehicleLabel(r.vehicleId)} meta={`Sözleşme ${r.contractNumber}`} right={<Badge label="Gecikmede" tone="danger" />} />
          ))}
        </Section>
      ) : null}
    </ScrollView>
  );
}

function Stat({ label, value, danger }: { label: string; value: string; danger?: boolean }) {
  const t = useTheme();
  return (
    <Card style={styles.stat}>
      <Muted>{label}</Muted>
      <Body style={{ fontSize: font.heading, fontWeight: '700', color: danger ? t.danger : t.text }}>{value}</Body>
    </Card>
  );
}

function Section({ title, loading, empty, children }: { title: string; loading?: boolean; empty?: string; children: ReactNode[] }) {
  return (
    <View style={{ gap: space.sm }}>
      <View style={{ paddingHorizontal: space.lg }}><Title>{title}</Title></View>
      {loading ? <StateView loading /> : children.length ? children : <StateView empty={empty} />}
    </View>
  );
}

const styles = StyleSheet.create({
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, paddingHorizontal: space.lg },
  stat: { flexGrow: 1, flexBasis: '45%', gap: space.xs },
});
