import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { AppState, Linking } from 'react-native';
import { loadData } from '@temuramah/shared/backend';
import { configured, supabase } from './supabase';
import { loadReminderSetting, saveReminderSetting, listenForReminderNotifications, reconcileReminders, syncPushRegistration, unregisterPushToken } from './reminders';

const Context = createContext(null);
const empty = { events: [], areas: [], sessions: [], tickets: [], orders: [], notifications: [], unreadCount: 0, requests: [], changes: [], wishlist: [], profileNeeds: [], updatedAt: new Date().toISOString() };
export function DemoProvider({ children }) {
  const [data, setData] = useState(configured ? null : empty);
  const [error, setError] = useState(configured ? '' : 'Supabase belum dikonfigurasi.');
  const [user, setUser] = useState(null);
  const [remindersEnabled, setRemindersEnabled] = useState(null);
  const [reminderError, setReminderError] = useState('');
  const userRef = useRef(null);
  const latest = useRef(empty);
  const reminderQueue = useRef(Promise.resolve());
  async function refresh(currentUser = userRef.current) {
    if (!supabase) return;
    try {
      const loaded = await loadData(supabase, currentUser ? 'visitor' : 'public');
      const visible = new Set(loaded.events.filter((event) => event.status === 'Published' || loaded.tickets.some((ticket) => ticket.eventId === event.id && ticket.userId === currentUser?.id)).map((event) => event.id));
      const { data: preference, error: preferenceError } = currentUser ? await supabase.from('visitor_preferences').select('*').eq('user_id', currentUser.id).maybeSingle() : { data: null };
      if (preferenceError) throw preferenceError;
      const { data: orders, error: ordersError } = currentUser ? await supabase.from('orders').select('id,event_id,status,created_at').eq('user_id', currentUser.id) : { data: [] };
      if (ordersError) throw ordersError;
      const { data: notifications, error: notificationsError } = currentUser ? await supabase.from('app_notifications').select('id,kind,event_id,reference_id,title,body,created_at,read_at').eq('user_id', currentUser.id).order('created_at', { ascending: false }).limit(100) : { data: [] };
      if (notificationsError) throw notificationsError;
      const { count: unreadCount, error: countError } = currentUser ? await supabase.from('app_notifications').select('id', { count: 'exact', head: true }).eq('user_id', currentUser.id).is('read_at', null) : { count: 0 };
      if (countError) throw countError;
      const next = { ...loaded, loadedForUser: currentUser?.id || null,
        events: loaded.events.filter((event) => visible.has(event.id)),
        areas: loaded.areas.filter((area) => visible.has(area.eventId)),
        sessions: loaded.sessions.filter((session) => visible.has(session.eventId)),
        tickets: loaded.tickets.filter((ticket) => ticket.userId === currentUser?.id),
        orders: orders || [],
        notifications: notifications || [], unreadCount: unreadCount || 0,
        requests: loaded.requests.filter((request) => loaded.tickets.some((ticket) => ticket.id === request.ticketId && ticket.userId === currentUser?.id)),
        wishlist: preference?.wishlist || [], profileNeeds: preference?.profile_needs || [],
      };
      if ((currentUser?.id || null) !== (userRef.current?.id || null)) return false;
      latest.current = next;
      setData(next);
      setError('');
      return true;
    } catch (problem) {
      if ((currentUser?.id || null) !== (userRef.current?.id || null)) return false;
      setError(problem.message);
      setData(latest.current.loadedForUser === (currentUser?.id || null) ? latest.current : { ...empty, loadedForUser: currentUser?.id || null });
      return false;
    }
  }
  useEffect(() => {
    if (!supabase) return;
    let active = true;
    async function acceptAuthLink(url) {
      if (!url?.startsWith('temuramah://auth')) return;
      const params = new URLSearchParams(url.split('#')[1] || url.split('?')[1] || '');
      const access_token = params.get('access_token'), refresh_token = params.get('refresh_token');
      if (access_token && refresh_token) {
        const { error: sessionError } = await supabase.auth.setSession({ access_token, refresh_token });
        if (sessionError) setError(sessionError.message);
      }
    }
    Linking.getInitialURL().then(acceptAuthLink);
    const link = Linking.addEventListener('url', ({ url }) => acceptAuthLink(url));
    supabase.auth.getUser().then(({ data: result }) => { if (active) { userRef.current = result.user; setUser(result.user); refresh(result.user); } });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      userRef.current = session?.user || null;
      setUser(session?.user || null);
      if (latest.current.loadedForUser !== (session?.user?.id || null)) setData(null);
      setTimeout(() => refresh(session?.user || null), 0);
    });
    const app = AppState.addEventListener('change', (state) => { if (state === 'active') refresh(); });
    return () => { active = false; listener.subscription.unsubscribe(); app.remove(); link.remove(); };
  }, []);
  useEffect(() => listenForReminderNotifications(() => refresh()), []);
  useEffect(() => {
    let active = true;
    setRemindersEnabled(null);
    if (!user?.id) {
      setRemindersEnabled(false);
      return () => { active = false; };
    }
    loadReminderSetting(user.id)
      .then((enabled) => { if (active) setRemindersEnabled(enabled); })
      .catch((problem) => { if (active) { setReminderError(problem.message); setRemindersEnabled(false); } });
    return () => { active = false; };
  }, [user?.id]);
  useEffect(() => {
    if (remindersEnabled === null || !data || data.loadedForUser !== (user?.id || null)) return;
    reminderQueue.current = reminderQueue.current
      .catch(() => {})
      .then(() => reconcileReminders(data, user?.id, remindersEnabled))
      .then(() => user?.id ? syncPushRegistration(supabase, remindersEnabled) : undefined)
      .then(() => setReminderError(''))
      .catch((problem) => setReminderError(problem.message));
  }, [data, user?.id, remindersEnabled]);
  async function setReminders(enabled) {
    if (!user) throw new Error('Masuk untuk mengatur pengingat acara.');
    await saveReminderSetting(user.id, enabled);
    setReminderError('');
    setRemindersEnabled(enabled);
  }
  async function releasePushToken() {
    if (user) {
      await reminderQueue.current.catch(() => {});
      await unregisterPushToken(supabase);
    }
  }
  async function update(change) {
    if (!user) throw new Error('Masuk untuk menyimpan preferensi.');
    const next = typeof change === 'function' ? change(latest.current) : change;
    const { error: problem } = await supabase.from('visitor_preferences').upsert({ user_id: user.id, wishlist: next.wishlist, profile_needs: next.profileNeeds });
    if (problem) throw problem;
    latest.current = { ...latest.current, wishlist: next.wishlist, profileNeeds: next.profileNeeds };
    setData(latest.current);
    return latest.current;
  }
  async function markNotificationRead(id) {
    if (!userRef.current) return;
    const ownerId = userRef.current.id;
    const readAt = new Date().toISOString();
    const { error: problem } = await supabase.from('app_notifications').update({ read_at: readAt }).eq('id', id).eq('user_id', ownerId).is('read_at', null);
    if (problem) throw problem;
    if (userRef.current?.id !== ownerId || latest.current.loadedForUser !== ownerId) return;
    const wasUnread = latest.current.notifications.some((item) => item.id === id && !item.read_at);
    latest.current = { ...latest.current, notifications: latest.current.notifications.map((item) => item.id === id ? { ...item, read_at: readAt } : item), unreadCount: Math.max(0, latest.current.unreadCount - (wasUnread ? 1 : 0)) };
    setData(latest.current);
  }
  async function markAllNotificationsRead() {
    if (!userRef.current) return;
    const ownerId = userRef.current.id;
    const readAt = new Date().toISOString();
    const { error: problem } = await supabase.from('app_notifications').update({ read_at: readAt }).eq('user_id', ownerId).is('read_at', null);
    if (problem) throw problem;
    if (userRef.current?.id !== ownerId || latest.current.loadedForUser !== ownerId) return;
    latest.current = { ...latest.current, notifications: latest.current.notifications.map((item) => ({ ...item, read_at: item.read_at || readAt })), unreadCount: 0 };
    setData(latest.current);
  }
  return <Context.Provider value={{ data, update, error, signedIn: Boolean(user), user, refresh, markNotificationRead, markAllNotificationsRead, configured, remindersEnabled: !!remindersEnabled, remindersReady: remindersEnabled !== null, reminderError, setReminders, releasePushToken }} >{children}</Context.Provider>;
}
export const useDemo = () => useContext(Context);
