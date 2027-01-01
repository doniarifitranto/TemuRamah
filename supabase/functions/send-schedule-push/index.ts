import { createClient } from 'npm:@supabase/supabase-js@2';

const CHANNEL = 'event-reminders-v1';
const EXPO_ENDPOINT = 'https://exp.host/--/api/v2/push/send';
const json = (body: unknown, status = 200) => Response.json(body, { status });

Deno.serve(async (request) => {
  if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  try {
    const { jobId, claimToken } = await request.json();
    const validId = (id: unknown) => typeof id === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
    if (!validId(jobId) || !validId(claimToken)) return json({ error: 'Invalid dispatch request' }, 400);
    const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const { data: job, error: claimError } = await admin.rpc('claim_push_dispatch_job', {
      p_job_id: jobId, p_claim_token: claimToken,
    }).maybeSingle();
    if (claimError) throw claimError;
    if (!job) return json({ error: 'Dispatch unavailable' }, 404);
    const changeId = job.kind === 'schedule-change' ? job.reference_id : null;
    const orderId = ['payment-started', 'payment-success'].includes(job.kind) ? job.reference_id : null;
    if (!changeId && !orderId) throw new Error('Unknown dispatch kind');
    let eventId: string;
    let notification: { title: string; body: string; data: Record<string, string> };
    let tokens: string[];
    if (changeId) {
      const { data: change, error: changeError } = await admin.from('schedule_changes')
        .select('id,event_id,message').eq('id', changeId).single();
      if (changeError || !change) return json({ error: 'Schedule change not found' }, 404);
      eventId = change.event_id;
      notification = { title: '', body: change.message.slice(0, 240),
        data: { source: 'temuramah', kind: 'schedule-change', eventId, changeId } };
      const { data: recipients, error: recipientsError } = await admin.rpc('push_tokens_for_event', {
        p_event_id: eventId,
      });
      if (recipientsError) throw recipientsError;
      tokens = [...new Set((recipients || []).map((row: { token: string }) => row.token))];
    } else {
      const { data: order, error: orderError } = await admin.from('orders')
        .select('id,event_id,user_id,quantity,status').eq('id', orderId).single();
      if (orderError || !order) return json({ error: 'Order not found' }, 404);
      if (job.kind === 'payment-success' && order.status !== 'Paid') return json({ error: 'Order is not paid' }, 409);
      if (job.kind === 'payment-started' && order.status !== 'Pending') {
        const { error: acceptedError } = await admin.rpc('accept_push_dispatch_job', {
          p_job_id: jobId, p_claim_token: claimToken,
        });
        if (acceptedError) throw acceptedError;
        return json({ recipients: 0, accepted: 0, skipped: 'Order no longer pending' });
      }
      eventId = order.event_id;
      notification = { title: job.kind === 'payment-started' ? 'Pembayaran siap' : 'Pembayaran berhasil', body: '',
        data: { source: 'temuramah', kind: job.kind, eventId, orderId } };
      const { data: recipients, error: recipientsError } = await admin.from('push_tokens')
        .select('token').eq('user_id', order.user_id);
      if (recipientsError) throw recipientsError;
      tokens = [...new Set((recipients || []).map((row: { token: string }) => row.token))];
      notification.body = job.kind === 'payment-started'
        ? 'Selesaikan pembayaran untuk'
        : `${order.quantity} tiket siap digunakan untuk`;
    }
    const { data: event, error: eventError } = await admin.from('events')
      .select('name').eq('id', eventId).single();
    if (eventError || !event) throw eventError || new Error('Event not found');
    if (changeId) notification.title = `Pembaruan ${event.name}`;
    else notification.body = `${notification.body} ${event.name}.${job.kind === 'payment-started' ? '' : ' Buka Tiket saya.'}`;
    let accepted = 0;
    for (let offset = 0; offset < tokens.length; offset += 100) {
      const batch = tokens.slice(offset, offset + 100);
      const messages = batch.map((token) => ({
        to: token,
        title: notification.title,
        body: notification.body,
        channelId: CHANNEL,
        sound: 'default',
        priority: 'high',
        data: notification.data,
      }));
      let response: Response | undefined;
      let networkError: unknown;
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          response = await fetch(EXPO_ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify(messages),
          });
          if (response.ok || (response.status !== 429 && response.status < 500)) break;
        } catch (error) { networkError = error; }
        if (attempt < 2) await new Promise((resolve) => setTimeout(resolve, 500 * 2 ** attempt));
      }
      if (!response?.ok) throw networkError || new Error(`Expo push service returned ${response?.status || 'no response'}`);
      const result = await response.json();
      if (result.errors?.length) throw new Error('Expo rejected the push batch');
      const tickets = Array.isArray(result.data) ? result.data : [result.data];
      for (let i = 0; i < batch.length; i++) {
        const ticket = tickets[i];
        if (ticket?.status === 'ok') accepted++;
        if (ticket?.details?.error === 'DeviceNotRegistered') {
          const { error } = await admin.from('push_tokens').delete().eq('token', batch[i]);
          if (error) console.error('Could not remove invalid push token', error.message);
        } else if (ticket?.status === 'error') {
          console.error('Expo rejected push notification', ticket.details?.error || ticket.message);
        }
      }
      if (offset + 100 < tokens.length) await new Promise((resolve) => setTimeout(resolve, 200));
    }
    const { error: acceptedError } = await admin.rpc('accept_push_dispatch_job', {
      p_job_id: jobId, p_claim_token: claimToken,
    });
    if (acceptedError) throw acceptedError;
    return json({ recipients: tokens.length, accepted });
  } catch (error) {
    console.error('Schedule push failed', error);
    return json({ error: 'Schedule push failed' }, 500);
  }
});
