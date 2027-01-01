import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useReducedMotion } from 'react-native-reanimated';
import { DemoProvider } from '../src/store';
import { useTheme } from '../src/ui';
import HeroProvider from '../src/HeroProvider';
import { AuthFeedbackProvider } from '../src/auth-feedback';
import { useNotificationNavigation } from '../src/notification-navigation';
export default function Layout() {
  useNotificationNavigation();
  const c = useTheme();
  const reduceMotion = useReducedMotion();
  return (
    <HeroProvider>
      <AuthFeedbackProvider>
        <DemoProvider>
          <StatusBar style="auto" />
          <Stack
            screenOptions={{
              animation: reduceMotion ? 'fade' : 'slide_from_right',
              headerStyle: { backgroundColor: c.surface },
              headerTintColor: c.ink,
              headerShadowVisible: false,
              headerBackButtonDisplayMode: 'minimal',
              contentStyle: { backgroundColor: c.ground },
            }}
          >
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="auth" options={{ headerShown: false }} />
            <Stack.Screen name="notifications" options={{ headerShown: false }} />
            <Stack.Screen name="events/[id]" options={{ title: 'Detail acara' }} />
            <Stack.Screen name="checkout/[id]" options={{ title: 'Pesan tiket' }} />
            <Stack.Screen name="tickets/[id]" options={{ title: 'Tiket saya' }} />
            <Stack.Screen name="payment" options={{ title: 'Pembayaran aman' }} />
            <Stack.Screen name="map/[id]" options={{ title: 'Denah lokasi' }} />
            <Stack.Screen name="communication" options={{ headerShown: false }} />
          </Stack>
        </DemoProvider>
      </AuthFeedbackProvider>
    </HeroProvider>
  );
}
