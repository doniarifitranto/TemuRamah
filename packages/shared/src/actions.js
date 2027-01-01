import {
  orderTotal,
  validateNeeds,
  validateEvent,
  validateArea,
  validateSession,
} from './index.js';

export const demoId = () => crypto.randomUUID();

export function purchaseDemoTickets(
  state,
  eventId,
  quantity,
  perTicketNeeds,
  consent,
  now = new Date().toISOString(),
) {
  const event = state.events.find((item) => item.id === eventId);
  if (
    !event ||
    event.status !== 'Published' ||
    Date.parse(event.endsAt) <= Date.parse(now)
  )
    throw new Error('Acara ini tidak menerima pemesanan.');
  orderTotal(event.price, event.serviceFee, quantity);
  const sold = state.tickets.filter(
    (ticket) =>
      ticket.eventId === eventId &&
      !['Cancelled', 'Refunded'].includes(ticket.status),
  ).length;
  if (sold + quantity > event.capacity)
    throw new Error('Jumlah tiket melebihi kapasitas tersisa.');
  if (!Array.isArray(perTicketNeeds) || perTicketNeeds.length !== quantity)
    throw new Error('Lengkapi pilihan setiap tiket.');
  perTicketNeeds.forEach((needs) => {
    const error = validateNeeds(needs, consent);
    if (error) throw new Error(error);
  });
  const orderId = demoId('order');
  const year = new Date(now).getUTCFullYear();
  const maxNumber = state.tickets.reduce(
    (max, ticket) => Math.max(max, Number(ticket.code.split('-').at(-1)) || 0),
    0,
  );
  const tickets = Array.from({ length: quantity }, (_, index) => ({
    id: demoId('ticket'),
    code: `TR-${year}-${String(maxNumber + index + 1).padStart(6, '0')}`,
    eventId,
    orderId,
    userId: 'demo-visitor',
    status: 'Valid',
    usedAt: null,
    purchasedAt: now,
    ticketCategory: 'Regular',
  }));
  const requests = tickets.flatMap((ticket, index) =>
    perTicketNeeds[index].length
      ? [
          {
            id: demoId('request'),
            ticketId: ticket.id,
            needs: [...new Set(perTicketNeeds[index])],
            status: 'Received',
            createdAt: now,
            updatedAt: now,
            consentAt: now,
          },
        ]
      : [],
  );
  return {
    ...state,
    tickets: [...state.tickets, ...tickets],
    requests: [...state.requests, ...requests],
    updatedAt: now,
  };
}
export function saveDemoEvent(state, event) {
  const errors = validateEvent(event, state.areas, {
    publish: event.status === 'Published',
  });
  if (errors.length)
    throw new Error(errors.map((error) => error.message).join(' '));
  const old = state.events.find((item) => item.id === event.id);
  if (
    old &&
    old.price !== event.price &&
    state.tickets.some((ticket) => ticket.eventId === event.id)
  )
    throw new Error('Harga tidak dapat diubah setelah tiket terjual.');
  if (old && old.serviceFee !== event.serviceFee)
    throw new Error('Biaya layanan tidak dapat diubah.');
  return {
    ...state,
    areas: Array.isArray(event.facilityCatalog)
      ? state.areas.map((area) => area.eventId === event.id
        ? { ...area, facilities: (area.facilities || []).filter((id) => event.facilityCatalog.some((facility) => facility.id === id)) }
        : area)
      : state.areas,
    events: old
      ? state.events.map((item) => (item.id === event.id ? event : item))
      : [...state.events, event],
  };
}
export function saveDemoArea(state, area) {
  const error = validateArea(area);
  if (error) throw new Error(error);
  const previous = state.areas.find((item) => item.id === area.id);
  if (
    previous?.type === 'registration' &&
    area.type !== 'registration' &&
    state.events.some((event) => event.id === area.eventId && event.status === 'Published') &&
    !state.areas.some((item) => item.eventId === area.eventId && item.id !== area.id && item.type === 'registration')
  ) throw new Error('Acara terbit memerlukan setidaknya satu area Registrasi.');
  return {
    ...state,
    areas: state.areas.some((item) => item.id === area.id)
      ? state.areas.map((item) => (item.id === area.id ? area : item))
      : [...state.areas, area],
  };
}
export function deleteDemoArea(state, areaId) {
  if (state.sessions.some((session) => session.areaId === areaId))
    throw new Error(
      'Area dipakai oleh sesi. Pindahkan sesi ke area lain terlebih dahulu.',
    );
  const area = state.areas.find((item) => item.id === areaId);
  if (
    area?.type === 'registration' &&
    state.events.some(
      (event) => event.id === area.eventId && event.status === 'Published',
    ) &&
    state.areas.filter(
      (item) => item.eventId === area.eventId && item.type === 'registration',
    ).length === 1
  )
    throw new Error('Acara terbit memerlukan setidaknya satu area Registrasi.');
  return { ...state, areas: state.areas.filter((item) => item.id !== areaId) };
}
export function saveDemoSession(state, session, publish = false) {
  const event = state.events.find((item) => item.id === session.eventId);
  if (!event) throw new Error('Acara tidak ditemukan.');
  const error = validateSession(session, event, state.areas);
  if (error) throw new Error(error);
  const existing = state.sessions.some((item) => item.id === session.id);
  const changes = publish
    ? [
        ...state.changes,
        {
          id: demoId('change'),
          eventId: event.id,
          sessionId: session.id,
          message: `${existing ? 'Jadwal diperbarui' : 'Sesi baru ditambahkan'}: ${session.name}`,
          startsAt: session.startsAt,
          areaId: session.areaId,
          publishedAt: new Date().toISOString(),
        },
      ]
    : state.changes;
  return {
    ...state,
    sessions: state.sessions.some((item) => item.id === session.id)
      ? state.sessions.map((item) => (item.id === session.id ? session : item))
      : [...state.sessions, session],
    changes,
  };
}
