import test from 'node:test';
import assert from 'node:assert/strict';
import { createDemoData } from '../src/demo.js';
import {
  purchaseDemoTickets,
  deleteDemoArea,
  saveDemoEvent,
  saveDemoArea,
  saveDemoSession,
} from '../src/actions.js';

test('demo purchase issues independent tickets and consented per-ticket requests', () => {
  const before = createDemoData();
  const after = purchaseDemoTickets(
    before,
    'ruang-bersama',
    2,
    [['text'], []],
    true,
    '2027-01-01T00:00:00Z',
  );
  assert.equal(after.tickets.length, before.tickets.length + 2);
  assert.equal(after.requests.length, before.requests.length + 1);
  assert.equal(
    new Set(after.tickets.map((ticket) => ticket.code)).size,
    after.tickets.length,
  );
  assert.equal(after.tickets.at(-1).orderId, after.tickets.at(-2).orderId);
  assert.equal(before.tickets.length, 8);
});
test('demo checkout rejects sold out events, nonpublished events, and absent consent', () => {
  const state = createDemoData();
  assert.throws(() =>
    purchaseDemoTickets(state, 'senja-inklusif', 1, [[]], false),
  );
  assert.throws(() =>
    purchaseDemoTickets(state, 'ruang-bersama', 1, [['text']], false),
  );
  state.events[0].capacity = 6;
  assert.throws(() =>
    purchaseDemoTickets(state, 'ruang-bersama', 1, [[]], false),
  );
});
test('areas used by sessions and the final published registration cannot be removed', () => {
  const state = createDemoData();
  assert.throws(() => deleteDemoArea(state, 'ruang-bersama-main'));
  assert.throws(() => deleteDemoArea(state, 'ruang-bersama-registration'));
});
test('sold ticket price cannot change', () => {
  const state = createDemoData();
  assert.throws(() => saveDemoEvent(state, { ...state.events[0], price: 1 }));
});
test('removing a facility clears only its map assignments for that event', () => {
  const state = createDemoData();
  const event = state.events[0];
  const next = saveDemoEvent(state, {
    ...event,
    facilityCatalog: [{ id: 'Meja informasi', name: 'Meja informasi', category: 'existing' }],
  });
  assert.deepEqual(next.areas.find((area) => area.id === 'ruang-bersama-registration').facilities, ['Meja informasi']);
  assert.deepEqual(next.areas.find((area) => area.id === 'cerita-kota-registration').facilities, state.areas.find((area) => area.id === 'cerita-kota-registration').facilities);
});

test('published registration cannot be removed by changing its type', () => {
  const state = createDemoData();
  const area = state.areas.find((item) => item.id === 'ruang-bersama-registration');
  assert.throws(() => saveDemoArea(state, { ...area, type: 'other' }));
});

test('publishing a new session announces its addition once', () => {
  const state = createDemoData();
  const session = { ...state.sessions[0], id: 'new-session', name: 'Sesi tambahan' };
  const saved = saveDemoSession(state, session, true);
  assert.equal(saved.changes.length, state.changes.length + 1);
  assert.equal(saved.changes.at(-1).message, 'Sesi baru ditambahkan: Sesi tambahan');
  assert.equal(saved.changes.at(-1).sessionId, session.id);
  assert.equal(saveDemoSession(saved, session, false).changes.length, saved.changes.length);
});
