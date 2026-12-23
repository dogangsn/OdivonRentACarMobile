import { useState } from 'react';
import { FlatList, Linking, Pressable, RefreshControl } from 'react-native';

import { useCustomers } from '@/api/rentacar';
import { describeError } from '@/auth/errors';
import { useDebounced } from '@/lib/use-debounced';
import { Badge, Row, SearchBar, StateView } from '@/ui/components';
import { space, useTheme } from '@/ui/theme';

export default function CustomersScreen() {
  const t = useTheme();
  const [search, setSearch] = useState('');
  const query = useCustomers(useDebounced(search));
  const items = [...(query.data?.items ?? [])].sort((a, b) => a.firstName.localeCompare(b.firstName, 'tr'));

  return (
    <FlatList
      data={items}
      keyExtractor={(item) => item.id}
      contentContainerStyle={{ paddingBottom: space.xl }}
      ListHeaderComponent={<SearchBar value={search} onChange={setSearch} placeholder="Ad, telefon veya e-posta ara" />}
      ListEmptyComponent={<StateView loading={query.isLoading} error={query.error ? describeError(query.error) : null} empty="Müşteri bulunamadı." onRetry={() => void query.refetch()} />}
      refreshControl={<RefreshControl refreshing={query.isRefetching} onRefresh={() => void query.refetch()} tintColor={t.primary} />}
      renderItem={({ item }) => (
        <Pressable
          accessibilityRole="button"
          accessibilityHint="Müşteriyi arar"
          disabled={!item.phone}
          onPress={() => Linking.openURL(`tel:${item.phone.replace(/\s+/g, '')}`)}>
          <Row
            title={item.kind === 'company' && item.companyName ? item.companyName : `${item.firstName} ${item.lastName}`}
            subtitle={item.phone || item.email}
            meta={item.driverLicenseNumber ? `Ehliyet ${item.driverLicenseNumber}` : undefined}
            right={item.blacklisted ? <Badge label="Kara liste" tone="danger" /> : undefined}
          />
        </Pressable>
      )}
    />
  );
}
