import { Tabs } from 'expo-router';
import { router, usePathname } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Easing, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useReducedMotion } from 'react-native-reanimated';
import { useTheme } from '../../src/ui';
import { Touch } from '../../src/motion';
import { useDemo } from '../../src/store';
import { colors } from '../../src/ui';
function TabIcon({ name, focused, size, color, theme }) {
  return <Ionicons name={name} color={focused ? theme.accent : color} size={size} />;
}
export default function TabLayout() {
  const c = useTheme();
  const { signedIn } = useDemo();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const tabMotion = reduceMotion ? { animation: 'fade' } : {
    transitionSpec: {
      animation: 'timing',
      config: { duration: 260, easing: Easing.out(Easing.cubic) },
    },
    sceneStyleInterpolator: ({ current }) => ({
      sceneStyle: {
        transform: [{
          translateX: current.progress.interpolate({
            inputRange: [-1, 0, 1],
            outputRange: [-width, 0, width],
          }),
        }],
      },
    }),
  };
  const tabBarStyle = {
    backgroundColor: c.surface,
    borderTopColor: c.line,
    minHeight: 68,
    paddingTop: 6,
  };
  return (
    <View style={{ flex: 1 }}>
    <Tabs
      screenOptions={{
        ...tabMotion,
        headerStyle: { backgroundColor: c.surface },
        headerTintColor: c.ink,
        headerShadowVisible: false,
        tabBarActiveTintColor: c.ink,
        tabBarInactiveTintColor: c.muted,
        tabBarStyle,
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
          headerShown: false,
          tabBarStyle: signedIn ? tabBarStyle : { ...tabBarStyle, backgroundColor: colors.brandDeep, borderTopColor: '#35414a' },
          tabBarActiveTintColor: signedIn ? c.ink : colors.accent,
          tabBarInactiveTintColor: signedIn ? c.muted : '#b5bec6',
          tabBarIcon: ({ color, size, focused }) => (
            <TabIcon name={focused ? 'ticket' : 'ticket-outline'} color={color} size={size} focused={focused} theme={c} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profil',
          headerShown: false,
          tabBarIcon: ({ color, size, focused }) => (
            <TabIcon name={focused ? 'person-circle' : 'person-circle-outline'} color={color} size={size} focused={focused} theme={c} />
          ),
        }}
      />
    </Tabs>
    {pathname !== '/auth' && (signedIn || pathname !== '/tickets') && <Touch
      accessibilityRole="button"
      accessibilityLabel="Butuh bantuan, tampilkan kartu identitas cepat"
      onPress={() => router.push({ pathname: '/communication', params: { pinned: '1' } })}
      style={{ position: 'absolute', right: 18, bottom: 79 + insets.bottom, width: 54, height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center', backgroundColor: c.accent, elevation: 4, shadowColor: '#000', shadowOpacity: 0.14, shadowOffset: { width: 0, height: 3 }, shadowRadius: 8 }}
    >
      <Ionicons name="chatbubbles-outline" size={24} color={c.onAccent} />
    </Touch>}
    </View>
  );
}
