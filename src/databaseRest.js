// Authenticated HTTPS fallback when a network cannot reach RTDB's shard host.
// Conditional writes retain Firebase's transaction conflict protection.
export function createRestDatabase({ baseURL, getToken, request = fetch, relayURL }) {
  const snapshot = value => ({ val: () => value, exists: () => value !== null });
  async function send(path, { method = 'GET', value, headers = {}, signal } = {}) {
    const token = await getToken();
    if (!token) throw Object.assign(new Error('Sign in to access study data.'), { code: 'PERMISSION_DENIED' });
    const url = new URL(`${baseURL.replace(/\/$/, '')}/${path.split('/').map(encodeURIComponent).join('/')}.json`);
    url.searchParams.set('auth', token);
    let response;
    try {
      const options = relayURL ? {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ path, method, ...(value !== undefined ? { value } : {}),
          ...(headers['X-Firebase-ETag'] ? { requestETag: true } : {}),
          ...(headers['if-match'] !== undefined ? { etag: headers['if-match'] } : {}) }),
      } : {
        method, headers: { 'Content-Type': 'application/json', ...headers },
        ...(value !== undefined ? { body: JSON.stringify(value) } : {}),
      };
      response = await request(relayURL || url.toString(), {
        ...options,
        cache: 'no-store', referrerPolicy: 'no-referrer',
        signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(12000)]) : AbortSignal.timeout(12000),
      });
    } catch (cause) {
      throw Object.assign(new Error('The study database could not be reached. Check your connection and retry.'), { code: 'database/network-error', cause });
    }
    if (!response.ok && response.status !== 412) {
      throw Object.assign(new Error(response.status === 401 || response.status === 403
        ? 'Firebase could not authorize access. Sign out and sign in again.'
        : 'The study database is temporarily unavailable. Please retry.'), {
        code: response.status === 401 || response.status === 403 ? 'PERMISSION_DENIED' : 'database/unavailable',
      });
    }
    return response;
  }
  async function get(path, signal) {
    return snapshot(await (await send(path, { signal })).json());
  }
  async function write(path, value, method = 'PUT') {
    await send(path, { method, value });
  }
  async function transaction(path, updater) {
    for (let attempt = 0; attempt < 8; attempt++) {
      const current = await send(path, { headers: { 'X-Firebase-ETag': 'true' } });
      const value = await current.json();
      const next = updater(value);
      if (next === undefined) return { committed: false, snapshot: snapshot(value) };
      const etag = current.headers.get('etag');
      if (!etag) throw new Error('The database did not provide a transaction version. No changes were saved.');
      const saved = await send(path, { method: 'PUT', value: next, headers: { 'if-match': etag } });
      if (saved.status === 412) continue;
      return { committed: true, snapshot: snapshot(await saved.json()) };
    }
    throw new Error('Data changed repeatedly on another device. Please retry.');
  }
  return { get, write, transaction };
}
