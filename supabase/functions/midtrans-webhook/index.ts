import { createClient } from 'npm:@supabase/supabase-js@2';
import { paymentStatus } from '../_shared/payment-status.js';

function constantTimeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let difference = 0;
  for (let i = 0; i < a.length; i++) difference |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return difference === 0;
}
Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 });
  try {
    const notice = await req.json();
    const { order_id, status_code, gross_amount, signature_key, transaction_status, fraud_status } = notice;
    if (![order_id, status_code, gross_amount, signature_key].every((value) => typeof value === 'string')) {
      console.error('Midtrans notice missing string fields', { order_id: typeof order_id, status_code: typeof status_code, gross_amount: typeof gross_amount, signature_key: typeof signature_key });
      return new Response('Invalid notice', { status: 400 });
    }
    const secret = Deno.env.get('MIDTRANS_SIGNATURE_SECRET_KEY');
    if (!secret) throw new Error('Signature secret is missing');
    const bytes = new TextEncoder().encode(order_id + status_code + gross_amount + secret);
    const digest = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-512', bytes)), (byte) => byte.toString(16).padStart(2, '0')).join('');
    if (!constantTimeEqual(digest, signature_key.toLowerCase())) return new Response('Invalid signature', { status: 401 });
    const client = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const { data: order, error: readError } = await client.from('orders').select('id,amount').eq('id', order_id).single();
    if (readError || !order || Number(gross_amount) !== order.amount) {
      console.error('Midtrans notice order mismatch', { readError: readError?.message, found: Boolean(order), amountMatches: order ? Number(gross_amount) === order.amount : false });
      return new Response('Order mismatch', { status: 400 });
    }
    const nextStatus = paymentStatus({ status_code, transaction_status, fraud_status });
    if (nextStatus) {
      const { error } = await client.rpc('complete_checkout_order', { p_order_id: order_id, p_status: nextStatus });
      if (error) throw error;
    }
    return new Response('OK');
  } catch (error) { return new Response(error instanceof Error ? error.message : 'Webhook error', { status: 500 }); }
});
