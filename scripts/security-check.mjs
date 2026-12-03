import fs from 'node:fs/promises';
import { awsQuestions } from '../src/awsPractice.js';

const site = 'https://japanese-study-akkh.vercel.app';
const database = 'https://akkh-jlpt-default-rtdb.asia-southeast1.firebasedatabase.app';
const checks = [];
async function check(name, url, options = {}) {
  try {
    const response = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(20000), ...options });
    const body = await response.text();
    const record = {
      name, url, method: options.method || 'GET', status: response.status,
      headers: Object.fromEntries(['content-type', 'cache-control', 'strict-transport-security', 'content-security-policy', 'x-frame-options', 'x-content-type-options', 'referrer-policy', 'permissions-policy', 'access-control-allow-origin', 'location'].map(key => [key, response.headers.get(key)])),
      bytes: Buffer.byteLength(body), appShell: body.includes('id="root"'),
      permissionDenied: /permission denied/i.test(body),
      exposedPrivateKey: /-----BEGIN (?:RSA |EC )?PRIVATE KEY-----/.test(body),
    };
    // Do not retain response content from accounts or the database.
    checks.push(record);
    console.log(`${response.status} ${name}`);
    return { response, body };
  } catch (error) { checks.push({name, url, error: error.message}); console.log(`ERROR ${name}: ${error.message}`); }
}

const home = await check('Production home and headers', site);
await check('HTTP redirect', site.replace('https:', 'http:'));
for (const path of ['/.env', '/.env.local', '/.git/config', '/server/firebaseAdmin.js', '/src/firebase.js', '/package-lock.json']) await check(`Sensitive file ${path}`, site + path);
for (const method of ['GET', 'PATCH', 'DELETE', 'OPTIONS']) {
  await check(`Unauthenticated account API ${method}`, site + '/api/viewer-accounts', { method, headers: { 'Content-Type': 'application/json', Origin: 'https://security-check.invalid' }, ...(method === 'PATCH' || method === 'DELETE' ? {body: JSON.stringify({uid:'security-audit-nonexistent-user'})} : {}) });
}
await check('Account API rejects invalid bearer token', site + '/api/viewer-accounts', { method: 'PATCH', headers: {'Content-Type':'application/json',Authorization:'Bearer invalid-audit-token'}, body: JSON.stringify({uid:'security-audit-nonexistent-user', username:'security-audit'}) });
for (const path of ['', 'practiceUsers', 'editors', 'practiceAdmins', 'jlpt/content', 'practiceSessions', 'mockExamRecords']) await check(`Anonymous database read /${path}`, `${database}/${path}.json?shallow=true`);
if (home) {
  const script = home.body.match(/<script[^>]+src="([^"]+\.js)"/);
  if (script) {
    const url = new URL(script[1], site).href;
    const bundle = await check('Public application bundle', url);
    if (bundle) {
      checks.at(-1).containsQuestionBankMarker = /mock-exam|Vocabulary/.test(bundle.body);
      checks.at(-1).sourceMapDirective = /sourceMappingURL=/.test(bundle.body);
    }
    await check('Public source map', url + '.map');
    const awsChunk = bundle?.body.match(/AwsApp-[\w-]+\.js/);
    if (awsChunk) {
      const aws = await check('Anonymous AWS lesson and question bundle', new URL(awsChunk[0], url).href);
      if (aws) {
        checks.at(-1).containsPracticeQuestionText = aws.body.includes(awsQuestions[0].prompt[0]);
      }
    }
  }
}
await fs.mkdir('artifacts', { recursive: true });
await fs.writeFile('artifacts/security-check-2026-12-03.json', JSON.stringify({testedAt:new Date().toISOString(),site,scope:'Non-destructive anonymous HTTP checks. No valid user credentials, account creation, database writes, load testing, or password guessing.',checks},null,2));
