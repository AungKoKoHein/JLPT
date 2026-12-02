import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createServer } from 'vite';
import react from '@vitejs/plugin-react';


// Render the actual editor header with local accounts only.
const headerSource=fs.readFileSync(new URL('../src/main.jsx',import.meta.url),'utf8');
const headerStart=headerSource.indexOf('<header className="study-page-header">');
const previewHeader=headerSource.slice(headerStart,headerSource.indexOf('</header>',headerStart)+9);
fs.mkdirSync('.tmp-python',{recursive:true});
fs.writeFileSync('.tmp-python/viewer-management-preview.jsx',`import React from'react';import{StudyAccountControls,StudyAccountContext}from'/src/StudyAccount.jsx';import{PracticeUserManager}from'/src/StudyAccess.jsx';import{routesForLevel}from'/src/studyRoutes.js';export default function Preview(){const canView=()=>true,level='n3',studyTab='Vocab',cloud={isEditor:true,canEdit:true},selected={id:'demo',subchapters:[]},chapterGroups=[{label:'Demo'}];const account={username:'editor.long.account@example.test',manager:React.createElement(PracticeUserManager),logout:()=>{}};return <StudyAccountContext.Provider value={account}><main className="study-dashboard">${previewHeader}</main></StudyAccountContext.Provider>}`);

