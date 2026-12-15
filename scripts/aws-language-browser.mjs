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
      res.end(await server.transformIndexHtml('/__practice-check', `<html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body><div id="root"></div><script type="module">import React from 'react';import{createRoot}from'react-dom/client';import AwsApp from '/src/AwsApp.jsx';import{StudyAccountContext}from'/src/StudyAccount.jsx';import '/src/app.css';import '/src/design.css';import '/src/dashboard.css';history.replaceState({},'', '/aws/part-1');function Harness(){const[uid,setUid]=React.useState('local-aws-platform-check');window.setCheckAccount=setUid;return React.createElement(StudyAccountContext.Provider,{value:{uid,canViewTab:()=>true}},React.createElement(AwsApp));}createRoot(document.getElementById('root')).render(React.createElement(Harness));</script></body></html>`));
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

  const pageUrl = `http://127.0.0.1:${server.config.server.port}/__practice-check`;
  await cdp('Emulation.setDeviceMetricsOverride', {width:1440,height:1000,deviceScaleFactor:1,mobile:false});
  await cdp('Page.navigate', {url:pageUrl});
  await until(`document.querySelector('[data-aws-language-select]')?.getAttribute('aria-busy')==='false'`);
  const setLanguage = async language => {
    await evaluate(`(()=>{const select=document.querySelector('[data-aws-language-select]');select.value=${JSON.stringify(language)};select.dispatchEvent(new Event('change',{bubbles:true}));})()`);
    await until(`document.querySelector('[data-aws-language-select]')?.value===${JSON.stringify(language)}&&document.querySelector('[data-aws-language-select]')?.getAttribute('aria-busy')==='false'`);
  };
  const tab = async name => {
    await evaluate(`[...document.querySelectorAll('[data-aws-tab]')].find(button=>button.dataset.awsTab===${JSON.stringify(name)}).click()`);
  };
  const studyText = selector => evaluate(`(()=>{const element=document.querySelector(${JSON.stringify(selector)}).cloneNode(true);element.querySelectorAll('[data-aws-language-fixed]').forEach(node=>node.remove());return element.textContent;})()`);
  const assertTranslated = async (selector,language) => {
    const text=await studyText(selector);
    assert.ok(text.length>30);
    if(language!=='my') assert.doesNotMatch(text,/[\u1000-\u109f]/,`${selector} has no untranslated Myanmar in ${language}`);
    if(language==='ja') assert.match(text,/[\u3040-\u30ff\u4e00-\u9fff]/);
    if(language!=='ja') assert.doesNotMatch(text,/[\u3040-\u30ff\u4e00-\u9fff]/,`${selector} has no fixed Japanese in ${language}`);
    const technicalAliases=await evaluate(`import('/src/awsTechnicalTerms.js').then(module=>module.awsTechnicalTerms.flatMap(([,aliases])=>aliases))`);
    for(const alias of technicalAliases)assert.ok(!text.includes(alias),`technical term remains English: ${alias}`);
  };
  assert.equal(await evaluate(`document.querySelector('main').dataset.awsLanguage`),'my');
  const originalLesson=await studyText('.aws-chapter-body');
  await evaluate(`localStorage.setItem('jlpt:existing-setting','unchanged')`);
  for(const language of ['my','en','ja']) {
    await setLanguage(language);
    await assertTranslated('.aws-chapter-body',language);
    await assertTranslated('.aws-course-intro',language);
    await assertTranslated('.aws-beginner-guide',language);
    if(language!=='my')assert.notEqual(await studyText('.aws-chapter-body'),originalLesson);
    for(const part of ['Part 1','Part 2','Part 3','Part 4']) {
      await tab(part);
      const ids=await evaluate(`[...document.querySelectorAll('[data-aws-lesson]')].map(node=>node.dataset.awsLesson)`);
      for(const id of ids) {
        await evaluate(`document.querySelector('[data-aws-lesson="${id}"]').click()`);
        await assertTranslated('.aws-chapter-body',language);
    await assertTranslated('.aws-course-intro',language);
        await assertTranslated('.aws-beginner-guide',language);
        const notes=await evaluate(`[...document.querySelectorAll('[data-aws-note]')].map(note=>({lang:note.lang,heading:note.querySelector('h3,h4,h5')?.textContent,text:note.textContent}))`);
        assert.ok(notes.length>0,'Every chapter exposes its notes');
        for(const note of notes){assert.equal(note.lang,language);assert.equal(note.heading,'Note');if(language!=='ja')assert.doesNotMatch(note.text,/[\u3040-\u30ff\u4e00-\u9fff]/);if(language!=='my')assert.doesNotMatch(note.text,/[\u1000-\u109f]/);}
      }
    }
  }
  await tab('Part 1');
  await evaluate(`document.querySelector('[data-aws-lesson="1"]').click()`);
  await setLanguage('my');
  assert.equal(await studyText('.aws-chapter-body'),originalLesson,'Myanmar original is preserved');
  await setLanguage('en');
  await tab('Service Guide');
  await evaluate(`(()=>{const select=document.querySelector('.aws-guide-filters select');select.value='Compute';select.dispatchEvent(new Event('change',{bubbles:true}));})()`);
  await until(`document.querySelectorAll('.aws-guide-card').length<118`);
  await evaluate(`document.querySelector('.aws-guide-card details').open=true;document.querySelector('.aws-guide-card input').click()`);
  await until(`document.querySelector('.aws-guide-expanded')!==null`);
  await assertTranslated('.aws-guide-card','en');
  await setLanguage('ja');
  assert.equal(await evaluate(`document.querySelector('.aws-guide-filters select').value`),'Compute','Translated labels retain category identity');
  assert.equal(await evaluate(`document.querySelector('.aws-guide-card input').checked`),true,'Completion survives language switch');
  await assertTranslated('.aws-guide-card','ja');
  await tab('Hands-on Labs');
  await evaluate(`document.querySelector('.aws-guide-card details').open=true;document.querySelector('.aws-guide-card input').click()`);
  await assertTranslated('.aws-guide-card','ja');
  await setLanguage('en');
  assert.equal(await evaluate(`document.querySelector('.aws-guide-card input').checked`),true);
  await assertTranslated('.aws-guide-card','en');
  await tab('Architecture Diagrams');
  await evaluate(`document.querySelector('.aws-guide-card details').open=true`);
  for(const language of ['en','ja','my']) {
    await setLanguage(language);
    await assertTranslated('.aws-guide-card',language);
    for(const width of [1440,768,390]) {
      await cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:width<600});
      assert.ok(await evaluate(`document.documentElement.scrollWidth<=innerWidth`),`${language} fits ${width}`);
    }
  }
  await setLanguage('en');
  await tab('Practice');
  await evaluate(`document.querySelector('.mock-exam-actions .primary-button').click()`);
  await until(`document.querySelector('.aws-answer-letter')!==null`);
  await evaluate(`document.querySelector('.aws-answer-letter').click()`);
  const questionIndex=await evaluate(`document.querySelector('#aws-question-select').value`);
  const chosen=await evaluate(`document.querySelector('.aws-answer-letter[aria-pressed=true]').textContent`);
  for(const language of ['ja','my','en']) {
    await setLanguage(language);
    assert.equal(await evaluate(`document.querySelector('.aws-practice-session').lang`),language);
    await assertTranslated('.aws-source-body',language);
    assert.equal(await evaluate(`document.querySelector('#aws-question-select').value`),questionIndex);
    assert.equal(await evaluate(`document.querySelector('.aws-answer-letter[aria-pressed=true]').textContent`),chosen);
  }
  await evaluate(`document.querySelector('.study-session-toolbar .secondary-button').click()`);
  await until(`document.querySelector('main')!==null`);
  await tab('Mock exam');
  await evaluate(`document.querySelector('.mock-exam-actions .primary-button').click()`);
  await until(`document.querySelector('.mock-answer-option input')!==null`);
  await evaluate(`document.querySelector('.mock-answer-option input').click();document.querySelector('.mock-flag input').click()`);
  const answerName=await evaluate(`document.querySelector('.mock-answer-option input:checked').name`);
  for(const language of ['ja','my','en']) {
    await setLanguage(language);
    assert.equal(await evaluate(`document.querySelector('.mock-answer-option input:checked').name`),answerName);
    assert.equal(await evaluate(`document.querySelector('.mock-flag input').checked`),true);
    await assertTranslated('.aws-source-body',language);
    assert.equal(await evaluate(`document.querySelectorAll('.mock-question-palette button').length`),65);
  }
  await evaluate(`document.querySelector('.mock-finish-button').click()`);
  await until(`document.querySelector('dialog[open]')!==null`);
  await evaluate(`document.querySelector('.exam-confirm-actions .primary-button').click()`);
  await until(`document.querySelector('.aws-results')!==null`);
  const historyKey='aws-mock-history:local-aws-platform-check:v1';
  const history=await evaluate(`localStorage.getItem(${JSON.stringify(historyKey)})`);
  await setLanguage('ja');
  assert.equal(await evaluate(`localStorage.getItem(${JSON.stringify(historyKey)})`),history,'Language change does not submit another attempt');
  assert.equal(await evaluate(`localStorage.getItem('jlpt:existing-setting')`),'unchanged');
  await cdp('Page.navigate',{url:pageUrl});
  await until(`document.querySelector('main')?.dataset.awsLanguage==='ja'&&document.querySelector('[data-aws-language-select]')?.getAttribute('aria-busy')==='false'`);
  assert.equal(await evaluate(`document.querySelector('[data-aws-language-select]').value`),'ja','Preference survives reload');
  await evaluate(`Storage.prototype.setItem=function(){throw Error('storage disabled')}`);
  await setLanguage('en');
  assert.equal(await evaluate(`document.querySelector('main').dataset.awsLanguage`),'en','Language switch still works without writable storage');
  console.log('PASS: all 30 lessons, beginner guides and Note sections switch across Myanmar/English/Japanese with English technical terms; guide/lab/diagram translations, stable categories/completion, mobile/tablet/desktop, answers/flags/history, saved preference and storage failure.');
} finally {socket?.close();chrome.kill();await server.close();}
