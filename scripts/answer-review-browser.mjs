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
      res.end(await server.transformIndexHtml('/__practice-check', `<html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body><div id="root"></div><script type="module">import React from 'react';import{createRoot}from'react-dom/client';import Practice from '/src/MockExam.jsx';import{StudyAccountContext}from'/src/StudyAccount.jsx';localStorage.removeItem('jlpt:local-mock-exams:local-browser-check');import '/src/app.css';import '/src/design.css';function Check(){const[readings,setReadings]=React.useState(false);window.toggleReadings=()=>setReadings(v=>!v);return React.createElement(StudyAccountContext.Provider,{value:{uid:'local-browser-check'}},React.createElement(Practice,{showReadings:readings}));}const root=createRoot(document.getElementById('root'));root.render(React.createElement(Check));window.openPracticeCheck=async()=>{const{default:Practice}=await import('/src/Practice.jsx');root.render(React.createElement(StudyAccountContext.Provider,{value:{uid:'local-browser-check'}},React.createElement(Practice)));};</script></body></html>`));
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
  await until(`document.querySelectorAll('.mock-exam-set-card:not(.flagged-exam-card)').length===11`);
  await evaluate(`[...document.querySelectorAll('.mock-exam-set-card')].find(b=>b.querySelector('strong').textContent==='Vocabulary Exam').click()`);
  await click('Start Vocabulary Exam');
  await until(`document.querySelector('.mock-attempt')!==null`);
  await click('Finish exam');
  await click('Finish and view results');
  await until(`document.querySelector('.mock-results')!==null`);
  assert.equal(await evaluate(`document.querySelector('.mock-review-layout')`),null);
  assert.equal(await evaluate(`document.querySelectorAll('.mock-score-report').length`),1);
  for(const width of [1440,393]) {
    await cdp('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<600});
    await click('Answer review');
    await until(`document.querySelector('.answer-review-dialog')?.open`);
    assert.equal(await evaluate(`document.querySelectorAll('.mock-review-nav button').length`),21);
    for (const theme of ['dark', 'light']) {
      const contrast = await evaluate(`(()=>{
        document.documentElement.dataset.theme=${JSON.stringify(theme)};
        const style=getComputedStyle(document.querySelector('.mock-explanation'));
        const luminance=color=>color.match(/[\\d.]+/g).slice(0,3).map(Number).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
        const a=luminance(style.color),b=luminance(style.backgroundColor);
        return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
      })()`);
      assert.ok(contrast>=4.5,`${theme} explanation contrast is ${contrast.toFixed(2)}:1`);
    }

    await evaluate(`document.querySelector('.mock-review-nav button:nth-child(2)').click()`);
    assert.match(await evaluate(`document.querySelector('.mock-question-meta').textContent`),/Question 2 of 21/);
    await evaluate(`document.querySelector('.mock-review-heading select').value='Grammar';document.querySelector('.mock-review-heading select').dispatchEvent(new Event('change',{bubbles:true}))`);
    await until(`document.querySelector('.answer-review-dialog').textContent.includes('No questions in this section.')`);
    await evaluate(`document.querySelector('.mock-review-heading select').value='All';document.querySelector('.mock-review-heading select').dispatchEvent(new Event('change',{bubbles:true}))`);
    await until(`document.querySelectorAll('.mock-review-nav button').length===21`);
    assert.ok(await evaluate(`(()=>{const d=document.querySelector('.answer-review-dialog');return d.scrollWidth<=d.clientWidth})()`),'Modal fits viewport');
    await evaluate(`document.querySelector('[aria-label="Close answer review"]').click()`);
    await until(`document.querySelector('.answer-review-dialog')===null`);
    assert.equal(await evaluate(`document.activeElement.textContent`),'Answer review');
    await click('Answer review');
    await until(`document.querySelector('.answer-review-dialog')?.open`);
    await cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
    await cdp('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
    await until(`document.querySelector('.answer-review-dialog')===null`);
  }
  console.log('PASS: review hidden initially, button opens modal, navigation/filtering, empty sections, mobile fit, Close/Escape and focus restoration.');
} finally {socket?.close();chrome.kill();await server.close();}
