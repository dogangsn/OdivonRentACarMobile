import { useState } from 'react';
import { FlatList, RefreshControl } from 'react-native';

import { useVehicles } from '@/api/rentacar';
import { describeError } from '@/auth/errors';
import { vehicleStatus } from '@/i18n/labels';
import { formatKm } from '@/lib/format';
import { useDebounced } from '@/lib/use-debounced';
import { Badge, Row, SearchBar, StateView } from '@/ui/components';
import { space, useTheme } from '@/ui/theme';

export default function VehiclesScreen() {
  const t = useTheme();
  const [search, setSearch] = useState('');
  const query = useVehicles(useDebounced(search));
  const items = [...(query.data?.items ?? [])].sort((a, b) => a.plate.localeCompare(b.plate, 'tr'));

  return (
    <FlatList
      data={items}
      keyExtractor={(item) => item.id}
      contentContainerStyle={{ paddingBottom: space.xl }}
      ListHeaderComponent={<SearchBar value={search} onChange={setSearch} placeholder="Plaka, marka veya model ara" />}
      ListEmptyComponent={<StateView loading={query.isLoading} error={query.error ? describeError(query.error) : null} empty="Araç bulunamadı." onRetry={() => void query.refetch()} />}
      refreshControl={<RefreshControl refreshing={query.isRefetching} onRefresh={() => void query.refetch()} tintColor={t.primary} />}
      renderItem={({ item }) => (
        <Row
          title={item.plate}
          subtitle={`${item.brand} ${item.model} · ${item.modelYear}`}
          meta={`${formatKm(item.mileage)} · ${item.fuelType} · ${item.segment}`}
          right={<Badge {...(vehicleStatus[item.status] ?? { label: item.status, tone: 'neutral' })} />}
        />
      )}
    />
  );
}
