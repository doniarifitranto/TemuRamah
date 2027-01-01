import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState, Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import { buildReminderPlan, newFollowedChanges } from './reminder-plan';

const CHANNEL = 'event-reminders-v1';
const SOURCE = 'temuramah';
const settingKey = (userId) => `@temuramah:reminders:${userId}`;
const seenKey = (userId) => `@temuramah:seen-schedule-changes:${userId}`;
const pushTokenKey = '@temuramah:expo-push-token';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

async function ensureChannel() {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL, {
    name: 'Pengingat acara',
    importance: Notifications.AndroidImportance.HIGH,
    enableVibrate: true,
    vibrationPattern: [0, 180, 100, 180],
  });
}

async function notificationsAllowed() {
  const settings = await Notifications.getPermissionsAsync();
  return settings.granted || settings.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL;
}

export async function loadReminderSetting(userId) {
  return (await AsyncStorage.getItem(settingKey(userId))) === 'true';
}

export async function saveReminderSetting(userId, enabled) {
  if (enabled) {
    await ensureChannel();
    if (!await notificationsAllowed()) {
      const result = await Notifications.requestPermissionsAsync();
      if (!result.granted && result.ios?.status !== Notifications.IosAuthorizationStatus.PROVISIONAL) {
        throw new Error('Izin notifikasi belum diberikan. Aktifkan notifikasi TemuRamah di pengaturan perangkat.');
      }
    }
  }
  await AsyncStorage.setItem(settingKey(userId), String(enabled));
}

export async function unregisterPushToken(client) {
  const token = await AsyncStorage.getItem(pushTokenKey);
  if (!token) return;
  const { error } = await client.rpc('unregister_push_token', { p_token: token });
  if (error) throw error;
  await AsyncStorage.removeItem(pushTokenKey);
}

export async function syncPushRegistration(client, enabled) {
  if (!enabled) return unregisterPushToken(client);
  // The current iOS build has APNs disabled; keep its local reminders working
  // without attempting remote registration until iOS credentials are set up.
  if (Platform.OS === 'ios') return;
  await ensureChannel();
  if (!await notificationsAllowed()) return;
  const projectId = Constants.easConfig?.projectId || Constants.expoConfig?.extra?.eas?.projectId;
  if (!projectId) throw new Error('ID proyek Expo belum dikonfigurasi untuk push notification.');
  const token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
  const previousToken = await AsyncStorage.getItem(pushTokenKey);
  const { error } = await client.rpc('register_push_token', { p_token: token, p_platform: Platform.OS });
  if (error) throw error;
  await AsyncStorage.setItem(pushTokenKey, token);
  if (previousToken && previousToken !== token) {
    const { error: oldTokenError } = await client.rpc('unregister_push_token', { p_token: previousToken });
    if (oldTokenError) throw oldTokenError;
  }
}

export function listenForReminderNotifications(onReceived) {
  const received = Notifications.addNotificationReceivedListener((notification) => {
    if (AppState.currentState === 'active' && notification.request.content.data?.source === SOURCE && ['reminder', 'schedule-change', 'payment-started', 'payment-success'].includes(notification.request.content.data?.kind)) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
      onReceived?.();
    }
  });
  return () => received.remove();
}

async function notifyNewChanges(data, userId, enabled) {
  const ids = data.changes.map((change) => change.id);
  const stored = await AsyncStorage.getItem(seenKey(userId));
  if (stored === null) {
    await AsyncStorage.setItem(seenKey(userId), JSON.stringify(ids));
    return;
  }
  let seen;
  try { seen = new Set(JSON.parse(stored)); }
  catch { seen = new Set(ids); }
  const followed = new Set([
    ...data.tickets.map((ticket) => ticket.eventId),
    ...data.wishlist,
  ]);
  const changes = newFollowedChanges(data.changes, seen, followed);
  if (enabled && changes.length && AppState.currentState !== 'active') return;
  await AsyncStorage.setItem(seenKey(userId), JSON.stringify(ids));
  if (!enabled || !changes.length || !await notificationsAllowed()) return;
  // Registered devices receive schedule changes from the server, including
  // while the app is closed. Avoid a second local alert when they next refresh.
  if (await AsyncStorage.getItem(pushTokenKey)) return;
  const latest = [...changes].sort((a, b) => Date.parse(a.publishedAt) - Date.parse(b.publishedAt)).at(-1);
  const event = data.events.find((item) => item.id === latest.eventId);
  await Notifications.scheduleNotificationAsync({
    content: {
      title: changes.length === 1 ? `Pembaruan ${event?.name || 'acara'}` : `${changes.length} pembaruan acara`,
      body: changes.length === 1 ? latest.message : 'Buka aplikasi untuk melihat perubahan jadwal terbaru.',
      data: { source: SOURCE, kind: 'schedule-change', eventId: latest.eventId },
    },
    trigger: null,
  });
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
}

async function syncScheduledReminders(data, userId, enabled) {
  const existing = (await Notifications.getAllScheduledNotificationsAsync())
    .filter((item) => item.content.data?.source === SOURCE && item.content.data?.kind === 'reminder');
  const allowed = enabled && userId && await notificationsAllowed();
  if (allowed) await ensureChannel();
  const desired = allowed ? buildReminderPlan(data) : [];
  const wanted = new Map(desired.map((item) => [`${userId}:${item.key}`, item]));
  const kept = new Set();

  for (const item of existing) {
    const key = item.content.data.key;
    const match = wanted.get(key);
    if (!match || Number(item.content.data.fireAt) !== match.fireAt || kept.has(key)) {
      await Notifications.cancelScheduledNotificationAsync(item.identifier);
    } else {
      kept.add(key);
    }
  }
  for (const [key, item] of wanted) {
    if (kept.has(key)) continue;
    await Notifications.scheduleNotificationAsync({
      content: {
        title: item.title,
        body: item.body,
        data: { source: SOURCE, kind: 'reminder', key, fireAt: item.fireAt, eventId: item.eventId },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: new Date(item.fireAt),
        channelId: Platform.OS === 'android' ? CHANNEL : undefined,
      },
    });
  }
}

export async function reconcileReminders(data, userId, enabled) {
  if (userId && data) await notifyNewChanges(data, userId, enabled);
  await syncScheduledReminders(data, userId, enabled);
}
