import test from 'node:test';
import assert from 'node:assert/strict';
import { paymentStatus } from '../../../supabase/functions/_shared/payment-status.js';

test('only settled or accepted captured payments with success code issue tickets', () => {
  assert.equal(paymentStatus({ status_code: '200', transaction_status: 'settlement' }), 'Paid');
  assert.equal(paymentStatus({ status_code: '200', transaction_status: 'capture', fraud_status: 'accept' }), 'Paid');
  assert.equal(paymentStatus({ status_code: '200', transaction_status: 'capture', fraud_status: 'challenge' }), null);
  assert.equal(paymentStatus({ status_code: '202', transaction_status: 'settlement' }), null);
  assert.equal(paymentStatus({ status_code: '200', transaction_status: 'expire' }), 'Expired');
});
