import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createServer } from 'vite';
import react from '@vitejs/plugin-react';
import grammar from '../src/n4GrammarCatalog.json' with { type: 'json' };

const profile = fs.mkdtempSync(path.resolve('node_modules/.cache/n4-study-chrome-'));
const server = await createServer({ configFile: false, logLevel: 'error', plugins: [react(), {
  name: 'n4-study-check', configureServer(server) {
    server.middlewares.use('/__n4-study-check', async (_req, res) => {
      res.setHeader('Content-Type', 'text/html');
      res.end(await server.transformIndexHtml('/__n4-study-check', `<html><head><link rel="icon" href="data:,"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><div id="check-root"></div><script type="module">
import React from 'react';import{createRoot}from'react-dom/client';import{StudyDashboard}from'/src/main.jsx';import N4App from'/src/N4App.jsx';import{StudyAccountContext}from'/src/StudyAccount.jsx';
const params=new URLSearchParams(location.search);
history.replaceState({},'','/n4'+(['vocab','grammar','kanji'].includes(params.get('tab'))?'/'+params.get('tab'):'/vocab'));document.documentElement.dataset.theme='light';
createRoot(document.getElementById('check-root')).render(React.createElement(StudyAccountContext.Provider,{value:{uid:'local-n4-check',canViewTab:()=>true}},React.createElement(N4App,{Dashboard:StudyDashboard})));
</script></body></html>`));
    });
  },
}], server: { host: '127.0.0.1', port: 0, watch: { ignored: ['**/.tmp-python/**'] } } });
await server.listen();
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--disable-background-networking', '--no-proxy-server', '--disable-features=NetworkChangeNotifier', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'] });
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
  const until = async expression => { for (let i = 0; i < 600; i++) { if (await evaluate(expression)) return; await new Promise(resolve => setTimeout(resolve, 100)); } throw Error(`Timed out: ${expression}; page=${await evaluate("JSON.stringify({title:document.title,body:document.body.innerText.slice(0,800),url:location.href})")}`); };
  const click = text => evaluate(`[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===${JSON.stringify(text)}).click()`);
  await cdp('Page.enable');
  await cdp('Runtime.enable'); await cdp('Log.enable');
  socket.addEventListener('message', ({data}) => { const msg=JSON.parse(data); if(msg.method==='Log.entryAdded') console.error(JSON.stringify(msg.params.entry)); if(msg.method==='Runtime.exceptionThrown') console.error(msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text); });
  await cdp('Emulation.setDeviceMetricsOverride', { width:1440,height:1000,deviceScaleFactor:1,mobile:false });
  const pageUrl=`http://127.0.0.1:${server.config.server.port}/__n4-study-check`;
  for (const [tab,label] of [['vocab','Vocab'],['grammar','Grammar'],['kanji','Kanji']]) {
    console.log('Checking N4 '+tab);
    if(tab==='vocab') await cdp('Page.navigate',{url:pageUrl+'?tab='+tab});
    else await click(label);
    await until(`document.title==='JLPT N4' && document.querySelector('.study-tabs [aria-selected="true"]')?.textContent.trim()===${JSON.stringify(label)}`);
    assert.equal(await evaluate(`location.pathname`),'/n4/'+tab);
    assert.deepEqual(await evaluate(`[...document.querySelectorAll('.study-tabs [role="tab"]')].map(x=>x.textContent.trim())`),['Vocab','Grammar','Kanji','けいs collections']);
    if(tab==='kanji') {
      await until(`document.querySelectorAll('.kanji-study-card,.kanji-card').length>0`);
      await evaluate(`document.querySelector('[aria-controls="study-controls-panel"]').click()`);
      await until(`!!document.querySelector('#study-controls-panel')`);
      await click('Book mode');
      await click('Close Controls');
      await until(`document.querySelectorAll('.kanji-study-card').length>0`);
      assert.ok(await evaluate(`document.querySelectorAll('.kanji-examples li').length>0`));
      await click('Exercises');
      await until(`document.querySelectorAll('[data-exercise-id]').length===68`);
      assert.equal(await evaluate(`document.querySelectorAll('.exercise-question u').length`),68);
      await evaluate(`document.querySelector('[aria-label="Show Answer Key"]').click()`);
      assert.equal(await evaluate(`document.querySelector('[aria-label="Show Answer Key"]').getAttribute('aria-pressed')`),'true');
    } else if(tab==='grammar') {
      const panel=`document.querySelector('[role="tabpanel"]:not([hidden])')`;
      await until(`${panel}.querySelectorAll('.grammar-card').length===6`);
      for(const chapter of grammar.chapters) {
        await evaluate(`[...${panel}.querySelectorAll('button[aria-label]')].find(button=>button.getAttribute('aria-label').startsWith(${JSON.stringify('Chapter '+chapter.number+':')})).click()`);
        const expected=grammar.cards.filter(card=>card.chapterId===chapter.id);
        await until(`${panel}.querySelectorAll('.grammar-card').length===${expected.length} && ${panel}.querySelector('button[aria-current="true"]')?.getAttribute('aria-label').startsWith(${JSON.stringify('Chapter '+chapter.number+':')})`);
        assert.equal(await evaluate(`${panel}.querySelectorAll('.grammar-source-reference').length`),expected.length);
        assert.equal(await evaluate(`${panel}.querySelectorAll('.grammar-form-table').length`),expected.filter(card=>card.formTables).length);
        if(expected.some(card=>card.formTables)) {
          await evaluate(`${panel}.querySelector('.grammar-form-expand').click()`);
          assert.equal(await evaluate(`${panel}.querySelector('.grammar-form-expand').getAttribute('aria-expanded')`),'true');
          assert.ok(await evaluate(`${panel}.querySelector('.grammar-form-table tbody').rows.length>4`));
          for(const width of [1440,768,390,360]) {
            await cdp('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<800});
            assert.ok(await evaluate(`document.documentElement.scrollWidth<=innerWidth+1`),`Grammar ${chapter.number} fits ${width}px`);
          }
        }
      }
      await evaluate(`document.querySelector('[aria-controls="study-controls-panel"]').click()`);
      await until(`!!document.querySelector('#study-controls-panel')`);
      await click('Book mode');
      await click('Close Controls');
      await until(`${panel}.querySelectorAll('.book-entry').length===6`);
      assert.equal(await evaluate(`${panel}.querySelectorAll('.grammar-form-table').length`),6);
      assert.equal(await evaluate(`${panel}.querySelectorAll('.grammar-explanation').length`),0);
      await cdp('Emulation.setDeviceMetricsOverride',{width:390,height:900,deviceScaleFactor:1,mobile:true});
      await evaluate(`document.documentElement.dataset.theme='dark'`);
      await evaluate(`${panel}.querySelector('.grammar-form-panel').scrollIntoView({block:'start'})`);
      await cdp('Page.captureScreenshot',{format:'png'}).then(result=>fs.writeFileSync('artifacts/n4-grammar-forms-mobile.png',Buffer.from(result.data,'base64')));
      await evaluate(`document.documentElement.dataset.theme='light'`);
      await cdp('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
      await evaluate(`${panel}.querySelector('.grammar-form-panel').scrollIntoView({block:'start'})`);
      await cdp('Page.captureScreenshot',{format:'png'}).then(result=>fs.writeFileSync('artifacts/n4-grammar-forms-desktop.png',Buffer.from(result.data,'base64')));
      for(const chapter of grammar.chapters) {
        await evaluate(`[...${panel}.querySelectorAll('button[aria-label]')].find(button=>button.getAttribute('aria-label').startsWith(${JSON.stringify('Chapter '+chapter.number+':')})).click()`);
        const expected=grammar.cards.filter(card=>card.chapterId===chapter.id).length;
        await until(`${panel}.querySelectorAll('.book-entry').length===${expected} && ${panel}.querySelector('button[aria-current="true"]')?.getAttribute('aria-label').startsWith(${JSON.stringify('Chapter '+chapter.number+':')})`);
      }
    } else {
      await until(`document.querySelector('[role="tabpanel"]:not([hidden])').querySelectorAll('.book-entry,.vocab-card').length===49`);
      assert.ok(await evaluate(`!document.querySelector('[role="tabpanel"]:not([hidden]) .empty')`));
    }
    assert.equal(await evaluate(`document.querySelectorAll('button').length>0`),true);
    for (const width of [1440,768,390]) {
      await cdp('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<800});
      assert.ok(await evaluate(`document.documentElement.scrollWidth<=innerWidth+1`),`${tab} fits ${width}px`);
    }
  }
  await click('けいs collections');
  await until(`location.pathname==='/n4/forms'`);
  assert.ok(await evaluate(`document.querySelector('[role="tabpanel"]:not([hidden])').querySelectorAll('.grammar-rule-group').length>=3`));
  assert.ok(await evaluate(`document.querySelector('[role="tabpanel"]:not([hidden])').querySelectorAll('mark').length>10`));
  await click('Vocab');
  await until(`location.pathname==='/n4/vocab'`);
  await click('Grammar');
  await until(`location.pathname==='/n4/grammar'`);
  assert.ok(await evaluate(`!!document.querySelector('a[aria-current="page"][href^="/n4/"]')`));
  assert.equal(await evaluate(`document.querySelectorAll('.kanji-example-usage-note').length`),0);
  console.log('PASS: all 25 N4 grammar lessons and form reference; tables expand; book/card modes; Kanji exercises and answer key; PDF vocabulary, highlighted/grouped form rules; layouts at 1440/768/390/360px.');
} finally { socket?.close(); chrome.kill(); server.httpServer?.closeAllConnections(); await server.close(); }
