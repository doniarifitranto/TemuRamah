import React, { useRef } from 'react';
import { View, Platform } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { WebView } from 'react-native-webview';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Muted, Notice, useTheme } from '../src/ui';
import { useDemo } from '../src/store';

export default function Payment() {
  const { url } = useLocalSearchParams();
  const { refresh } = useDemo();
  const c = useTheme();
  const returning = useRef(false);
  const finishUrl = `${process.env.EXPO_PUBLIC_SUPABASE_URL}/functions/v1/payment-return`;
  function backToTickets() {
    if (returning.current) return;
    returning.current = true;
    router.replace('/(tabs)/tickets');
    refresh();
  }
  const valid = typeof url === 'string' && url.startsWith('https://app.sandbox.midtrans.com/');
  if (!valid) return <Notice error>Alamat pembayaran tidak valid.</Notice>;
  return <SafeAreaView edges={['bottom', 'left', 'right']} style={{ flex: 1, backgroundColor: '#fff' }}>
    <View style={{ paddingHorizontal: 16, paddingVertical: 10, gap: 8, backgroundColor: c.ground }}>
      <Muted style={{ fontSize: 12, lineHeight: 17 }}>Selesaikan pembayaran di Midtrans. Tiket muncul setelah pembayaran dikonfirmasi.</Muted>
      <Button secondary onPress={backToTickets}>Kembali ke tiket dan periksa status</Button>
    </View>
    {Platform.OS === 'web' ? <Button onPress={() => window.open(url, '_blank', 'noopener,noreferrer')}>Buka Midtrans Sandbox</Button> : <WebView style={{ flex: 1, backgroundColor: '#fff' }} source={{ uri: url }} startInLoadingState onNavigationStateChange={(navigation) => {
      if (navigation.url.startsWith(finishUrl)) backToTickets();
    }} onShouldStartLoadWithRequest={(request) => {
      if (request.url.startsWith(finishUrl)) { backToTickets(); return false; }
      return true;
    }} />}
  </SafeAreaView>;
}
