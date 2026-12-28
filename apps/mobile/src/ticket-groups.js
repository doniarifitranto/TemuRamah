export function groupTicketsByOrder(tickets, events, now = Date.now()) {
  const eventById = new Map(events.map((event) => [event.id, event]));
  const byOrder = new Map();

  for (const ticket of tickets) {
    const key = ticket.orderId || ticket.id;
    if (!byOrder.has(key)) byOrder.set(key, { id: key, event: eventById.get(ticket.eventId), tickets: [] });
    byOrder.get(key).tickets.push(ticket);
  }

  return [...byOrder.values()].map((group) => {
    group.tickets.sort((a, b) => a.code.localeCompare(b.code));
    return {
      ...group,
      upcoming: Date.parse(group.event?.endsAt) > now && group.tickets.some((ticket) => ticket.status === 'Valid'),
    };
  }).sort((a, b) => Date.parse(a.event?.startsAt) - Date.parse(b.event?.startsAt));
}
