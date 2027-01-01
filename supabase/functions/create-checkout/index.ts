import { createClient } from 'npm:@supabase/supabase-js@2';

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const json = (body: unknown, status = 200) => Response.json(body, { status, headers: cors });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  let orderId: string | null = null;
  try {
    const token = req.headers.get('Authorization')?.replace(/^Bearer /, '');
    if (!token) return json({ error: 'Sign in required' }, 401);
    const client = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: `Bearer ${token}` } } });
    const { data: auth, error: authError } = await client.auth.getUser(token);
    if (authError || !auth.user) return json({ error: 'Invalid session' }, 401);
    const key = Deno.env.get('MIDTRANS_SERVER_KEY');
    if (!key) throw new Error('Midtrans Sandbox is not configured');
    const { eventId, quantity, needs, consent } = await req.json();
    const { data: order, error } = await client.rpc('create_checkout_order', { p_event_id: eventId, p_quantity: quantity, p_needs: needs, p_consent: consent });
    if (error) return json({ error: error.message }, 400);
    orderId = order.id;
    const payment = await fetch('https://app.sandbox.midtrans.com/snap/v1/transactions', {
      method: 'POST', headers: { 'Accept': 'application/json', 'Content-Type': 'application/json', 'Authorization': `Basic ${btoa(`${key}:`)}` },
      body: JSON.stringify({ transaction_details: { order_id: order.id, gross_amount: order.amount }, customer_details: { email: auth.user.email }, credit_card: { secure: true }, expiry: { unit: 'hour', duration: 24 }, callbacks: { finish: `${Deno.env.get('SUPABASE_URL')}/functions/v1/payment-return` } }),
    });
    if (!payment.ok) {
      const details = await payment.json().catch(() => ({}));
      console.error('Midtrans Sandbox rejected Snap transaction', { status: payment.status, errors: details.error_messages || details.error_message || [] });
      throw new Error('Payment session could not be created');
    }
    const snap = await payment.json();
    if (!snap.redirect_url) throw new Error('Payment URL was missing');
    try {
      const service = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
      const { error: pushError } = await service.rpc('queue_payment_ready_push', { p_order_id: order.id });
      if (pushError) console.error('Could not queue payment-ready notification', pushError);
    } catch (pushError) {
      console.error('Could not queue payment-ready notification', pushError);
    }
    return json({ orderId: order.id, redirectUrl: snap.redirect_url });
  } catch (error) {
    if (orderId) {
      const service = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
      await service.rpc('complete_checkout_order', { p_order_id: orderId, p_status: 'Failed' });
    }
    return json({ error: error instanceof Error ? error.message : 'Checkout failed' }, 500);
  }
});
