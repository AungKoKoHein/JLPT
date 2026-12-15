// Production integration check using disposable accounts only; no credentials logged.
import assert from 'node:assert/strict';
import path from 'node:path';
import fs from 'node:fs/promises';
import { createRequire } from 'node:module';
import { randomBytes } from 'node:crypto';
const cliDirectory=process.argv[2];
if(!cliDirectory)throw new Error('Pass the installed firebase-tools directory.');
const require=createRequire(path.resolve(cliDirectory,'package.json'));
const cli=require(path.resolve(cliDirectory,'lib/auth.js'));
const account=cli.getGlobalDefaultAccount();
const tokens=account.tokens.access_token&&account.tokens.expires_at>Date.now()+60000?account.tokens:await cli.getAccessToken(account.tokens.refresh_token,account.tokens.scopes);
const config=await fs.readFile(new URL('../src/firebase.js',import.meta.url),'utf8');
const apiKey=config.match(/apiKey:\s*"([^"]+)"/)[1];
const dbOrigin='https://akkh-jlpt-default-rtdb.asia-southeast1.firebasedatabase.app';
const site='https://japanese-study-akkh.vercel.app';
const records=[];
async function identity(action,body,admin=false){
 const url=admin?`https://identitytoolkit.googleapis.com/v1/projects/akkh-jlpt/accounts:${action}`:`https://identitytoolkit.googleapis.com/v1/accounts:${action}?key=${apiKey}`;
 const response=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json',...(admin?{Authorization:`Bearer ${tokens.access_token}`}:{})},body:JSON.stringify(body)});
 const result=await response.json();return {status:response.status,result};
}
async function db(location,method='GET',body){
 const response=await fetch(`${dbOrigin}/${location}.json`,{method,headers:{Authorization:`Bearer ${tokens.access_token}`,'Content-Type':'application/json'},...(body!==undefined?{body:JSON.stringify(body)}:{})});
 assert.ok(response.ok,`Database check failed: ${response.status}`);return response.json();
}
async function create(username){
 const password=randomBytes(20).toString('base64url');
 const {status,result}=await identity('signUp',{email:`${username}@users.akkh-jlpt.invalid`,password,returnSecureToken:true});
 assert.equal(status,200,'Disposable account creation failed');records.push(result.localId);
 await db(`practiceUsers/${result.localId}`,'PUT',{username,active:true,createdAt:Date.now(),createdBy:'viewer-management-integration-check'});
 return {uid:result.localId,token:result.idToken,password,username};
}
async function endpoint(method,body,token){
 const response=await fetch(`${site}/api/viewer-accounts`,{method,headers:{'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`}:{})},body:JSON.stringify(body)});
 const text=await response.text();let result;try{result=JSON.parse(text);}catch{throw new Error(`Endpoint returned HTTP ${response.status}, not JSON`);}
 return {status:response.status,result};
}

import { spawn } from 'node:child_process';
import { isViewerOnline } from '../src/viewerPresence.js';
const profile = await fs.mkdtemp(path.resolve('node_modules/.cache/presence-production-'));
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-debugging-port=0',`--user-data-dir=${profile}`,'about:blank'], {windowsHide:true,stdio:['ignore','ignore','pipe']});
let socket;
async function relay(account,path,method='GET',value) {
 const res=await fetch(`${site}/api/study-database`,{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${account.token}`},body:JSON.stringify({path,method,...(value!==undefined?{value}:{})})});
 return {status:res.status,value:await res.json()};
}
try {
 const suffix=randomBytes(5).toString('hex');
 const viewer=await create(`qa_presence_${suffix}`);
 const manager=await create(`qa_mgr_${suffix}`);
 await db(`practiceAdmins/${manager.uid}`,'PUT',true);
 assert.equal((await relay(viewer,`practicePresence/${manager.uid}/check`,'PUT',{online:true,lastSeen:{'.sv':'timestamp'}})).status,401);
 assert.equal((await relay(viewer,'practicePresence')).status,401);
 assert.equal((await relay(viewer,`practicePresence/${viewer.uid}/check`,'PUT',{online:true,lastSeen:1})).status,401);
 assert.equal((await relay(viewer,`practicePresence/${viewer.uid}/check`,'PUT',{online:true,lastSeen:{'.sv':'timestamp'}})).status,200);
 assert.ok(isViewerOnline((await relay(manager,`practicePresence/${viewer.uid}`)).value));
 assert.equal((await relay(viewer,`practicePresence/${viewer.uid}/check`,'PUT',{online:false,lastSeen:{'.sv':'timestamp'}})).status,200);
 assert.ok(!isViewerOnline((await relay(manager,`practicePresence/${viewer.uid}`)).value));
 await relay(viewer,`practicePresence/${viewer.uid}/check`,'DELETE');
 console.log('PASS: production relay supports own presence writes and manager reads; cross-user writes, viewer directory reads, and forged timestamps are denied.');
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
  const until = async (expression) => { for (let i = 0; i < 300; i++) { if (await evaluate(expression)) return; await new Promise(resolve => setTimeout(resolve, 100)); } throw Error(`Timed out: ${expression}; page: ${await evaluate("JSON.stringify({url:location.href,title:document.title,text:document.body.innerText.slice(0,400)})")}`); };
  const click = (text) => evaluate(`[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===${JSON.stringify(text)}).click()`);


 const page = async () => {
   const {browserContextId}=await send('Target.createBrowserContext');
   const {targetId}=await send('Target.createTarget',{url:'about:blank',browserContextId});
   const {sessionId}=await send('Target.attachToTarget',{targetId,flatten:true});
   const cdp=(method,params)=>send(method,params,sessionId);
   const evaluate=async expression=>{const result=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(result.exceptionDetails)throw Error('Browser evaluation failed');return result.result.value;};
   const until=async (expression, timeout=45000)=>{const deadline=Date.now()+timeout;while(Date.now()<deadline){if(await evaluate(expression))return;await new Promise(r=>setTimeout(r,250));}throw Error(`Timed out: ${expression}`);};
   const login=async account=>{
     await cdp('Page.enable');
     await cdp('Page.navigate',{url:`${site}/n3/kanji`});
     await until(`document.querySelector('#study-username') !== null`);
     await evaluate(`(()=>{const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;for(const [id,value] of ${JSON.stringify([['study-username',account.username],['study-password',account.password]])}){const input=document.getElementById(id);setter.call(input,value);input.dispatchEvent(new Event('input',{bubbles:true}));}})()`);
     await evaluate(`document.querySelector('.study-access-form').requestSubmit()`);
     await until(`document.querySelector('.study-signout-button') !== null`);
   };
   return {cdp,evaluate,until,login};
 };
 const learner=await page();
 await learner.login(viewer);
 await learner.until(`document.querySelector('.kanji-study-heading .kanji-study-number') !== null`);
 assert.equal(await learner.evaluate(`document.querySelector('.kanji-study-heading .kanji-study-number').textContent`),'1.');
 const observer=await page();
 await observer.login(manager);
 await observer.evaluate(`document.querySelector('.viewer-manager-launcher').click()`);
 const row=`[...document.querySelectorAll('.practice-user-table tbody tr')].find(row=>row.querySelector('strong')?.textContent === ${JSON.stringify(viewer.username)})`;
 const status=`${row}?.querySelector('.viewer-presence')?.textContent`;
 await observer.until(`Boolean(${row})`);
 await learner.cdp('Page.bringToFront');
 await observer.until(`${status} === 'Online'`);
 console.log('PASS: a separate manager browser session displays Online for the signed-in viewer.');
 await observer.cdp('Page.bringToFront');
 // Explicitly trigger the browser's hidden state to reproduce switching windows.
 await learner.evaluate(`Object.defineProperty(document,'visibilityState',{configurable:true,value:'hidden'});document.dispatchEvent(new Event('visibilitychange'))`);
 await new Promise(r=>setTimeout(r,6000));
 assert.equal(await observer.evaluate(status),'Online','Switching away from the learner browser must not mark an open connected session Offline');
 console.log('PASS: switching away from the viewer browser keeps the manager status Online.');
 await learner.cdp('Page.navigate',{url:'about:blank'});
 await observer.until(`${status} === 'Offline'`, 105000);
 console.log('PASS: leaving the page changes the separate manager browser status to Offline.');
 // Cached sign-in alone, with no open page, must stay Offline.
 await new Promise(r=>setTimeout(r,3000));
 assert.equal(await observer.evaluate(status),'Offline');
 await learner.cdp('Page.navigate',{url:`${site}/n3/kanji`});
 await learner.until(`document.querySelector('.study-signout-button') !== null`);
 await observer.until(`${status} === 'Online'`);
 await observer.evaluate(`sessionStorage.setItem('study-https-database','true');location.reload()`);
 await observer.until(`document.querySelector('.viewer-manager-launcher') !== null`);
 await observer.evaluate(`document.querySelector('.viewer-manager-launcher').click()`);
 await observer.until(`${status} === 'Online'`);
 console.log('PASS: the manager directory also displays Online in connection compatibility mode.');
 await learner.evaluate(`sessionStorage.setItem('study-https-database','true');location.reload()`);
 await learner.until(`document.querySelector('.study-signout-button') !== null`);
 await observer.until(`${status} === 'Online'`);
 await learner.evaluate(`document.querySelector('.study-signout-button').click()`);
 await observer.until(`${status} === 'Offline'`, 105000);
 console.log('PASS: compatibility mode and sign-out update the manager status; cached credentials alone remain Offline.');
}finally{
 socket?.close(); chrome.kill();
 for(const uid of records){
  const deleted=await identity('delete',{localId:uid},true);
  if(deleted.status!==200&&!/USER_NOT_FOUND/.test(deleted.result.error?.message||''))throw new Error('Disposable Auth account cleanup failed.');
  for(const location of ['practiceAdmins','practiceUsers','practiceSessions','practicePresence','mockExamRecords'])await db(`${location}/${uid}`,'DELETE');
 }
 console.log('Disposable account cleanup complete.');
}
