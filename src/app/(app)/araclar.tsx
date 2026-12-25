import { useState } from 'react';
import { FlatList, RefreshControl, View } from 'react-native';

import { useVehicles } from '@/api/rentacar';
import type { VehicleStatus } from '@/api/types';
import { describeError } from '@/auth/errors';
import { vehicleStatus } from '@/i18n/labels';
import { formatKm, formatMoney } from '@/lib/format';
import { useDebounced } from '@/lib/use-debounced';
import { Badge, Chips, IconBadge, ListCard, PageHeader, SearchBar, StateView } from '@/ui/components';
import { ItemGap, useListInsets } from '@/ui/screen';
import { space, useTheme } from '@/ui/theme';

type Filter = 'all' | 'available' | 'rented' | 'service';
const SERVICE: VehicleStatus[] = ['maintenance', 'cleaning', 'out_of_service'];

export default function VehiclesScreen() {
  const t = useTheme();
  const insets = useListInsets();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const query = useVehicles(useDebounced(search));
  const all = (query.data?.items ?? []).filter((v) => v.status !== 'inactive');
  const count = (f: Filter) => all.filter((v) => f === 'all' || (f === 'service' ? SERVICE.includes(v.status) : v.status === f)).length;
  const items = all
    .filter((v) => filter === 'all' || (filter === 'service' ? SERVICE.includes(v.status) : v.status === filter))
    .sort((a, b) => a.plate.localeCompare(b.plate, 'tr'));

  return (
    <FlatList
      style={{ backgroundColor: t.background }}
      data={items}
      keyExtractor={(item) => item.id}
      contentContainerStyle={insets}
      ItemSeparatorComponent={ItemGap}
      ListHeaderComponent={
        <View style={{ gap: space.md, marginBottom: space.md }}>
          <PageHeader eyebrow="Filo" title="Araçlar" subtitle={`${count('available')} müsait · ${all.length} aktif araç`} />
          <SearchBar value={search} onChange={setSearch} placeholder="Plaka, marka veya model ara" />
          <Chips<Filter> value={filter} onChange={setFilter} options={[
            { key: 'all', label: 'Tümü', count: count('all') },
            { key: 'available', label: 'Müsait', count: count('available') },
            { key: 'rented', label: 'Kirada', count: count('rented') },
            { key: 'service', label: 'Serviste', count: count('service') },
          ]} />
        </View>
      }
      ListEmptyComponent={<StateView loading={query.isLoading} error={query.error ? describeError(query.error) : null} empty="Bu filtrede araç yok." icon="car-outline" onRetry={() => void query.refetch()} />}
      refreshControl={<RefreshControl refreshing={query.isRefetching} onRefresh={() => void query.refetch()} tintColor={t.tones.primary.solid} />}
      renderItem={({ item }) => {
        const status = vehicleStatus[item.status] ?? { label: item.status, tone: 'neutral' as const };
        return (
          <ListCard
            leading={<IconBadge icon="car-sport" tone={status.tone} size={48} />}
            title={item.plate}
            subtitle={`${item.brand} ${item.model} · ${item.modelYear}`}
            meta={`${formatKm(item.mileage)} · ${item.fuelType} · ${formatMoney(item.dailyPrice)}/gün`}
            trailing={<Badge label={status.label} tone={status.tone} />}
          />
        );
      }}
    />
  );
}
