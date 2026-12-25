import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { FlatList, Linking, Pressable, RefreshControl, View } from 'react-native';

import { useCustomers } from '@/api/rentacar';
import { describeError } from '@/auth/errors';
import { useDebounced } from '@/lib/use-debounced';
import { Avatar, Badge, ListCard, PageHeader, SearchBar, StateView } from '@/ui/components';
import { ItemGap, useListInsets } from '@/ui/screen';
import { radius, space, useTheme } from '@/ui/theme';

export default function CustomersScreen() {
  const t = useTheme();
  const insets = useListInsets();
  const [search, setSearch] = useState('');
  const query = useCustomers(useDebounced(search));
  const items = [...(query.data?.items ?? [])].sort((a, b) => a.firstName.localeCompare(b.firstName, 'tr'));

  return (
    <FlatList
      style={{ backgroundColor: t.background }}
      data={items}
      keyExtractor={(item) => item.id}
      contentContainerStyle={insets}
      ItemSeparatorComponent={ItemGap}
      ListHeaderComponent={
        <View style={{ gap: space.md, marginBottom: space.md }}>
          <PageHeader eyebrow="Müşteri & CRM" title="Müşteriler" subtitle={`${query.data?.total ?? 0} kayıtlı müşteri`} />
          <SearchBar value={search} onChange={setSearch} placeholder="Ad, telefon veya e-posta ara" />
        </View>
      }
      ListEmptyComponent={<StateView loading={query.isLoading} error={query.error ? describeError(query.error) : null} empty="Müşteri bulunamadı." icon="people-outline" onRetry={() => void query.refetch()} />}
      refreshControl={<RefreshControl refreshing={query.isRefetching} onRefresh={() => void query.refetch()} tintColor={t.tones.primary.solid} />}
      renderItem={({ item }) => {
        const name = item.kind === 'company' && item.companyName ? item.companyName : `${item.firstName} ${item.lastName}`.trim();
        return (
          <ListCard
            leading={<Avatar name={name} size={44} />}
            title={name}
            chip={item.blacklisted ? <Badge label="Kara liste" tone="danger" dot={false} /> : item.kind === 'company' ? <Badge label="Kurumsal" tone="info" dot={false} /> : undefined}
            subtitle={item.phone || item.email}
            meta={item.driverLicenseNumber ? `Ehliyet ${item.driverLicenseNumber}` : item.email}
            trailing={item.phone ? (
              <Pressable accessibilityRole="button" accessibilityLabel={`${name} ara`} hitSlop={6}
                onPress={() => Linking.openURL(`tel:${item.phone.replace(/\s+/g, '')}`)}
                style={{ width: 40, height: 40, borderRadius: radius.md, backgroundColor: t.tones.success.bg, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="call" size={18} color={t.tones.success.solid} />
              </Pressable>
            ) : undefined}
          />
        );
      }}
    />
  );
}
