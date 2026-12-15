import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createServer } from 'vite';
import react from '@vitejs/plugin-react';

const profile = fs.mkdtempSync(path.resolve('node_modules/.cache/n1-study-chrome-'));
const server = await createServer({ configFile: false, logLevel: 'error', plugins: [react(), {
  name: 'n1-study-check', configureServer(server) {
    server.middlewares.use('/__n1-study-check', async (_req, res) => {
      res.setHeader('Content-Type', 'text/html');
      res.end(await server.transformIndexHtml('/__n1-study-check', `<html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><div id="check-root"></div><script type="module">
import React from 'react';import{createRoot}from'react-dom/client';import{StudyDashboard}from'/src/main.jsx';import N1App from'/src/N1App.jsx';import catalog from'/src/n1Catalog.json';import{StudyAccountContext}from'/src/StudyAccount.jsx';window.n1Expected=catalog;
import n3 from'/migrations/n3-catalog.json';import{normalizeContent}from'/src/cloudContent.js';const params=new URLSearchParams(location.search),isN3=params.get('level')==='n3';
history.replaceState({},'',(isN3?'/n3':'/n1')+(params.get('tab')==='kanji'?'/kanji':'/vocab'));document.documentElement.dataset.theme='light';
createRoot(document.getElementById('check-root')).render(React.createElement(StudyAccountContext.Provider,{value:{uid:'local-n1-check',canViewTab:()=>true}},isN3?React.createElement(StudyDashboard,{level:'n3',cloud:{content:normalizeContent(n3),loaded:true,connected:true,isEditor:false,canEdit:false,updateContent:()=>{}}}):React.createElement(N1App,{Dashboard:StudyDashboard})));
</script></body></html>`));
    });
  },
}], server: { host: '127.0.0.1', port: 0, watch: { ignored: ['**/.tmp-python/**'] } } });
await server.listen();
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'] });
let socket;
try {
  const endpoint = await new Promise((resolve, reject) => { const timer = setTimeout(() => reject(Error('Chrome startup timeout')), 20000); chrome.on('error', reject); chrome.stderr.on('data', data => { const match = String(data).match(/DevTools listening on (ws:\/\/[^\s]+)/); if (match) { clearTimeout(timer); resolve(match[1]); } }); });
  socket = new WebSocket(endpoint);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  let id = 0; const pending = new Map();
  socket.onmessage = ({ data }) => { const msg = JSON.parse(data); if (msg.id) { const task = pending.get(msg.id); pending.delete(msg.id); msg.error ? task.reject(msg.error) : task.resolve(msg.result); } };
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => { const requestId=++id; const timer=setTimeout(()=>{pending.delete(requestId);reject(Error(`CDP timeout: ${method}`));},30000); pending.set(requestId, { resolve:value=>{clearTimeout(timer);resolve(value);}, reject:error=>{clearTimeout(timer);reject(error);} }); socket.send(JSON.stringify({ id:requestId, method, params, ...(sessionId ? { sessionId } : {}) })); });
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const cdp = (method, params) => send(method, params, sessionId);
  const evaluate = async expression => { const result = await cdp('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); if (result.exceptionDetails) throw Error(JSON.stringify(result.exceptionDetails)); return result.result.value; };
  const until = async expression => { for (let i = 0; i < 600; i++) { if (await evaluate(expression)) return; await new Promise(resolve => setTimeout(resolve, 100)); } throw Error(`Timed out: ${expression}`); };
  const click = text => evaluate(`[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===${JSON.stringify(text)}).click()`);
  await cdp('Page.enable');
  await cdp('Runtime.enable');
  socket.addEventListener('message', ({data}) => { const msg=JSON.parse(data); if(msg.method==='Runtime.exceptionThrown') console.error(msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text); });
  await cdp('Emulation.setDeviceMetricsOverride', { width:1440,height:1000,deviceScaleFactor:1,mobile:false });
  const pageUrl=`http://127.0.0.1:${server.config.server.port}/__n1-study-check`;
  if(process.argv.includes('--practice')) {
    await cdp('Page.navigate',{url:pageUrl+'?level=n3&tab=kanji'});
    await until(`document.querySelectorAll('.kanji-study-card').length>0`);
    await evaluate(`document.querySelector('[aria-controls="study-controls-panel"]').click()`);
    await click('Practice mode');
    await until(`!!document.querySelector('.kanji-practice-card')`);
    assert.equal(await evaluate(`document.querySelectorAll('.kanji-card-top-tools,.kanji-reading-summary').length`),0);
    assert.equal(await evaluate(`[...document.querySelectorAll('.controls-panel button')].some(b=>/Kakikata|Kanji On/.test(b.textContent))`),false);
    assert.equal(await evaluate(`document.querySelector('.kanji-practice-card .front [lang="my"]')`),null);
    assert.equal(await evaluate(`document.querySelector('.kanji-practice-card .back').textContent`),'');
    await evaluate(`document.querySelector('.kanji-practice-card').click()`);
    await until(`!!document.querySelector('.kanji-practice-card.flipped .meaning')`);
    assert.ok(await evaluate(`parseFloat(getComputedStyle(document.querySelector('.kanji-practice-card .meaning')).fontSize)>=24`));
    assert.equal(await evaluate(`getComputedStyle(document.querySelector('.kanji-practice-card .back')).textAlign`),'center');
    await click('Book mode');
    await until(`document.querySelectorAll('.kanji-study-card').length>0`);
    assert.ok(await evaluate(`[...document.querySelectorAll('.controls-panel button')].some(b=>/Kakikata/.test(b.textContent))`));
    console.log('PASS: N3 kanji practice reveals centered Myanmar meanings and hides writing and readings.');
  } else {
  await cdp('Page.navigate',{url:pageUrl});
  await until(`document.querySelectorAll('.book-entry').length>0`);
  assert.equal(await evaluate(`document.querySelectorAll('#study-chapter-list .chapter-group-cards button').length`),66);
  for(let i=0;i<66;i++){
    await evaluate(`document.querySelectorAll('#study-chapter-list .chapter-group-cards button')[${i}].click()`);
    await until(`document.querySelectorAll('.book-entry').length>0`);
    assert.ok(await evaluate(`!!document.querySelector('.book-term [lang="my"]') && !document.querySelector('.book-source-excerpt')`));
    assert.equal(await evaluate(`document.querySelectorAll('.book-example').length`),await evaluate(`window.n1Expected.baselineChapters[${i}].cards.reduce((sum,card)=>sum+(card.examples?.length||0),0)`),`All vocabulary examples in unit ${i+1}`);
  }
  await evaluate(`document.querySelector('#study-chapter-list .chapter-group-cards button').click()`);
  await until(`document.querySelector('.book-term')?.textContent.includes('服')`);
  assert.ok(await evaluate(`document.querySelector('.book-term [lang="ja"]').textContent.includes('（ふく）')`),'N1 furigana is on by default');
  await evaluate(`document.querySelector('[aria-controls="study-controls-panel"]').click()`);
  await click('Practice mode');
  await until(`document.querySelectorAll('.vocab-card').length>0`);
  await evaluate(`document.querySelector('.vocab-card').click()`);
  await until(`!!document.querySelector('.vocab-card.flipped')`);
  await click('Book mode');
  await until(`document.querySelectorAll('.book-entry').length>0`);
  assert.equal(await evaluate(`document.querySelectorAll('.book-source-pages').length`),0);
  await click('Exercises');
  await until(`document.querySelectorAll('input').length>0`);
  await click('Vocabulary');
  for(const width of [1440,768,390]){
    await cdp('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<800});
    assert.ok(await evaluate(`document.documentElement.scrollWidth<=innerWidth+1`),`Vocabulary fits ${width}px`);
  }
  await cdp('Page.navigate',{url:pageUrl+'?tab=kanji'});
  await until(`document.querySelectorAll('.kanji-study-card').length>0`);
  assert.equal(await evaluate(`document.querySelectorAll('#kanji-chapter-list .chapter-group-cards button').length`),30);
  for(let i=0;i<30;i++){
    await evaluate(`document.querySelectorAll('#kanji-chapter-list .chapter-group-cards button')[${i}].click()`);
    await until(`document.querySelectorAll('.kanji-study-card').length>0`);
    assert.ok(await evaluate(`!!document.querySelector('.kanji-study-heading') && !document.querySelector('.book-source-excerpt')`));
    assert.ok(await evaluate(`[...document.querySelectorAll('.kanji-examples')].every(list=>list.children.length>0&&list.children.length<=2)`),`N3-style limit of two examples in chapter ${i+1}`);
  }
  await evaluate(`document.querySelector('#kanji-chapter-list .chapter-group-cards button').click()`);
  await until(`document.querySelector('.kanji-study-heading')?.textContent.includes('為')`);
  for(const width of [1440,768,390]){
    await cdp('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<800});
    await evaluate(`document.documentElement.dataset.theme='light'`);
    assert.ok(await evaluate(`document.documentElement.scrollWidth<=innerWidth+1`),`Kanji fits ${width}px`);
    if(process.argv.includes('--screenshots')) {
      const shot=await cdp('Page.captureScreenshot',{format:'png'});
      fs.writeFileSync(`.tmp-python/n1-browser-${width}.png`,Buffer.from(shot.data,'base64'));
    }
  }
  await evaluate(`document.querySelector('[aria-controls="study-controls-panel"]').click()`);
  await click('Card mode');
  await until(`document.querySelectorAll('.kanji-card').length>0`);
  await evaluate(`document.querySelector('.kanji-card').click()`);
  await until(`!!document.querySelector('.kanji-card.flipped')`);
  await click('Book mode');
  await until(`document.querySelectorAll('.kanji-study-card').length>0`);
  await evaluate(`(()=>{const input=document.querySelector('#kanji-search');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,'為');input.dispatchEvent(new Event('input',{bubbles:true}));})()`);
  await until(`document.querySelectorAll('.kanji-study-card').length>0 && document.querySelectorAll('.kanji-study-card').length<40`);
  console.log('PASS: 66 N1 vocabulary units, 30 kanji chapters, native text, original drills, direct tab entry and desktop/tablet/mobile layout.');
  }
} finally { socket?.close(); chrome.kill(); await server.close(); }
