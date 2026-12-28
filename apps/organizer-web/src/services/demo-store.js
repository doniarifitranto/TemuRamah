'use client';
import { useEffect, useRef, useState } from 'react';
import { loadData, tableFor, toRow } from '@temuramah/shared/backend';
import { configured, supabase } from './supabase';

export function useDemoStore() {
  const [data, setData] = useState(null);
  const [storageError, setStorageError] = useState(configured ? '' : 'Supabase belum dikonfigurasi. Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY.');
  const [user, setUser] = useState(null);
  const pending = useRef(Promise.resolve());
  const latest = useRef(null);
  async function refresh(currentUser = user) {
    if (!currentUser || !supabase) { setData(null); return; }
    try {
      const loaded = await loadData(supabase, 'organizer');
      const ids = new Set(loaded.events.filter((event) => event.organizerId === currentUser.id).map((event) => event.id));
      const next = { ...loaded,
        events: loaded.events.filter((event) => ids.has(event.id)),
        areas: loaded.areas.filter((area) => ids.has(area.eventId)),
        sessions: loaded.sessions.filter((session) => ids.has(session.eventId)),
        tickets: loaded.tickets.filter((ticket) => ids.has(ticket.eventId)),
        changes: loaded.changes.filter((change) => ids.has(change.eventId)),
        requests: loaded.requests.filter((request) => loaded.tickets.some((ticket) => ticket.id === request.ticketId && ids.has(ticket.eventId))),
      };
      latest.current = next;
      setData(next);
      setStorageError('');
    } catch (error) { setStorageError(error.message); const empty = { events: [], areas: [], sessions: [], tickets: [], requests: [], changes: [] }; latest.current = empty; setData(empty); }
  }
  useEffect(() => {
    if (!supabase) return;
    let active = true;
    supabase.auth.getUser().then(({ data: result }) => { if (active) { setUser(result.user); if (result.user) refresh(result.user); } });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setUser(session?.user || null);
      if (!session) { latest.current = null; setData(null); }
      else setTimeout(() => refresh(session.user), 0);
    });
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, []);
  async function update(change) {
    const task = pending.current.then(async () => {
      const current = latest.current;
      if (!current || !user) throw new Error('Masuk terlebih dahulu.');
      const next = typeof change === 'function' ? change(current) : change;
      for (const kind of ['events', 'areas', 'sessions', 'changes', 'requests']) {
        const before = new Map(current[kind].map((item) => [item.id, item]));
        const after = new Map(next[kind].map((item) => [item.id, item]));
        for (const item of after.values()) {
          const previous = before.get(item.id);
          if (previous && JSON.stringify(previous) === JSON.stringify(item)) continue;
          if (kind === 'requests') {
            const { error } = await supabase.rpc('respond_to_request', { p_request_id: item.id, p_status: item.status });
            if (error) throw error;
          } else {
            const row = toRow(kind, item);
            if (kind === 'events' && !previous) row.organizer_id = user.id;
            if (kind === 'changes') row.created_by = user.id;
            const query = supabase.from(tableFor(kind));
            const { error } = kind === 'changes' || !previous ? await query.insert(row) : await query.update(row).eq('id', item.id);
            if (error) throw error;
          }
        }
        for (const id of before.keys()) if (!after.has(id) && ['areas', 'sessions'].includes(kind)) {
          const { error } = await supabase.from(tableFor(kind)).delete().eq('id', id);
          if (error) throw error;
        }
      }
      await refresh(user);
      return next;
    });
    pending.current = task.catch((error) => { setStorageError(error.message); });
    return task;
  }
  async function removeEvent(eventId) {
    const task = pending.current.then(async () => {
      if (!user) throw new Error('Masuk terlebih dahulu.');
      const { error } = await supabase.rpc('delete_organizer_event', { p_event_id: eventId });
      if (error) throw error;
      await refresh(user);

      let imageCleanupFailed = false;
      for (const bucketName of ['event-covers', 'venue-maps']) {
        try {
          const bucket = supabase.storage.from(bucketName);
          const paths = [];
          let offset = 0;
          while (true) {
            const { data: files, error: listError } = await bucket.list(eventId, { limit: 1000, offset });
            if (listError) throw listError;
            paths.push(...files.filter((file) => file.metadata).map((file) => `${eventId}/${file.name}`));
            if (files.length < 1000) break;
            offset += files.length;
          }
          for (let index = 0; index < paths.length; index += 1000) {
            const { error: removeError } = await bucket.remove(paths.slice(index, index + 1000));
            if (removeError) throw removeError;
          }
        } catch {
          imageCleanupFailed = true;
        }
      }
      return { imageCleanupFailed };
    });
    pending.current = task.catch((error) => { setStorageError(error.message); });
    return task;
  }
  return { data, update, removeEvent, storageError, user, refresh, configured };
}
