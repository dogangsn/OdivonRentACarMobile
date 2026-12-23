import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router/js-tabs';
import type { ComponentProps } from 'react';

import { useTheme } from '@/ui/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

const TABS: { name: string; title: string; icon: IconName }[] = [
  { name: 'index', title: 'Bugün', icon: 'today-outline' },
  { name: 'rezervasyonlar', title: 'Rezervasyonlar', icon: 'calendar-outline' },
  { name: 'araclar', title: 'Araçlar', icon: 'car-outline' },
  { name: 'musteriler', title: 'Müşteriler', icon: 'people-outline' },
  { name: 'profil', title: 'Profil', icon: 'person-circle-outline' },
];

export default function AppTabs() {
  const t = useTheme();
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: t.primary,
        tabBarInactiveTintColor: t.textMuted,
        tabBarStyle: { backgroundColor: t.surface, borderTopColor: t.border },
        headerStyle: { backgroundColor: t.surface },
        headerTintColor: t.text,
        sceneStyle: { backgroundColor: t.background },
      }}>
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{ title: tab.title, tabBarIcon: ({ color, size }) => <Ionicons name={tab.icon} color={String(color)} size={size} /> }}
        />
      ))}
    </Tabs>
  );
}
