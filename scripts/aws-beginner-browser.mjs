import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createServer } from 'vite';
import react from '@vitejs/plugin-react';

// Exercise the real practice components independently of account sign-in.
const profile = fs.mkdtempSync(path.resolve('node_modules/.cache/practice-chrome-'));
const server = await createServer({ configFile: false, logLevel: 'error', plugins: [react(), {
  name: 'practice-check-page',
  configureServer(server) {
    server.middlewares.use('/__practice-check', async (_req, res) => {
      res.setHeader('Content-Type', 'text/html');
      res.end(await server.transformIndexHtml('/__practice-check', `<html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body><div id="root"></div><script type="module">import React from 'react';import{createRoot}from'react-dom/client';import Practice from '/src/AwsApp.jsx';import{StudyAccountContext}from'/src/StudyAccount.jsx';localStorage.removeItem('jlpt:local-mock-exams:local-browser-check');import '/src/app.css';function Check(){const[readings,setReadings]=React.useState(false);window.toggleReadings=()=>setReadings(v=>!v);return React.createElement(StudyAccountContext.Provider,{value:{uid:'local-browser-check'}},React.createElement(Practice,{showReadings:readings}));}const root=createRoot(document.getElementById('root'));root.render(React.createElement(Check));window.openPracticeCheck=async()=>{const{default:Practice}=await import('/src/Practice.jsx');root.render(React.createElement(StudyAccountContext.Provider,{value:{uid:'local-browser-check'}},React.createElement(Practice)));};</script></body></html>`));
    });
  },
}], server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'] });
let socket;
try {
  const endpoint = await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(Error('Chrome startup timeout')), 20000);
    chrome.on('error', reject);
    chrome.stderr.on('data', (data) => { const match = String(data).match(/DevTools listening on (ws:\/\/[^\s]+)/); if (match) { clearTimeout(timeout); resolve(match[1]); } });
  });
  socket = new WebSocket(endpoint);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  let id = 0;
  const pending = new Map();
  socket.onmessage = ({ data }) => { const msg = JSON.parse(data); if (msg.id) { const handler = pending.get(msg.id); pending.delete(msg.id); msg.error ? handler.reject(msg.error) : handler.resolve(msg.result); } };
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => { pending.set(++id, { resolve, reject }); socket.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) })); });
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const cdp = (method, params) => send(method, params, sessionId);
  const evaluate = async (expression) => { const result = await cdp('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); if (result.exceptionDetails) throw Error(JSON.stringify(result.exceptionDetails)); return result.result.value; };
  const until = async (expression) => { for (let i = 0; i < 100; i++) { if (await evaluate(expression)) return; await new Promise(resolve => setTimeout(resolve, 100)); } throw Error(`Timed out: ${expression}`); };
  const click = (text) => evaluate(`[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===${JSON.stringify(text)}).click()`);
  await cdp('Page.enable');
  await cdp('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  await cdp('Page.navigate', { url: `http://127.0.0.1:${server.config.server.port}/__practice-check` });

  await until(`document.querySelector('.aws-beginner-guide')!==null`);
  assert.ok(await evaluate(`document.querySelector('.aws-foundation-guide').open`));
  let visited = 0;
  for (const part of ['Part 1','Part 2','Part 3','Part 4']) {
    await evaluate(`[...document.querySelectorAll('.study-tabs button')].find(b=>b.textContent===${JSON.stringify(part)}).click()`);
    const ids = await evaluate(`[...document.querySelectorAll('[data-aws-lesson]')].map(b=>Number(b.dataset.awsLesson))`);
    for (const chapter of ids) {
      await evaluate(`document.querySelector('[data-aws-lesson="${chapter}"]').click()`);
      await until(`document.querySelector('#aws-beginner-${chapter}')!==null`);
      assert.equal(await evaluate(`document.querySelectorAll('.aws-beginner-guide dt').length>=3`),true);
      assert.equal(await evaluate(`document.querySelectorAll('.aws-beginner-guide ol li').length`),3);
      assert.equal(await evaluate(`document.querySelector('.aws-beginner-check details').open`),false);
      await evaluate(`document.querySelector('.aws-beginner-check details summary').click()`);
      assert.ok(await evaluate(`document.querySelector('.aws-beginner-check details').open`));
      visited++;
    }
  }
  assert.equal(visited,30);
  await evaluate(`document.querySelector('.aws-beginner-prerequisites button').click()`);
  await until(`document.querySelector('#aws-beginner-5')!==null`);
  assert.ok(await evaluate(`location.pathname==='/aws/part-1'`));
  for (const width of [390,768,1440]) {
    await cdp('Emulation.setDeviceMetricsOverride', { width, height: 1000, deviceScaleFactor: 1, mobile: width<600 });
    assert.ok(await evaluate(`document.documentElement.scrollWidth<=window.innerWidth`), 'No horizontal overflow at '+width);
    assert.ok(await evaluate(`document.querySelector('.aws-beginner-guide').getBoundingClientRect().width<=window.innerWidth`));
  }
  await evaluate(`document.querySelector('[data-aws-lesson="1"]').click()`);
  await until(`document.querySelector('#aws-beginner-1')!==null`);
  await cdp('Emulation.setDeviceMetricsOverride', { width:390,height:844,deviceScaleFactor:1,mobile:true });
  const screenshot = await cdp('Page.captureScreenshot', {format:'png'});
  fs.mkdirSync('artifacts',{recursive:true});
  fs.writeFileSync('artifacts/aws-beginner-mobile.png',Buffer.from(screenshot.data,'base64'));
  console.log('PASS: 30 chapter introductions, foundation defaults, self-check reset, cross-part prerequisites, mobile/tablet/desktop layout.');
} finally {socket?.close();chrome.kill();await server.close();}
