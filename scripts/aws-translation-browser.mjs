// Temporary, anonymous translation session. Never opens the user's browser profile.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';

const profile = fs.mkdtempSync(path.resolve('node_modules/.cache/aws-translator-'));
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [
  '--guest', '--disable-sync', '--disable-extensions', '--no-first-run',
  '--no-default-browser-check', '--remote-debugging-port=0',
  `--user-data-dir=${profile}`, 'https://www.bing.com/translator?from=en&to=my&text=Hello',
], { windowsHide: false, stdio: ['ignore', 'ignore', 'pipe'] });
let socket;
let server;
try {
  const endpoint = await new Promise((resolve, reject) => {
    chrome.on('error', reject);
    chrome.stderr.on('data', data => {
      const match = String(data).match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (match) resolve(match[1]);
    });
  });
  socket = new WebSocket(endpoint);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  let id = 0;
  const pending = new Map();
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (message.id) {
      const handler = pending.get(message.id);
      pending.delete(message.id);
      message.error ? handler.reject(message.error) : handler.resolve(message.result);
    }
  };
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    pending.set(++id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
  });
  let target;
  for (let attempt = 0; attempt < 60; attempt++) {
    const { targetInfos } = await send('Target.getTargets');
    target = targetInfos.find(item => item.type === 'page' && item.url.startsWith('https://www.bing.com/translator'));
    if (target) break;
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  if (!target) throw Error('Temporary translator page did not open');
  const { sessionId } = await send('Target.attachToTarget', { targetId: target.targetId, flatten: true });
  server = http.createServer(async (request, response) => {
    if (request.method !== 'POST' || request.url !== '/translate') {
      response.writeHead(404).end();
      return;
    }
    try {
      let body = '';
      for await (const chunk of request) body += chunk;
      const { text, language } = JSON.parse(body);
      if (typeof text !== 'string' || !['my', 'ja'].includes(language)) throw Error('Invalid translation request');
      const expression = `(async () => {
        if (typeof params_AbusePreventionHelper === 'undefined') return {error:'Translator page is not ready'};
        const helper = params_AbusePreventionHelper;
        const iid = document.querySelector('[data-iid]')?.getAttribute('data-iid') || 'translator.5028';
        const url = '/ttranslatev3?' + new URLSearchParams({isVertical:'1',IG:_G.IG,IID:iid+'.1'});
        const result = await fetch(url,{method:'POST',body:new URLSearchParams({fromLang:'en',to:${JSON.stringify(language)},text:${JSON.stringify(text)},key:helper[0],token:helper[1]})});
        const data = await result.json();
        if (data.ShowCaptcha) return {error:'CAPTCHA required'};
        if (!Array.isArray(data) || !data[0]?.translations?.[0]?.text) return {error:'Anonymous translation unavailable'};
        return {text:data[0].translations[0].text};
      })()`;
      const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }, sessionId);
      if (result.exceptionDetails) throw Error('Temporary translator page could not process the request');
      const value = result.result.value;
      if (value.error) console.log(value.error);
      response.writeHead(value.error ? 503 : 200, { 'Content-Type': 'application/json' }).end(JSON.stringify(value));
    } catch (error) {
      response.writeHead(503, { 'Content-Type': 'application/json' }).end(JSON.stringify({ error: error.message }));
    }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  fs.mkdirSync('.tmp-python', { recursive: true });
  fs.writeFileSync('.tmp-python/aws-translation-browser.json', JSON.stringify({ port: server.address().port }));
  console.log('Temporary guest translator window opened. No existing browser profile is used.');
  await new Promise(resolve => chrome.on('exit', resolve));
} finally {
  server?.close();
  socket?.close();
  chrome.kill();
}
