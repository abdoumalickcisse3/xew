import { Tabs } from 'expo-router/js-tabs';
import { TabBar } from '@/components/TabBar';
import { colors } from '@/theme';

export const unstable_settings = { anchor: 'accueil' };

export default function TabsLayout() {
  return (
    <Tabs tabBar={(props) => <TabBar {...props} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.lin } }}>
      <Tabs.Screen name="accueil" />
      <Tabs.Screen name="evenements" />
      <Tabs.Screen name="albums" />
      <Tabs.Screen name="profil" />
    </Tabs>
  );
}
