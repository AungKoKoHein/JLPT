const databaseOrigin = 'https://akkh-jlpt-default-rtdb.asia-southeast1.firebasedatabase.app';
const key = '[A-Za-z0-9_-]{1,128}';
const allowedPath = new RegExp(`^(?:practiceUsers(?:/${key})?|practicePresence(?:/${key}(?:/${key})?)?|(?:editors|practiceAdmins)/${key}|practiceSessions/${key}/slots(?:/[0-4])?|mockExamRecords/${key}(?:/${key})?|jlpt/(?:n2/)?content|n3Practice/sets)$`);

// Forward only to our database, using the caller's token rather than Admin SDK
// credentials. Firebase rules remain the authority for every read and write.
export function createStudyDatabaseHandler({ request = fetch } = {}) {
  return async (req, res) => {
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('Vary', 'Authorization');
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return res.status(405).json({ error: 'Method not allowed.' });
    }
    const token = req.headers.authorization?.match(/^Bearer ([A-Za-z0-9._-]{1,8192})$/)?.[1];
    if (!token) return res.status(401).json({ error: 'Sign in to access study data.' });
    const input = req.body;
    if (!input || typeof input !== 'object' || Array.isArray(input)
      || Object.keys(input).some(key => !['path', 'method', 'value', 'etag', 'requestETag'].includes(key))
      || typeof input.path !== 'string' || !allowedPath.test(input.path)
      || !['GET', 'PUT', 'PATCH', 'DELETE'].includes(input.method)
      || (input.etag !== undefined && (input.method !== 'PUT' || typeof input.etag !== 'string' || input.etag.length > 256 || /[\r\n]/.test(input.etag)))
      || (input.requestETag !== undefined && typeof input.requestETag !== 'boolean')
      || (['PUT', 'PATCH'].includes(input.method) && !Object.hasOwn(input, 'value'))) {
      return res.status(400).json({ error: 'Invalid study data request.' });
    }
    try {
      const url = new URL(`${databaseOrigin}/${input.path}.json`);
      url.searchParams.set('auth', token);
      const upstream = await request(url.toString(), {
        method: input.method,
        headers: {
          'Content-Type': 'application/json',
          ...(input.requestETag ? { 'X-Firebase-ETag': 'true' } : {}),
          ...(input.etag !== undefined ? { 'if-match': input.etag } : {}),
        },
        ...(['PUT', 'PATCH'].includes(input.method) ? { body: JSON.stringify(input.value) } : {}),
        signal: AbortSignal.timeout(10000),
        redirect: 'error',
      });
      if (!upstream.ok && upstream.status !== 412) {
        const status = [401, 403].includes(upstream.status) ? upstream.status : 503;
        return res.status(status).json({ error: status === 503 ? 'Study data is temporarily unavailable.' : 'Firebase denied access. Please sign in again.' });
      }
      const etag = upstream.headers.get('etag');
      if (etag) res.setHeader('ETag', etag);
      return res.status(upstream.status).json(await upstream.json());
    } catch {
      return res.status(503).json({ error: 'Study data is temporarily unavailable. Please retry.' });
    }
  };
}
