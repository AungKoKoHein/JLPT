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
      res.end(await server.transformIndexHtml('/__practice-check', `<html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body><div id="root"></div><script type="module">import React from 'react';import{createRoot}from'react-dom/client';import AwsApp from '/src/AwsApp.jsx';import{StudyAccountContext}from'/src/StudyAccount.jsx';import '/src/app.css';import '/src/design.css';import '/src/dashboard.css';history.replaceState({},'', '/aws/service-guide');localStorage.setItem('aws-study-language:v1','en');function Harness(){const[uid,setUid]=React.useState('local-aws-platform-check');window.setCheckAccount=setUid;return React.createElement(StudyAccountContext.Provider,{value:{uid,canViewTab:()=>true}},React.createElement(AwsApp));}createRoot(document.getElementById('root')).render(React.createElement(Harness));</script></body></html>`));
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
  const until = async (expression) => { for (let i = 0; i < 300; i++) { if (await evaluate(expression)) return; await new Promise(resolve => setTimeout(resolve, 100)); } throw Error(`Timed out: ${expression}`); };
  const click = (text) => evaluate(`[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===${JSON.stringify(text)}).click()`);
  await cdp('Page.enable');
  await cdp('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  await cdp('Page.navigate', { url: `http://127.0.0.1:${server.config.server.port}/__practice-check` });

  await until(`document.querySelector('.aws-guide-filters') !== null`);
  await until(`document.querySelector('[data-aws-language-select]')?.getAttribute('aria-busy')==='false' && document.querySelector('main')?.dataset.awsLanguage==='en'`);
  const language = async value => {
    await evaluate(`(()=>{const select=document.querySelector('[data-aws-language-select]');select.value=${JSON.stringify(value)};select.dispatchEvent(new Event('change',{bubbles:true}));})()`);
    await until(`document.querySelector('[data-aws-language-select]')?.getAttribute('aria-busy')==='false' && document.querySelector('main')?.dataset.awsLanguage===${JSON.stringify(value)}`);
  };
  const setInput=async(selector,value)=>evaluate(`(()=>{const input=document.querySelector(${JSON.stringify(selector)});Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,${JSON.stringify(value)});input.dispatchEvent(new Event('input',{bubbles:true}));})()`);
  await setInput('.aws-guide input[type=search]','Amazon DynamoDB');
  await until(`document.querySelectorAll('.aws-guide-card').length === 1`);
  await evaluate(`document.querySelector('.aws-guide-card summary').click()`);
  await until(`document.querySelector('.aws-supplement') !== null`);
  await language('my');
  assert.ok(await evaluate(`document.querySelector('.aws-guide-expanded [data-aws-language-fixed]')?.textContent.includes('DynamoDB')`),'Myanmar service example is visible');
  await language('ja');
  assert.ok(await evaluate(`/[\u3040-\u30ff\u3400-\u9fff]/.test(document.querySelector('.aws-guide-expanded').textContent)`),'Japanese technical text is rendered');
  assert.ok(await evaluate(`!document.querySelector('.aws-guide-expanded').textContent.split(/[^A-Za-z]+/).some(word=>['Encryption','Database','Partition','Cache'].includes(word))`),'Japanese mode does not force technical vocabulary back to English');
  await language('en');
  assert.ok(await evaluate(`document.querySelector('.aws-guide-expanded [data-aws-language-fixed]')?.textContent.includes('A simple example of this topic')`),'English service example is visible');
  assert.ok(await evaluate(`!/[\u1000-\u109f]/.test(document.querySelector('.aws-guide-expanded [data-aws-language-fixed]').textContent)`),'English example contains no Myanmar copy');
  await evaluate(`document.querySelector('.aws-guide-card input[type=checkbox]').click()`);
  assert.ok(await evaluate(`document.querySelector('.aws-guide-card input[type=checkbox]').checked`));
  await evaluate(`window.setCheckAccount('second-aws-account')`);
  await until(`!document.querySelector('.aws-guide-card input[type=checkbox]').checked`);
  await evaluate(`window.setCheckAccount('local-aws-platform-check')`);
  await until(`document.querySelector('.aws-guide-card input[type=checkbox]').checked`);
  for(const width of [1440,768,390]){
    await cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:width<600});
    assert.ok(await evaluate(`document.documentElement.scrollWidth<=innerWidth`),`service guide fits at ${width}`);
  }
  const duplicateIds=await evaluate(`(()=>{const ids=[...document.querySelectorAll('[id]')].map(n=>n.id);return ids.filter((id,index)=>ids.indexOf(id)!==index)})()`);
  assert.deepEqual(duplicateIds,[]);
  await click('Architecture Diagrams');
  await until(`document.querySelectorAll('.aws-architecture-svg').length >= 18`);
  assert.ok(await evaluate(`[...document.querySelectorAll('.diagram-edge')].every(path=>document.getElementById(path.getAttribute('marker-end').slice(5,-1)))`),'All arrows reference real markers');
  assert.ok(await evaluate(`[...document.querySelectorAll('.diagram-node-label')].every(label=>label.scrollHeight<=label.clientHeight+1)`),'Node labels fit their boxes');
  await evaluate(`document.querySelector('.diagram-flow-steps button').click()`);
  assert.ok(await evaluate(`document.querySelector('.diagram-flow-steps button').getAttribute('aria-pressed')==='true'`));
  await language('my');
  assert.equal(await evaluate(`document.querySelectorAll('.aws-guide-card > .aws-beginner-guide').length`),18);
  await language('en');
  await evaluate(`document.querySelector('.aws-guide-card > button.secondary-button').click()`);
  assert.ok(await evaluate(`document.querySelector('dialog[open]')?.matches(':modal')`));
  await evaluate(`document.querySelector('dialog[open] button').click()`);
  for(const width of [1440,768,390]){
    await cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:width<600});
    assert.ok(await evaluate(`document.documentElement.scrollWidth<=innerWidth`),`diagrams fit at ${width}`);
  }
  fs.mkdirSync('artifacts',{recursive:true});
  for(const width of [1440,390]){
    await cdp('Emulation.setDeviceMetricsOverride',{width,height:1100,deviceScaleFactor:1,mobile:width<600});
    await evaluate(`document.querySelector('.aws-guide-card').scrollIntoView({block:'start'})`);
    const screenshot=await cdp('Page.captureScreenshot',{format:'png'});
    fs.writeFileSync(`artifacts/aws-diagrams-${width}.png`,Buffer.from(screenshot.data,'base64'));
  }
  await click('Hands-on Labs');
  await until(`document.querySelectorAll('.aws-guide-card').length === 13`);
  await language('my');
  assert.equal(await evaluate(`document.querySelectorAll('.aws-guide-card > .aws-beginner-guide').length`),13);
  await language('en');
  await evaluate(`document.querySelector('.aws-guide-card details').open=true`);
  assert.ok(await evaluate(`document.querySelector('.aws-lab-warning')!==null`));
  for(const width of [1440,768,390]){
    await cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:width<600});
    assert.ok(await evaluate(`document.documentElement.scrollWidth<=innerWidth`),`labs fit at ${width}`);
  }
  await click('Mock exam');
  assert.equal(await evaluate(`document.querySelector('.mock-exam-lobby select').value`),'130');
  await evaluate(`(()=>{const select=document.querySelector('.mock-exam-lobby select');select.value='160';select.dispatchEvent(new Event('change',{bubbles:true}));})()`);
  await click('Start mock exam');
  await until(`document.querySelectorAll('.mock-answer-option').length>=4`);
  assert.ok(await evaluate(`document.querySelector('.mock-timer strong').textContent.startsWith('160:')||document.querySelector('.mock-timer strong').textContent.startsWith('159:')`));
  assert.equal(await evaluate(`document.querySelectorAll('.mock-question-palette button').length`),65);
  assert.ok(!await evaluate(`document.querySelector('.aws-mock-exam').textContent.includes('Simulated unscored')`));
  await evaluate(`document.querySelector('.mock-finish-button').click()`);
  await until(`document.querySelector('dialog[open]')!==null`);
  await evaluate(`document.querySelector('.exam-confirm-actions .primary-button').click()`);
  await until(`document.querySelector('.aws-results')!==null`);
  assert.ok(await evaluate(`document.querySelector('.aws-results').textContent.includes('/ 50')`));
  await click('Quit exam');
  await click('Practice');
  await click('Start practice');
  await until(`document.querySelector('.aws-source-card')!==null`);
  const setSelect=async(label,value)=>evaluate(`(()=>{const input=document.querySelector(${JSON.stringify('[aria-label="'+label+'"]')});input.value=${JSON.stringify(value)};input.dispatchEvent(new Event('change',{bubbles:true}));})()`);
  await click('Bookmark question');
  await setSelect('Practice review','bookmarked');
  await until(`document.querySelectorAll('#aws-question-select option').length===1`);
  await click('D');
  await setSelect('Practice review','incorrect');
  await until(`document.querySelectorAll('#aws-question-select option').length===1`);
  await setSelect('Practice service','neptune');
  await until(`document.body.textContent.includes('No questions match')`);
  await setSelect('Practice service','');await setSelect('Practice review','');
  await evaluate(`document.querySelector('#aws-question-select').value=684;document.querySelector('#aws-question-select').dispatchEvent(new Event('change',{bubbles:true}))`);
  await until(`document.querySelector('#aws-question-select').value==='684'`);
  for(const width of [1440,768,390]){
    await cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:width<600});
    for(const theme of ['light','dark']){
      await evaluate(`document.documentElement.dataset.theme=${JSON.stringify(theme)}`);
      assert.ok(await evaluate(`document.documentElement.scrollWidth<=innerWidth`),`${theme} practice fits at ${width}`);
    }
  }
  await evaluate(`history.pushState({}, '', '/aws/part-1');dispatchEvent(new PopStateEvent('popstate'))`);
  await until(`document.querySelector('.aws-beginner-guide')?.textContent.includes('Start with what your app must do.')`);
  assert.ok(await evaluate(`document.querySelector('.aws-beginner-guide').textContent.includes('Who updates the operating system inside an EC2 instance?')`),'English chapter uses its authored self-check');
  assert.ok(await evaluate(`document.documentElement.scrollWidth<=innerWidth`),'English lesson fits on mobile');
  console.log('PASS: filters, bookmarks, incorrect review, original questions, dark mode.');
  console.log('PASS: Service Guide search/details/completion, unique IDs, 18 diagrams/zoom, 13 labs/costs, 160-minute 65-question mock and 50-scored results; mobile/tablet/desktop fit.');
} finally {socket?.close();chrome.kill();await server.close();}
