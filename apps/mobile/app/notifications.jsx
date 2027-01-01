import React, { useState } from 'react';
import { FlatList, Pressable, RefreshControl, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PageHeader } from '../src/page-header';
import { useDemo } from '../src/store';
import { Button, Loading, Notice, useTheme } from '../src/ui';

const icons = {
  'schedule-change': 'calendar-outline',
  'payment-started': 'card-outline',
  'payment-success': 'checkmark-circle-outline',
};

function timeLabel(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(date);
}

export default function Notifications() {
  const c = useTheme();
  const { data, signedIn, refresh, markNotificationRead, markAllNotificationsRead } = useDemo();
  const [filter, setFilter] = useState('all');
  const [refreshing, setRefreshing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  if (!data) return <Loading top />;

  const notifications = signedIn ? data.notifications || [] : [];
  const visible = filter === 'unread' ? notifications.filter((item) => !item.read_at) : notifications;

  async function reload() {
    setRefreshing(true);
    const ok = await refresh();
    if (!ok) setMessage('Notifikasi belum dapat diperbarui. Coba lagi.');
    else setMessage('');
    setRefreshing(false);
  }

  async function openNotification(item) {
    try {
      if (!item.read_at) await markNotificationRead(item.id);
      setMessage('');
      if (item.kind === 'schedule-change' && item.event_id) router.push(`/events/${item.event_id}`);
      else router.push('/(tabs)/tickets');
    } catch {
      setMessage('Notifikasi belum dapat ditandai dibaca. Coba lagi.');
    }
  }

  async function markAll() {
    if (busy) return;
    setBusy(true);
    try { await markAllNotificationsRead(); setMessage(''); }
    catch { setMessage('Notifikasi belum dapat ditandai dibaca. Coba lagi.'); }
    finally { setBusy(false); }
  }

  return <SafeAreaView edges={['top', 'bottom', 'left', 'right']} style={{ flex: 1, backgroundColor: c.ground }}>
    <StatusBar style="auto" />
    <FlatList
      data={visible}
      keyExtractor={(item) => item.id}
      contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 36, gap: 10, flexGrow: 1 }}
      refreshControl={signedIn ? <RefreshControl refreshing={refreshing} onRefresh={reload} colors={[c.accent]} tintColor={c.accent} /> : undefined}
      ListHeaderComponent={<View style={{ gap: 20, marginBottom: 12 }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Kembali" onPress={() => router.canGoBack() ? router.back() : router.replace('/(tabs)')} style={{ width: 48, height: 48, justifyContent: 'center' }}>
          <Ionicons name="arrow-back" size={24} color={c.ink} accessible={false} />
        </Pressable>
        <PageHeader title="Notifikasi" subtitle="Pembaruan acara dan pembayaran Anda." />
        {!!message && <Notice error>{message}</Notice>}
        {signedIn && <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
          {[
            ['all', 'Semua'],
            ['unread', `Belum dibaca${data.unreadCount ? ` (${data.unreadCount})` : ''}`],
          ].map(([value, label]) => <Pressable key={value} accessibilityRole="button" accessibilityState={{ selected: filter === value }} onPress={() => setFilter(value)} style={{ minHeight: 44, paddingHorizontal: 15, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: filter === value ? c.accentSurface : c.surface, borderWidth: 1, borderColor: filter === value ? c.accent : c.line }}>
            <Text style={{ color: filter === value ? c.accent : c.muted, fontSize: 13, fontWeight: '700' }}>{label}</Text>
          </Pressable>)}
          {!!data.unreadCount && <Pressable accessibilityRole="button" accessibilityLabel="Tandai semua dibaca" disabled={busy} onPress={markAll} style={{ marginLeft: 'auto', minHeight: 44, justifyContent: 'center' }}>
            <Text style={{ color: c.accent, fontSize: 13, fontWeight: '700' }}>Tandai semua</Text>
          </Pressable>}
        </View>}
      </View>}
      ListEmptyComponent={<View style={{ flex: 1, minHeight: 250, alignItems: 'center', justifyContent: 'center', gap: 12, paddingHorizontal: 20 }}>
        <Ionicons name={signedIn ? 'notifications-outline' : 'person-outline'} size={42} color={c.muted} accessible={false} />
        <Text style={{ color: c.ink, fontSize: 19, fontWeight: '700', textAlign: 'center' }}>{signedIn ? filter === 'unread' ? 'Semua sudah dibaca' : 'Belum ada notifikasi' : 'Masuk untuk melihat notifikasi'}</Text>
        <Text style={{ color: c.muted, fontSize: 14, lineHeight: 21, textAlign: 'center' }}>{signedIn ? 'Pembaruan acara dan pembayaran akan muncul di sini.' : 'Notifikasi akun tersedia setelah Anda masuk.'}</Text>
        {!signedIn && <Button onPress={() => router.push({ pathname: '/auth', params: { next: 'notifications' } })}>Masuk atau daftar</Button>}
      </View>}
      renderItem={({ item }) => <Pressable accessibilityRole="button" accessibilityLabel={`${item.read_at ? '' : 'Belum dibaca. '}${item.title}. ${item.body}`} onPress={() => openNotification(item)} style={{ minHeight: 104, flexDirection: 'row', gap: 13, padding: 16, borderRadius: 18, backgroundColor: c.surface, borderWidth: 1, borderColor: item.read_at ? c.line : c.accent }}>
        <View style={{ width: 42, height: 42, borderRadius: 13, backgroundColor: c.accentSurface, alignItems: 'center', justifyContent: 'center' }}><Ionicons name={icons[item.kind] || 'notifications-outline'} size={21} color={c.accent} accessible={false} /></View>
        <View style={{ flex: 1, gap: 5 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><Text style={{ flex: 1, color: c.ink, fontSize: 15, fontWeight: '700' }}>{item.title}</Text>{!item.read_at && <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: c.accent }} />}</View>
          <Text style={{ color: c.muted, fontSize: 13, lineHeight: 19 }} numberOfLines={3}>{item.body}</Text>
          <Text style={{ color: c.muted, fontSize: 11, marginTop: 3 }}>{timeLabel(item.created_at)}</Text>
        </View>
      </Pressable>}
    />
  </SafeAreaView>;
}
