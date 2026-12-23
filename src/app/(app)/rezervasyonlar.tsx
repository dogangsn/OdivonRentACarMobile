import { useState } from 'react';
import { FlatList, RefreshControl } from 'react-native';

import { useLookups, useReservations } from '@/api/rentacar';
import { describeError } from '@/auth/errors';
import { reservationStatus } from '@/i18n/labels';
import { formatDateTime, formatMoney } from '@/lib/format';
import { useDebounced } from '@/lib/use-debounced';
import { Badge, Row, SearchBar, StateView } from '@/ui/components';
import { space, useTheme } from '@/ui/theme';

const OPEN = new Set(['draft', 'pending_payment', 'confirmed']);

export default function ReservationsScreen() {
  const t = useTheme();
  const [search, setSearch] = useState('');
  const query = useReservations(useDebounced(search));
  const lookups = useLookups();
  const items = [...(query.data?.items ?? [])].sort((a, b) => {
    // Önce açık rezervasyonlar en yakın teslim tarihine göre, sonra geçmişler.
    const openDiff = Number(OPEN.has(b.status)) - Number(OPEN.has(a.status));
    return openDiff || (OPEN.has(a.status) ? a.pickupAt.localeCompare(b.pickupAt) : b.pickupAt.localeCompare(a.pickupAt));
  });

  return (
    <FlatList
      data={items}
      keyExtractor={(item) => item.id}
      contentContainerStyle={{ paddingBottom: space.xl }}
      ListHeaderComponent={<SearchBar value={search} onChange={setSearch} placeholder="Müşteri veya rezervasyon ara" />}
      ListEmptyComponent={<StateView loading={query.isLoading} error={query.error ? describeError(query.error) : null} empty="Rezervasyon bulunamadı." onRetry={() => void query.refetch()} />}
      refreshControl={<RefreshControl refreshing={query.isRefetching} onRefresh={() => void query.refetch()} tintColor={t.primary} />}
      renderItem={({ item }) => (
        <Row
          title={lookups.customerName(item.customerId)}
          subtitle={lookups.vehicleLabel(item.vehicleId)}
          meta={`${formatDateTime(item.pickupAt)} → ${formatDateTime(item.returnAt)} · ${formatMoney(item.price.totalAmount)}`}
          right={<Badge {...reservationStatus[item.status]} />}
        />
      )}
    />
  );
}
