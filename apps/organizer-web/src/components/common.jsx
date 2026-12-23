import { Check, Circle, Clock, XCircle, CalendarDays } from 'lucide-react';
import { EVENT_STATUS, REQUEST_STATUS, TICKET_STATUS } from '@temuramah/shared';
export function Badge({ status }) {
  const good = ['Published', 'Valid', 'Confirmed'].includes(status);
  const bad = ['Cancelled', 'Refunded', "Can't accommodate"].includes(status);
  const Icon = good
    ? Check
    : bad
      ? XCircle
      : status === 'Draft'
        ? Circle
        : Clock;
  return (
    <span className={`badge ${good ? 'good' : bad ? 'bad' : 'waiting'}`}>
      <Icon size={13} />
      {EVENT_STATUS[status] ||
        REQUEST_STATUS[status] ||
        TICKET_STATUS[status] ||
        status}
    </span>
  );
}
export function Field({ label, children, hint }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}
export function Empty({ title = 'Belum ada data', children }) {
  return (
    <div className="empty">
      <CalendarDays size={32} />
      <h3>{title}</h3>
      <p>{children || 'Data akan muncul di sini setelah ditambahkan.'}</p>
    </div>
  );
}
export function PageHeading({ title, children, action }) {
  return (
    <header className="page-heading">
      <div>
        <h1>{title}</h1>
        <p>{children}</p>
      </div>
      {action}
    </header>
  );
}
