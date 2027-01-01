import React, { useEffect } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BrandLockup } from '../src/brand-hero';
import { LoginPanel } from '../src/auth';
import { useDemo } from '../src/store';
import { useTheme } from '../src/ui';

export default function AuthScreen() {
  const c = useTheme();
  const { signedIn } = useDemo();
  const { next, id } = useLocalSearchParams();
  const fallback = next === 'checkout' && typeof id === 'string'
    ? `/checkout/${id}`
    : next === 'profile' ? '/(tabs)/profile' : next === 'notifications' ? '/notifications' : '/(tabs)/tickets';

  useEffect(() => {
    if (!signedIn) return;
    if (router.canGoBack()) router.back();
    else router.replace(fallback);
  }, [signedIn, fallback]);

  return <SafeAreaView edges={['top', 'bottom', 'left', 'right']} style={{ flex: 1, backgroundColor: c.ground }}>
    <StatusBar style="auto" />
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 24, paddingBottom: 28 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Kembali"
        onPress={() => router.canGoBack() ? router.back() : router.replace('/(tabs)/tickets')}
        style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center', marginTop: 6, marginLeft: -10 }}
      >
        <Ionicons name="arrow-back" size={23} color={c.ink} />
      </Pressable>
      <View style={{ alignItems: 'center', marginTop: 38, marginBottom: 24 }}>
        <BrandLockup />
      </View>
      <LoginPanel />
    </ScrollView>
  </SafeAreaView>;
}
