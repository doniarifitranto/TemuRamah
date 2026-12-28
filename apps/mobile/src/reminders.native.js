import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState, Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import * as Notifications from 'expo-notifications';
import { buildReminderPlan, newFollowedChanges } from './reminder-plan';

const CHANNEL = 'event-reminders-v1';
const SOURCE = 'temuramah';
const settingKey = (userId) => `@temuramah:reminders:${userId}`;
const seenKey = (userId) => `@temuramah:seen-schedule-changes:${userId}`;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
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

export function listenForReminderNotifications() {
  const received = Notifications.addNotificationReceivedListener((notification) => {
    if (AppState.currentState === 'active' && notification.request.content.data?.source === SOURCE && notification.request.content.data?.kind === 'reminder') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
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
