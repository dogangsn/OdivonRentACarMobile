import type { ReactNode } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { space, useTheme } from './theme';

/** Kaydırılabilir sayfa: güvenli alan, arka plan ve aşağı çekip yenileme. */
export function Screen({ children, refreshing, onRefresh }: { children: ReactNode; refreshing?: boolean; onRefresh?: () => void }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: t.background }}
      contentContainerStyle={{ paddingTop: insets.top + space.lg, paddingHorizontal: space.lg, paddingBottom: space.xxl, gap: space.xl }}
      refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={t.tones.primary.solid} /> : undefined}>
      {children}
    </ScrollView>
  );
}

export function useListInsets() {
  const insets = useSafeAreaInsets();
  return { paddingTop: insets.top + space.lg, paddingHorizontal: space.lg, paddingBottom: space.xxl };
}

export const ItemGap = () => <View style={{ height: space.sm }} />;
