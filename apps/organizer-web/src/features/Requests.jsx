import { useState } from 'react';
import { NEEDS, REQUEST_STATUS, eventDate } from '@temuramah/shared';
import { Badge, Empty } from '../components/common';
import { Button } from '../components/ui/button';
import { ShieldCheck, Check, X } from 'lucide-react';
export default function Requests({ eventId, data, commit }) {
  const [status, setStatus] = useState('all');
  const [need, setNeed] = useState('all');
  const tickets = data.tickets.filter((ticket) => ticket.eventId === eventId);
  const requests = data.requests
    .filter(
      (request) =>
        tickets.some((ticket) => ticket.id === request.ticketId) &&
        (status === 'all' || request.status === status) &&
        (need === 'all' || request.needs.includes(need)),
    )
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  function respond(id, next) {
    commit(
      {
        ...data,
        requests: data.requests.map((request) =>
          request.id === id
            ? {
                ...request,
                status: next,
                updatedAt: new Date().toISOString(),
                updatedBy: null,
              }
            : request,
        ),
      },
      'Status permintaan diperbarui.',
    );
  }
  return (
    <section className="panel">
      <div className="notice">
        <ShieldCheck size={20} />
        <span>
          Kebutuhan hanya untuk persiapan acara ini. Akses dibatasi pada penyelenggara acara.
        </span>
      </div>
      <div className="toolbar">
        <select
          aria-label="Filter status permintaan"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="all">Semua status</option>
          {Object.entries(REQUEST_STATUS).map(([value, label]) => (
            <option value={value} key={value}>
              {label}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter kebutuhan"
          value={need}
          onChange={(e) => setNeed(e.target.value)}
        >
          <option value="all">Semua kebutuhan</option>
          {NEEDS.map((item) => (
            <option value={item.id} key={item.id}>
              {item.label}
            </option>
          ))}
        </select>
        <span>{requests.length} permintaan</span>
      </div>
      {!requests.length ? (
        <Empty title="Tidak ada permintaan">
          Permintaan yang sesuai filter akan muncul di sini.
        </Empty>
      ) : (
        requests.map((request) => (
          <article className="request-row" key={request.id}>
            <div>
              <strong>
                {tickets.find((ticket) => ticket.id === request.ticketId)?.code}
              </strong>
              <small>Diajukan {eventDate(request.createdAt)}</small>
              <div className="need-list">
                {request.needs.map((id) => (
                  <span key={id}>
                    {NEEDS.find((item) => item.id === id)?.label}
                  </span>
                ))}
              </div>
            </div>
            <div className="request-actions">
              <Badge status={request.status} />
              <div>
                <Button
                  size="small"
                  variant="outline"
                  disabled={request.status === 'Confirmed'}
                  onClick={() => respond(request.id, 'Confirmed')}
                >
                  <Check size={16} />
                  Konfirmasi
                </Button>
                <Button
                  size="small"
                  variant="ghost"
                  disabled={request.status === "Can't accommodate"}
                  onClick={() => {
                    if (
                      window.confirm('Tandai kebutuhan belum dapat dipenuhi?')
                    )
                      respond(request.id, "Can't accommodate");
                  }}
                >
                  <X size={16} />
                  Belum dapat dipenuhi
                </Button>
              </div>
            </div>
          </article>
        ))
      )}
    </section>
  );
}
