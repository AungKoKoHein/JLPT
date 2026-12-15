import test from 'node:test';
import assert from 'node:assert/strict';
import { createStudyDatabaseHandler } from '../server/studyDatabase.js';

function response() {
  return { headers: {}, statusCode: 200, setHeader(key, value) { this.headers[key] = value; }, status(value) { this.statusCode = value; return this; }, json(value) { this.body = value; return this; } };
}
const request = body => ({ method: 'POST', headers: { authorization: 'Bearer test-token' }, body });

test('missing authentication and unsupported methods never reach Firebase', async () => {
  const handler = createStudyDatabaseHandler({ request: () => assert.fail('unexpected database request') });
  const unauth = response();
  await handler({ method: 'POST', headers: {}, body: {} }, unauth);
  assert.equal(unauth.statusCode, 401);
  const wrongMethod = response();
  await handler({ method: 'GET', headers: {} }, wrongMethod);
  assert.equal(wrongMethod.statusCode, 405);
});

test('path traversal, arbitrary URLs, root access and header injection are rejected', async () => {
  const handler = createStudyDatabaseHandler({ request: () => assert.fail('unsafe forwarding') });
  for (const path of ['', '../editors/me', 'https://other.example', 'practiceSessions/me/slots/5', 'editors/me?auth=admin', 'jlpt/content/../../editors']) {
    const res = response();
    await handler(request({ path, method: 'GET' }), res);
    assert.equal(res.statusCode, 400, path);
  }
  const res = response();
  await handler(request({ path: 'jlpt/content', method: 'PUT', value: {}, etag: 'bad\r\nheader' }), res);
  assert.equal(res.statusCode, 400);
});

test('Firebase enforces the caller token; no administrator credential is substituted', async () => {
  const handler = createStudyDatabaseHandler({ request: async (url, options) => {
    const parsed = new URL(url);
    assert.equal(parsed.host, 'akkh-jlpt-default-rtdb.asia-southeast1.firebasedatabase.app');
    assert.equal(parsed.searchParams.get('auth'), 'test-token');
    assert.equal(options.redirect, 'error');
    return new Response('{"error":"Permission denied"}', { status: 401 });
  } });
  const res = response();
  await handler(request({ path: 'editors/someone-else', method: 'GET' }), res);
  assert.equal(res.statusCode, 401);
  assert.equal(res.headers['Cache-Control'], 'private, no-store');
});

test('transaction versions and conflicts survive the relay unchanged', async () => {
  const handler = createStudyDatabaseHandler({ request: async (url, options) => {
    assert.equal(options.headers['if-match'], 'v1');
    assert.equal(options.method, 'PUT');
    return new Response('{"sessionId":"other"}', { status: 412, headers: { etag: 'v2' } });
  } });
  const res = response();
  await handler(request({ path: 'practiceSessions/me/slots/0', method: 'PUT', value: { sessionId: 'mine' }, etag: 'v1' }), res);
  assert.equal(res.statusCode, 412);
  assert.equal(res.headers.ETag, 'v2');
  assert.deepEqual(res.body, { sessionId: 'other' });
});

test('presence paths work through compatibility mode while Firebase still authorizes them', async () => {
  for (const path of ['practicePresence', 'practicePresence/viewer', 'practicePresence/viewer/-connection']) {
    const handler = createStudyDatabaseHandler({ request: async (url) => {
      assert.equal(new URL(url).pathname, `/${path}.json`);
      assert.equal(new URL(url).searchParams.get('auth'), 'test-token');
      return Response.json(null);
    } });
    const res = response();
    await handler(request({ path, method: 'GET' }), res);
    assert.equal(res.statusCode, 200);
  }
});

test('database outages return a safe error without leaking upstream URLs or credentials', async () => {
  const handler = createStudyDatabaseHandler({ request: async () => { throw Error('secret diagnostic'); } });
  const res = response();
  await handler(request({ path: 'jlpt/content', method: 'GET' }), res);
  assert.equal(res.statusCode, 503);
  assert.ok(!JSON.stringify(res.body).includes('secret'));
});
