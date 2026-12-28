import test from 'node:test';
import assert from 'node:assert/strict';
import { groupTicketsByOrder } from '../src/ticket-groups.js';

test('one booking becomes one entry with both distinct tickets', () => {
  const now = Date.parse('2026-12-28T10:00:00Z');
  const events = [{ id: 'event', startsAt: '2026-12-29T10:00:00Z', endsAt: '2026-12-29T14:00:00Z' }];
  const tickets = [
    { id: 'second', orderId: 'order', eventId: 'event', code: 'TR-0002', status: 'Valid' },
    { id: 'first', orderId: 'order', eventId: 'event', code: 'TR-0001', status: 'Valid' },
  ];
  const groups = groupTicketsByOrder(tickets, events, now);
  assert.equal(groups.length, 1);
  assert.equal(groups[0].tickets.length, 2);
  assert.deepEqual(groups[0].tickets.map((ticket) => ticket.id), ['first', 'second']);
  assert.equal(groups[0].upcoming, true);
});

test('separate orders stay separate and a partly used booking stays upcoming', () => {
  const now = Date.parse('2026-12-28T10:00:00Z');
  const events = [{ id: 'event', startsAt: '2026-12-29T10:00:00Z', endsAt: '2026-12-29T14:00:00Z' }];
  const groups = groupTicketsByOrder([
    { id: 'a', orderId: 'first', eventId: 'event', code: 'TR-0001', status: 'Used' },
    { id: 'b', orderId: 'first', eventId: 'event', code: 'TR-0002', status: 'Valid' },
    { id: 'c', orderId: 'second', eventId: 'event', code: 'TR-0003', status: 'Used' },
  ], events, now);
  assert.equal(groups.length, 2);
  assert.equal(groups[0].upcoming, true);
  assert.equal(groups[1].upcoming, false);
});
