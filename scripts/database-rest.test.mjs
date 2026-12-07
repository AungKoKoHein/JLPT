import test from 'node:test';
import assert from 'node:assert/strict';
import { createRestDatabase } from '../src/databaseRest.js';

const make = request => createRestDatabase({ baseURL: 'https://example.test', getToken: async () => 'test-token', request });
const json = (value, status = 200, etag) => new Response(JSON.stringify(value), { status, headers: etag ? { etag } : {} });

test('same-origin fallback keeps tokens out of URLs and preserves conditional writes', async () => {
  const calls = [];
  const db = createRestDatabase({ baseURL: 'https://example.test', getToken: async () => 'test-token', relayURL: '/api/study-database', request: async (url, options) => {
    assert.equal(url, '/api/study-database');
    assert.equal(options.headers.Authorization, 'Bearer test-token');
    const body = JSON.parse(options.body);
    calls.push(body);
    return body.method === 'GET' ? json(null, 200, 'v1') : json({ sessionId: 'mine' });
  } });
  assert.equal((await db.transaction('practiceSessions/me/slots/0', () => ({ sessionId: 'mine' }))).committed, true);
  assert.equal(calls[0].requestETag, true);
  assert.equal(calls[1].etag, 'v1');
});

test('HTTPS reads authenticate against the configured database and never use a shard host', async () => {
  const db = make(async (url, options) => {
    const parsed = new URL(url);
    assert.equal(parsed.origin, 'https://example.test');
    assert.equal(parsed.pathname, '/practiceUsers/me.json');
    assert.equal(parsed.searchParams.get('auth'), 'test-token');
    assert.equal(options.cache, 'no-store');
    return json({ active: true });
  });
  assert.deepEqual((await db.get('practiceUsers/me')).val(), { active: true });
});

test('missing authentication fails closed before sending any request', async () => {
  const db = createRestDatabase({ baseURL: 'https://example.test', getToken: async () => null, request: () => assert.fail('anonymous request') });
  await assert.rejects(db.get('practiceUsers/me'), { code: 'PERMISSION_DENIED' });
});

test('permission errors do not become successful snapshots or unconditional writes', async () => {
  const db = make(async () => json({ error: 'Permission denied' }, 401));
  await assert.rejects(db.get('practiceUsers/me'), { code: 'PERMISSION_DENIED' });
  await assert.rejects(db.transaction('slots/0', () => ({})), { code: 'PERMISSION_DENIED' });
});

test('a concurrent device claim is re-read and cannot be overwritten', async () => {
  let step = 0;
  const db = make(async (url, options) => {
    step++;
    if (step === 1) return json(null, 200, 'empty-version');
    if (step === 2) {
      assert.equal(options.method, 'PUT');
      assert.equal(options.headers['if-match'], 'empty-version');
      return json({ sessionId: 'other-device' }, 412);
    }
    assert.equal(options.method, 'GET');
    return json({ sessionId: 'other-device' }, 200, 'claimed-version');
  });
  const result = await db.transaction('slots/0', current => current ? undefined : { sessionId: 'mine' });
  assert.equal(result.committed, false);
  assert.equal(result.snapshot.val().sessionId, 'other-device');
  assert.equal(step, 3);
});

test('successful transactions use the fetched version and return the server value', async () => {
  let step = 0;
  const db = make(async (url, options) => {
    if (++step === 1) return json({ revision: 1 }, 200, 'v1');
    assert.equal(options.headers['if-match'], 'v1');
    assert.deepEqual(JSON.parse(options.body), { revision: 2 });
    return json({ revision: 2 });
  });
  const result = await db.transaction('content', value => ({ revision: value.revision + 1 }));
  assert.equal(result.committed, true);
  assert.deepEqual(result.snapshot.val(), { revision: 2 });
});

test('missing transaction versions prevent writes', async () => {
  let calls = 0;
  const db = make(async () => { calls++; return json(null); });
  await assert.rejects(db.transaction('slots/0', () => ({})), /No changes were saved/);
  assert.equal(calls, 1);
});

test('transport failures produce an actionable error without exposing request credentials', async () => {
  const db = make(async () => { throw new TypeError('fetch failed'); });
  await assert.rejects(db.get('content'), error => error.code === 'database/network-error' && !error.message.includes('test-token'));
});
