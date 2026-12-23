import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACCESSIBILITY,
  orderTotal,
  validateEvent,
  validateArea,
  validateSession,
  validateNeeds,
  filterEvents,
  demoCheckIn,
} from '../src/index.js';

const event = {
  id: 'a',
  name: 'Ruang Bersama',
  description: 'Demo',
  city: 'Bandung',
  venueName: 'Gedung',
  address: 'Jalan Demo',
  timeZone: 'Asia/Jakarta',
  startsAt: '2027-01-20T03:00:00Z',
  endsAt: '2027-01-20T12:00:00Z',
  price: 100000,
  capacity: 100,
  status: 'Published',
  accessibility: Object.fromEntries(
    ACCESSIBILITY.map((feature) => [feature.id, { available: true, note: '' }]),
  ),
};
const area = {
  id: 'r',
  eventId: 'a',
  name: 'Registrasi',
  type: 'registration',
  geometry: { x: 0.1, y: 0.1, width: 0.2, height: 0.2 },
};
test('cost includes a fee per ticket and rejects invalid quantity', () => {
  assert.deepEqual(orderTotal(100000, 5000, 3), {
    subtotal: 300000,
    fee: 15000,
    total: 315000,
    quantity: 3,
  });
  for (const quantity of [0, 6, 1.5, NaN])
    assert.throws(() => orderTotal(100000, 5000, quantity));
});
test('publishing requires all six explicit answers and registration on this event', () => {
  assert.deepEqual(validateEvent(event, [area], { publish: true }), []);
  assert.ok(
    validateEvent({ ...event, accessibility: {} }, [area], { publish: true })
      .length === 6,
  );
  assert.equal(
    validateEvent(event, [{ ...area, eventId: 'b' }], { publish: true })[0]
      .field,
    'map',
  );
});
test('normalized area bounds and session ownership are checked', () => {
  assert.equal(validateArea(area), null);
  assert.ok(
    validateArea({
      ...area,
      geometry: { x: 0.9, y: 0.1, width: 0.2, height: 0.2 },
    }),
  );
  const session = {
    name: 'Pembukaan',
    startsAt: event.startsAt,
    endsAt: event.endsAt,
    areaId: 'r',
  };
  assert.equal(validateSession(session, event, [area]), null);
  assert.ok(validateSession({ ...session, areaId: 'unknown' }, event, [area]));
});
test('private needs are optional but require consent when selected', () => {
  assert.equal(validateNeeds([], false), null);
  assert.ok(validateNeeds(['text'], false));
  assert.equal(validateNeeds(['text'], true), null);
  assert.ok(validateNeeds(['unknown'], true));
});
test('event search combines all filters and excludes drafts', () => {
  assert.equal(
    filterEvents([event], {
      search: 'bandung',
      features: ['wheelchair', 'quiet'],
    }).length,
    1,
  );
  assert.equal(filterEvents([{ ...event, status: 'Draft' }]).length, 0);
  assert.equal(filterEvents([event], { date: '2027-01-20' }).length, 1);
  assert.equal(filterEvents([event], { city: 'Jakarta' }).length, 0);
});
test('check-in distinguishes offline, wrong event, revoked, first and repeat scans', () => {
  const ticket = { code: 'TR-2027-000001', eventId: 'a', status: 'Valid' };
  assert.equal(
    demoCheckIn([ticket], ticket.code, 'a', false).result,
    'Offline',
  );
  assert.equal(demoCheckIn([ticket], ticket.code, 'b').result, 'WrongEvent');
  assert.equal(demoCheckIn([ticket], 'bad', 'a').result, 'NotFound');
  const first = demoCheckIn([ticket], ticket.code, 'a');
  assert.equal(first.result, 'Valid');
  assert.equal(
    demoCheckIn([first.ticket], ticket.code, 'a').result,
    'AlreadyUsed',
  );
  for (const status of ['Cancelled', 'Refunded'])
    assert.equal(
      demoCheckIn([{ ...ticket, status }], ticket.code, 'a').result,
      status,
    );
  assert.equal(ticket.status, 'Valid');
});
