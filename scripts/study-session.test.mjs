import test from 'node:test';
import assert from 'node:assert/strict';
import { releaseExpiredDeviceSlot } from '../src/studySession.js';

const week = 7 * 24 * 60 * 60 * 1000;
const now = week * 2;

test('expired device slots are removed before claiming them with a different session ID', () => {
  assert.equal(releaseExpiredDeviceSlot({ sessionId: 'old', startedAt: now - week }, now), null);
  assert.equal(releaseExpiredDeviceSlot({ sessionId: 'old', startedAt: 0 }, now), null);
});

test('a concurrent renewal or claim prevents deletion of an active device slot', () => {
  assert.equal(releaseExpiredDeviceSlot({ sessionId: 'renewed', startedAt: now }, now), undefined);
  assert.equal(releaseExpiredDeviceSlot({ sessionId: 'recent', startedAt: now - week + 1 }, now), undefined);
});

test('an uncached initial null lets Firebase read and retry against the server slot', () => {
  assert.equal(releaseExpiredDeviceSlot(null, now), null);
  assert.equal(releaseExpiredDeviceSlot({ sessionId: 'expired-on-server', startedAt: 0 }, now), null);
  assert.equal(releaseExpiredDeviceSlot({ sessionId: 'active-on-server', startedAt: now }, now), undefined);
});
