import test from 'node:test';
import assert from 'node:assert/strict';
import { buildReminderPlan, newFollowedChanges } from '../src/reminder-plan.js';

test('reminds once per ticketed event and session, using their current times', () => {
  const now = Date.parse('2026-12-29T08:00:00Z');
  const data = {
    events: [
      { id: 'attending', name: 'Festival', status: 'Published', startsAt: '2026-12-29T10:00:00Z', endsAt: '2026-12-29T14:00:00Z' },
      { id: 'other', name: 'Other', status: 'Published', startsAt: '2026-12-29T10:00:00Z', endsAt: '2026-12-29T14:00:00Z' },
    ],
    tickets: [
      { eventId: 'attending', status: 'Valid' },
      { eventId: 'attending', status: 'Valid' },
      { eventId: 'other', status: 'Used' },
    ],
    sessions: [
      { id: 'opening', eventId: 'attending', name: 'Opening', startsAt: '2026-12-29T10:30:00Z' },
      { id: 'elsewhere', eventId: 'other', name: 'Other session', startsAt: '2026-12-29T10:30:00Z' },
    ],
  };

  assert.deepEqual(buildReminderPlan(data, now).map(({ key, fireAt }) => [key, fireAt]), [
    ['event:attending', Date.parse('2026-12-29T09:00:00Z')],
    ['session:opening', Date.parse('2026-12-29T10:20:00Z')],
  ]);
  data.sessions[0].startsAt = '2026-12-29T11:00:00Z';
  assert.equal(buildReminderPlan(data, now)[1].fireAt, Date.parse('2026-12-29T10:50:00Z'));
});

test('skips elapsed reminders and alerts only for newly changed followed events', () => {
  const now = Date.parse('2026-12-29T09:30:00Z');
  const data = {
    events: [{ id: 'attending', name: 'Festival', status: 'Published', startsAt: '2026-12-29T10:00:00Z', endsAt: '2026-12-29T14:00:00Z' }],
    tickets: [{ eventId: 'attending', status: 'Valid' }],
    sessions: [{ id: 'soon', eventId: 'attending', name: 'Soon', startsAt: '2026-12-29T09:35:00Z' }],
  };
  assert.deepEqual(buildReminderPlan(data, now), []);
  assert.deepEqual(newFollowedChanges(
    [{ id: 'old', eventId: 'attending' }, { id: 'new', eventId: 'attending' }, { id: 'other', eventId: 'other' }],
    new Set(['old']),
    new Set(['attending']),
  ).map((change) => change.id), ['new']);
});
