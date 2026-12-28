const HOUR = 60 * 60 * 1000;
const MINUTE = 60 * 1000;

export function buildReminderPlan(data, now = Date.now()) {
  const ticketedEvents = new Set(
    data.tickets.filter((ticket) => ticket.status === 'Valid').map((ticket) => ticket.eventId),
  );
  const reminders = [];

  for (const event of data.events) {
    if (!ticketedEvents.has(event.id) || event.status !== 'Published' || Date.parse(event.endsAt) <= now) continue;
    const eventReminderAt = Date.parse(event.startsAt) - HOUR;
    if (eventReminderAt > now) reminders.push({
      key: `event:${event.id}`,
      fireAt: eventReminderAt,
      title: `${event.name} segera dimulai`,
      body: 'Acara dimulai dalam 1 jam. Siapkan tiket dan rencana perjalanan Anda.',
      eventId: event.id,
    });

    for (const session of data.sessions) {
      if (session.eventId !== event.id) continue;
      const sessionReminderAt = Date.parse(session.startsAt) - 10 * MINUTE;
      if (sessionReminderAt <= now || Date.parse(session.startsAt) > Date.parse(event.endsAt)) continue;
      reminders.push({
        key: `session:${session.id}`,
        fireAt: sessionReminderAt,
        title: `${session.name} segera dimulai`,
        body: `${event.name} · sesi dimulai dalam 10 menit.`,
        eventId: event.id,
      });
    }
  }

  return reminders.sort((a, b) => a.fireAt - b.fireAt).slice(0, 48);
}

export function newFollowedChanges(changes, seenIds, followedEventIds) {
  return changes.filter((change) => !seenIds.has(change.id) && followedEventIds.has(change.eventId));
}
