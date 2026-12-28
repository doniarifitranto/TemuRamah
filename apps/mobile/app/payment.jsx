import React, { useRef } from 'react';
import { View, Platform } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { WebView } from 'react-native-webview';
import { Button, Notice } from '../src/ui';
import { PageHeader } from '../src/page-header';
import { useDemo } from '../src/store';

export default function Payment() {
  const { url } = useLocalSearchParams();
  const { refresh } = useDemo();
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
  return <View style={{ flex: 1 }}>
    <View style={{ paddingHorizontal: 20, paddingTop: 20, paddingBottom: 12 }}>
      <PageHeader title="Pembayaran aman" />
    </View>
    <Notice>Setelah menyelesaikan langkah di Midtrans, kembali ke tiket. Pembayaran yang masih diproses akan tampil sebagai menunggu konfirmasi.</Notice>
    <Button secondary onPress={backToTickets}>Kembali ke tiket dan periksa status</Button>
    {Platform.OS === 'web' ? <Button onPress={() => window.open(url, '_blank', 'noopener,noreferrer')}>Buka Midtrans Sandbox</Button> : <WebView style={{ flex: 1 }} source={{ uri: url }} startInLoadingState onShouldStartLoadWithRequest={(request) => {
      if (request.url.startsWith(finishUrl)) { backToTickets(); return false; }
      return true;
    }} />}
  </View>;
}
