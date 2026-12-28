import { Tabs } from 'expo-router';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Body, useTheme } from '../../src/ui';
import { Touch } from '../../src/motion';
function TabIcon({ name, focused, size, color, theme }) {
  return <Ionicons name={name} color={focused ? theme.accent : color} size={size} />;
}
export default function TabLayout() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1 }}>
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: c.surface },
        headerTintColor: c.ink,
        headerShadowVisible: false,
        tabBarActiveTintColor: c.ink,
        tabBarInactiveTintColor: c.muted,
        tabBarStyle: {
          backgroundColor: c.surface,
          borderTopColor: c.line,
          minHeight: 68,
          paddingTop: 6,
        },
        tabBarLabelStyle: { fontSize: 12, paddingBottom: 4, fontWeight: '600' },
        tabBarItemStyle: { minHeight: 54 },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'TemuRamah',
          headerShown: false,
          tabBarLabel: 'Jelajah',
          tabBarIcon: ({ color, size, focused }) => (
            <TabIcon name={focused ? 'compass' : 'compass-outline'} color={color} size={size} focused={focused} theme={c} />
          ),
        }}
      />
      <Tabs.Screen
        name="tickets"
        options={{
          title: 'Tiket saya',
          tabBarIcon: ({ color, size, focused }) => (
            <TabIcon name={focused ? 'ticket' : 'ticket-outline'} color={color} size={size} focused={focused} theme={c} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profil',
          tabBarIcon: ({ color, size, focused }) => (
            <TabIcon name={focused ? 'person-circle' : 'person-circle-outline'} color={color} size={size} focused={focused} theme={c} />
          ),
        }}
      />
    </Tabs>
    <Touch
      accessibilityRole="button"
      accessibilityLabel="Butuh bantuan, tampilkan kartu identitas cepat"
      onPress={() => router.push({ pathname: '/communication', params: { pinned: '1' } })}
      style={{ position: 'absolute', right: 18, bottom: 79 + insets.bottom, minHeight: 54, borderRadius: 27, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', gap: 9, backgroundColor: c.accent, elevation: 4, shadowColor: '#000', shadowOpacity: 0.14, shadowOffset: { width: 0, height: 3 }, shadowRadius: 8 }}
    >
      <Ionicons name="chatbubbles-outline" size={21} color={c.onAccent} />
      <Body style={{ color: c.onAccent, fontWeight: '700' }}>Butuh bantuan?</Body>
    </Touch>
    </View>
  );
}
