import React, { useEffect } from 'react';
import { Pressable, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LoginPanel } from '../src/auth';
import { useDemo } from '../src/store';
import { Screen, Heading, Muted, useTheme, s } from '../src/ui';

export default function AuthScreen() {
  const { signedIn } = useDemo();
  const { next, id } = useLocalSearchParams();
  const c = useTheme();
  const fallback = next === 'checkout' && typeof id === 'string'
    ? `/checkout/${id}`
    : next === 'profile' ? '/(tabs)/profile' : '/(tabs)/tickets';

  useEffect(() => {
    if (!signedIn) return;
    if (router.canGoBack()) router.back();
    else router.replace(fallback);
  }, [signedIn, fallback]);

  return (
    <Screen top>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Kembali"
        onPress={() => router.canGoBack() ? router.back() : router.replace('/(tabs)/tickets')}
        style={[s.row, { minHeight: 48, alignSelf: 'flex-start', gap: 8 }]}
      >
        <View style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="arrow-back" size={24} color={c.ink} />
        </View>
        <Muted>Kembali</Muted>
      </Pressable>
      <Heading>Masuk ke TemuRamah</Heading>
      <Muted>Masuk untuk melihat tiket dan melanjutkan pemesanan.</Muted>
      <LoginPanel />
    </Screen>
  );
}
