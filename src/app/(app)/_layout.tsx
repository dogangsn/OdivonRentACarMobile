import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router/js-tabs';

import type { IconName } from '@/ui/components';
import { fonts, useTheme } from '@/ui/theme';

const TABS: { name: string; title: string; icon: IconName; active: IconName }[] = [
  { name: 'index', title: 'Bugün', icon: 'grid-outline', active: 'grid' },
  { name: 'rezervasyonlar', title: 'Rezervasyon', icon: 'calendar-outline', active: 'calendar' },
  { name: 'araclar', title: 'Araçlar', icon: 'car-sport-outline', active: 'car-sport' },
  { name: 'musteriler', title: 'Müşteriler', icon: 'people-outline', active: 'people' },
  { name: 'profil', title: 'Profil', icon: 'person-circle-outline', active: 'person-circle' },
];

export default function AppTabs() {
  const t = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: t.tones.primary.solid,
        tabBarInactiveTintColor: t.textSubtle,
        tabBarLabelStyle: { fontFamily: fonts.bold, fontSize: 10.5 },
        tabBarStyle: { backgroundColor: t.surface, borderTopColor: t.border, height: 64, paddingTop: 6 },
        sceneStyle: { backgroundColor: t.background },
      }}>
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{ title: tab.title, tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? tab.active : tab.icon} color={String(color)} size={22} /> }}
        />
      ))}
    </Tabs>
  );
}
