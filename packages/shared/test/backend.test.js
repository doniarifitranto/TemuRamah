import test from 'node:test';
import assert from 'node:assert/strict';
import { fromRow, toRow, loadData } from '../src/backend.js';

test('database conversion keeps event fields and area geometry', () => {
  const event = { id: 'id', organizerId: 'owner', startsAt: '2027-01-01', ticketCategory: 'Regular', accessibility: {}, facilityCatalog: [{ id: 'facility-1', name: 'Air minum', category: 'existing' }], mapImageUrl: 'https://example.com/venue-maps/id/plan.png' };
  const row = toRow('events', event);
  assert.equal(row.organizer_id, 'owner');
  assert.equal(row.ticket_category, 'Regular');
  assert.equal(row.map_image_url, event.mapImageUrl);
  assert.deepEqual(row.facility_catalog, event.facilityCatalog);
  assert.equal(fromRow('events', row).startsAt, event.startsAt);
  assert.equal(fromRow('events', row).mapImageUrl, event.mapImageUrl);
  assert.deepEqual(fromRow('events', row).facilityCatalog, event.facilityCatalog);
  const area = { id: 'area', eventId: 'id', name: 'A', geometry: { x: .1, y: .2, width: .3, height: .4 } };
  assert.deepEqual(fromRow('areas', toRow('areas', area)).geometry, area.geometry);
});

test('public load never queries private ticket or request tables', async () => {
  const read = [];
  const client = { from(table) { read.push(table); return { select: async () => ({ data: [], error: null }) }; } };
  const data = await loadData(client, 'public');
  assert.deepEqual(read, ['events', 'areas', 'sessions']);
  assert.deepEqual(data.tickets, []);
});