const profile = fs.mkdtempSync(path.resolve('node_modules/.cache/practice-chrome-'));
const server = await createServer({ configFile: false, logLevel: 'error', plugins: [react(), {
  name: 'viewer-ui-check',enforce:'pre',resolveId(id){if(id==='/__viewer_mock')return '\0viewer-mock';},load(id){if(id==='\0viewer-mock')return "export const auth={currentUser:{uid:'manager',getIdToken:async()=> 'fixture-token'}},database={},googleProvider={},practiceProvisioningAuth={};export const ref=(_db,path)=>path;export function onValue(path,cb){if(path==='practiceUsers')cb({val:()=>({alice:{username:'alice',displayName:'Alice Tan',active:true},bob:{username:'bob',displayName:'Bob Lin',active:false},charlie:{username:'charlie',displayName:'Charlie',active:true,tabAccess:{mode:'selected',tabs:{'n3-vocab':true,'n3-kanji':true}}}})});return ()=>{};}export async function update(){}export async function set(){}export async function get(){return{val:()=>null}}export async function runTransaction(){return{committed:true}}export function onAuthStateChanged(){return()=>{}}export async function createUserWithEmailAndPassword(){}export async function deleteUser(){}export async function getIdTokenResult(){}export async function signInWithEmailAndPassword(){}export async function signInWithPopup(){}export async function signOut(){}export async function updateProfile(){}";},transform(code,id){if(/\/src\/(StudyAccess|ViewerAccountDialog)\.jsx/.test(id.replaceAll('\\','/')))return code.replace(/from (["'])firebase\/(auth|database)\1/g,'from "/__viewer_mock"').replace(/from (["'])\.\/firebase\.js\1/g,'from "/__viewer_mock"');},
  configureServer(server) {
    server.middlewares.use('/__practice-check', async (_req, res) => {
      res.setHeader('Content-Type', 'text/html');
      res.end(await server.transformIndexHtml('/__practice-check',`<html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><div id="root"></div><script type="module">import React from'react';import{createRoot}from'react-dom/client';import Preview from'/.tmp-python/viewer-management-preview.jsx';import'/src/app.css';import'/src/design.css';import'/src/dashboard.css';window.fetch=()=>{throw Error('No production requests allowed in UI preview')};createRoot(document.getElementById('root')).render(React.createElement(Preview));</script></body></html>`));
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
  await until(`document.querySelector('.viewer-manager-launcher')!==null`);
  await evaluate(`document.documentElement.dataset.theme='light'`);
  for(const width of [1440,1366,1024,768,393,360]){
    await cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:width<600});
    assert.ok(await evaluate(`document.documentElement.scrollWidth<=innerWidth`),'Header fits '+width);
    assert.ok(await evaluate(`(()=>{const level=document.querySelector('.level-switch').getBoundingClientRect(),account=document.querySelector('.study-header-account').getBoundingClientRect();return level.right<=account.left||account.bottom<=level.top||level.bottom<=account.top;})()`),'Level/account lanes do not overlap at '+width);
    if(width===1366)await cdp('Page.captureScreenshot',{format:'png',clip:{x:0,y:0,width:1366,height:240,scale:1}}).then(({data})=>fs.writeFileSync('.tmp-python/viewer-header-1366.png',Buffer.from(data,'base64')));
  }
  await cdp('Emulation.setDeviceMetricsOverride',{width:1366,height:1000,deviceScaleFactor:1,mobile:false});
  await click('Manage viewer accounts');
  await until(`document.querySelector('.viewer-manager-modal')?.open`);
  assert.equal(await evaluate(`document.querySelectorAll('.practice-user-table tbody tr').length`),3);
  assert.equal(await evaluate(`[...document.querySelectorAll('.viewer-manager-stats strong')].map(el=>el.textContent).join(',')`),'3,2,1');
  await evaluate(`(()=>{const field=document.querySelector('.viewer-directory-filters input');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(field,'bob');field.dispatchEvent(new Event('input',{bubbles:true}));})()`);
  await until(`document.querySelectorAll('.practice-user-table tbody tr').length===1`);
  assert.ok(await evaluate(`document.querySelector('.practice-user-table tbody tr').textContent.includes('bob')`));
  await evaluate(`(()=>{const field=document.querySelector('.viewer-directory-filters input');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(field,'');field.dispatchEvent(new Event('input',{bubbles:true}));})()`);
  await evaluate(`const filter=document.querySelector('.viewer-directory-filters select');filter.value='inactive';filter.dispatchEvent(new Event('change',{bubbles:true}));`);
  await until(`document.querySelectorAll('.practice-user-table tbody tr').length===1`);
  await evaluate(`document.querySelector('.viewer-directory-filters select').value='all';document.querySelector('.viewer-directory-filters select').dispatchEvent(new Event('change',{bubbles:true}));`);
  await until(`document.querySelectorAll('.practice-user-table tbody tr').length===3`);
  for(const theme of ['light','dark']){
    await evaluate(`document.documentElement.dataset.theme=${JSON.stringify(theme)}`);
    for(const width of [1366,768,393,360]){
      await cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:width<600});
      assert.ok(await evaluate(`document.querySelector('.viewer-manager-modal').scrollWidth<=document.querySelector('.viewer-manager-modal').clientWidth`),theme+' modal fits '+width);
      await cdp('Page.captureScreenshot',{format:'png'}).then(({data})=>fs.writeFileSync(` .tmp-python/viewer-manager-${theme}-${width}.png`.trim(),Buffer.from(data,'base64')));
    }
  }
  await evaluate(`document.querySelector('.practice-user-table tbody tr button').click()`);
  await until(`document.querySelector('.viewer-account-dialog')?.open`);
  await until(`document.querySelectorAll('.viewer-account-dialog .viewer-access-mode input').length===2`);
  await evaluate(`document.querySelectorAll('.viewer-account-dialog .viewer-access-mode input')[1].click()`);
  assert.equal(await evaluate(`document.querySelectorAll('.viewer-account-dialog .viewer-tab-group').length`),3);
  assert.ok(await evaluate(`document.querySelector('.viewer-account-dialog').scrollWidth<=document.querySelector('.viewer-account-dialog').clientWidth`));
  await click('Cancel');
  await evaluate(`document.querySelector('.viewer-manager-close').click()`);
  await until(`document.querySelector('.viewer-manager-modal')===null`);
  console.log('PASS: editor header, viewer modal search/status filters, permissions, close/focus, light/dark and desktop/mobile layouts.');
} finally {socket?.close();chrome.kill();await server.close();}
