import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useDemo } from './store';
import { useTheme } from './ui';

export default function NotificationBell() {
  const c = useTheme();
  const { data, signedIn } = useDemo();
  const unread = signedIn ? data?.unreadCount || 0 : 0;
  return <Pressable
    accessibilityRole="button"
    accessibilityLabel={unread ? `Notifikasi, ${unread} belum dibaca` : 'Notifikasi'}
    onPress={() => router.push('/notifications')}
    style={{ width: 48, height: 48, borderRadius: 16, backgroundColor: c.accentSurface, alignItems: 'center', justifyContent: 'center' }}
  >
    <Ionicons name="notifications-outline" size={23} color={c.accent} accessible={false} />
    {unread > 0 && <View style={{ position: 'absolute', right: -3, top: -4, minWidth: 18, height: 18, paddingHorizontal: 4, borderRadius: 9, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: c.ground }}>
      <Text style={{ color: c.onAccent, fontSize: 10, fontWeight: '700' }}>{unread > 9 ? '9+' : unread}</Text>
    </View>}
  </Pressable>;
}
