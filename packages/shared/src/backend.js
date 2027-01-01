const eventFields = ['id', 'organizerId', 'name', 'description', 'startsAt', 'endsAt', 'timeZone', 'city', 'venueName', 'address', 'price', 'serviceFee', 'capacity', 'status', 'accessibility', 'facilityCatalog', 'category', 'ticketCategory', 'color', 'imageUrl', 'mapImageUrl'];
const areaFields = ['id', 'eventId', 'name', 'type', 'accessible', 'openingHours', 'facilities'];
const sessionFields = ['id', 'eventId', 'areaId', 'name', 'startsAt', 'endsAt'];
const ticketFields = ['id', 'code', 'orderId', 'eventId', 'userId', 'status', 'usedAt', 'createdAt'];
const requestFields = ['id', 'ticketId', 'needs', 'status', 'consentAt', 'createdAt', 'updatedAt', 'updatedBy'];
const changeFields = ['id', 'eventId', 'sessionId', 'message', 'startsAt', 'areaId', 'createdAt'];
const fields = { events: eventFields, areas: areaFields, sessions: sessionFields, tickets: ticketFields, requests: requestFields, changes: changeFields };
const table = { requests: 'accessibility_requests', changes: 'schedule_changes' };
const snake = (key) => key.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
export const tableFor = (key) => table[key] || key;
export function fromRow(kind, row) {
  const value = Object.fromEntries(fields[kind].map((key) => [key, row[snake(key)]]));
  if (kind === 'areas') value.geometry = { x: row.x, y: row.y, width: row.width, height: row.height };
  if (kind === 'tickets') { value.purchasedAt = row.created_at; value.ticketCategory = 'Regular'; }
  if (kind === 'changes') value.publishedAt = row.created_at;
  return value;
}
export function toRow(kind, value) {
  const row = Object.fromEntries(fields[kind].filter((key) => value[key] !== undefined && key !== 'id').map((key) => [snake(key), value[key]]));
  if (kind === 'areas') Object.assign(row, value.geometry);
  if (value.id) row.id = value.id;
  return row;
}
export async function loadData(client, scope = 'visitor') {
  const kinds = scope === 'public' ? ['events', 'areas', 'sessions'] : ['events', 'areas', 'sessions', 'tickets', 'requests', 'changes'];
  const result = await Promise.all(kinds.map(async (kind) => {
    const { data, error } = await client.from(tableFor(kind)).select('*');
    if (error) throw error;
    return [kind, data.map((row) => fromRow(kind, row))];
  }));
  return { events: [], areas: [], sessions: [], tickets: [], requests: [], changes: [], ...Object.fromEntries(result), wishlist: [], profileNeeds: [], updatedAt: new Date().toISOString() };
}
