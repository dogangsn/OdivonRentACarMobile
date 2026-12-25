import { useState } from 'react';
import { FlatList, RefreshControl, View } from 'react-native';

import { useLookups, useReservations } from '@/api/rentacar';
import type { Reservation } from '@/api/types';
import { describeError } from '@/auth/errors';
import { reservationStatus } from '@/i18n/labels';
import { formatDateTime, formatMoney, formatTime, istanbulDay } from '@/lib/format';
import { useDebounced } from '@/lib/use-debounced';
import { Badge, Chips, ListCard, PageHeader, Plate, SearchBar, StateView, Txt } from '@/ui/components';
import { ItemGap, useListInsets } from '@/ui/screen';
import { fonts, space, useTheme } from '@/ui/theme';

type Filter = 'open' | 'confirmed' | 'pending' | 'all';
const OPEN = new Set(['draft', 'pending_payment', 'confirmed']);

const matches: Record<Filter, (r: Reservation) => boolean> = {
  open: (r) => OPEN.has(r.status),
  confirmed: (r) => r.status === 'confirmed',
  pending: (r) => r.status === 'pending_payment' || r.status === 'draft',
  all: () => true,
};

export default function ReservationsScreen() {
  const t = useTheme();
  const insets = useListInsets();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('open');
  const query = useReservations(useDebounced(search));
  const lookups = useLookups();
  const all = query.data?.items ?? [];
  const items = all.filter(matches[filter]).sort((a, b) =>
    filter === 'all' ? b.pickupAt.localeCompare(a.pickupAt) : a.pickupAt.localeCompare(b.pickupAt));

  return (
    <FlatList
      style={{ backgroundColor: t.background }}
      data={items}
      keyExtractor={(item) => item.id}
      contentContainerStyle={insets}
      ItemSeparatorComponent={ItemGap}
      ListHeaderComponent={
        <View style={{ gap: space.md, marginBottom: space.md }}>
          <PageHeader eyebrow="Operasyon" title="Rezervasyonlar" subtitle={`${all.filter(matches.open).length} açık rezervasyon`} />
          <SearchBar value={search} onChange={setSearch} placeholder="Müşteri, plaka veya numara ara" />
          <Chips<Filter> value={filter} onChange={setFilter} options={[
            { key: 'open', label: 'Açık', count: all.filter(matches.open).length },
            { key: 'confirmed', label: 'Onaylı', count: all.filter(matches.confirmed).length },
            { key: 'pending', label: 'Bekleyen', count: all.filter(matches.pending).length },
            { key: 'all', label: 'Tümü' },
          ]} />
        </View>
      }
      ListEmptyComponent={<StateView loading={query.isLoading} error={query.error ? describeError(query.error) : null} empty="Bu filtrede rezervasyon yok." icon="calendar-clear-outline" onRetry={() => void query.refetch()} />}
      refreshControl={<RefreshControl refreshing={query.isRefetching} onRefresh={() => void query.refetch()} tintColor={t.tones.primary.solid} />}
      renderItem={({ item }) => {
        const v = lookups.vehicle(item.vehicleId);
        const status = reservationStatus[item.status];
        return (
          <ListCard
            leading={<DateBox iso={item.pickupAt} />}
            title={lookups.customerName(item.customerId)}
            chip={<View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>{v ? <Plate value={v.plate} /> : null}<Badge label={status.label} tone={status.tone} /></View>}
            subtitle={`${formatTime(item.pickupAt)} alış → ${formatDateTime(item.returnAt)} iade`}
            meta={`${item.price.rentalDays} gün · ${formatMoney(item.price.totalAmount)}${v ? ` · ${v.brand} ${v.model}` : ''}`}
          />
        );
      }}
    />
  );
}

const MONTHS = ['OCA', 'ŞUB', 'MAR', 'NİS', 'MAY', 'HAZ', 'TEM', 'AĞU', 'EYL', 'EKİ', 'KAS', 'ARA'];

function DateBox({ iso }: { iso: string }) {
  const t = useTheme();
  const [, month, day] = istanbulDay(iso).split('-');
  return (
    <View style={{ width: 52, height: 52, borderRadius: 12, backgroundColor: t.tones.primary.bg, alignItems: 'center', justifyContent: 'center' }}>
      <Txt style={{ fontFamily: fonts.black, fontSize: 19, color: t.tones.primary.fg, lineHeight: 22 }}>{Number(day)}</Txt>
      <Txt style={{ fontFamily: fonts.bold, fontSize: 9.5, letterSpacing: 0.8, color: t.tones.primary.fg }}>{MONTHS[Number(month) - 1]}</Txt>
    </View>
  );
}
