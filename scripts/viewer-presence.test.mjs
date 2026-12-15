import test from 'node:test';
import assert from 'node:assert/strict';
import { isViewerOnline, PRESENCE_TIMEOUT } from '../src/viewerPresence.js';

test('cached logins and expired or disconnected pages are offline', () => {
  const now = 1000000;
  for (const sessions of [null, {}, { a: { online: true } },
    { a: { online: false, lastSeen: now } },
    { a: { online: true, lastSeen: now - PRESENCE_TIMEOUT } },
    { a: { online: true, lastSeen: now + 60000 } }]) {
    assert.equal(isViewerOnline(sessions, now), false);
  }
});

test('one connected page keeps a viewer online across tabs or devices', () => {
  const now = 1000000;
  assert.equal(isViewerOnline({
    closed: { online: false, lastSeen: now },
    stale: { online: true, lastSeen: 1 },
    studying: { online: true, lastSeen: now - 20000 },
  }, now), true);
});
