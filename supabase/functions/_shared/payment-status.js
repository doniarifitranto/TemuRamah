export function paymentStatus({ status_code, transaction_status, fraud_status }) {
  if (status_code === '200' && ['settlement', 'capture'].includes(transaction_status) && (!fraud_status || fraud_status === 'accept')) return 'Paid';
  if (transaction_status === 'expire') return 'Expired';
  if (['cancel', 'deny', 'failure'].includes(transaction_status)) return 'Failed';
  return null;
}
