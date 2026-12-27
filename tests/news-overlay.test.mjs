import test from 'node:test';
import assert from 'node:assert/strict';
import { applyOverlay, loadOverlay } from '../scripts/news-overlay.mjs';

const post = (id, day, extra = {}) => ({ id, publishedAt: `2026-12-${day}T00:00:00Z`, ...extra });

test('deleted posts are removed, edited and own posts come from the website', () => {
  const result = applyOverlay([post('a', 10), post('b', 11, { gallery: ['x'] }), post('c', 12)],
    { suppressedIds: ['a', 'b', 'own'], posts: [post('b', 11, { title: 'neu' }), post('own', 13)] });
  assert.deepEqual(result.map(p => p.id), ['own', 'c', 'b']);
  assert.deepEqual(result[2], post('b', 11, { title: 'neu', gallery: ['x'] }));
});

test('running twice changes nothing', () => {
  const overlay = { suppressedIds: ['a', 'b'], posts: [post('b', 11)] };
  const once = applyOverlay([post('a', 10), post('b', 11)], overlay);
  assert.equal(JSON.stringify(applyOverlay(once, overlay)), JSON.stringify(once));
});

test('a failing worker stops the sync', async () => {
  await assert.rejects(loadOverlay(async () => ({ status: 500, ok: false })));
  assert.throws(() => applyOverlay([], {}));
});
