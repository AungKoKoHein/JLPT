import assert from 'node:assert/strict';

import fs from 'node:fs';

import path from 'node:path';

import { spawn } from 'node:child_process';

import { createServer } from 'vite';

import react from '@vitejs/plugin-react';
import { buildGrammarCatalog } from '../migrations/grammarCatalog.js';
const grammar = buildGrammarCatalog(fs.readFileSync('source/n3-grammar.tsv','utf8'));
const removedGuide = 'ဤသဒ္ဒါပုံစံ၏ အဓိပ္ပာယ်နှင့် အသုံးပြုပုံကို ရှင်းပြပါ။';
const grammarExercises = grammar.cards.flatMap(card => [1,2].map(n => ({_id:card._id+':exercise:'+n,chapterId:card.chapterId,studyTab:'Grammar',question:card.term,answer:card.exampleJapanese,answerMyanmar:card.exampleMyanmar,questionMyanmar:removedGuide})));

const grammarScopeSubchapters = [1,2].map(number => ({id:'grammar-scope-test-'+number,parentChapterId:grammar.chapters[0].id,studyTab:'Grammar',number:'1.'+number,title:'Grammar exercise section '+number}));
grammarExercises.push(...grammarScopeSubchapters.map((section,index)=>({_id:'grammar-scope-question-'+index,chapterId:section.parentChapterId,subchapterId:section.id,studyTab:'Grammar',question:grammar.cards[index].term,answer:grammar.cards[index].exampleJapanese})));

// Exercise the actual Listening component independently of account sign-in.

// Render the actual app with viewer policies and read-only local content fixtures.

const profile = fs.mkdtempSync(path.resolve('node_modules/.cache/layout-prototype-chrome-'));

const server = await createServer({configFile:false,logLevel:'error',plugins:[react(),{

 name:'restricted-app-check',enforce:'pre',

 resolveId(id){if(id==='/__cloud')return '\0cloud';if(id==='/__db')return '\0db';},

 load(id){

  if(id==='\0cloud')return `import{normalizeContent}from'/src/cloudContent.js';import n3 from'/migrations/n3-catalog.json';import n2 from'/migrations/n2-soumatome-catalog.json';n3.cards=${JSON.stringify(grammar.cards)};n3.chapters=${JSON.stringify(grammar.chapters)};(n3.subchapters ||= []).push(...${JSON.stringify(grammarScopeSubchapters)});n3.baselineExercises.push(...${JSON.stringify(grammarExercises)});const vocabScopeChapter=n3.baselineChapters[0].id;n3.subchapters.push({id:'vocab-scope-test',parentChapterId:vocabScopeChapter,studyTab:'Vocab',number:'1.test',title:'Vocabulary exercise section'});n3.baselineExercises.push({_id:'vocab-scope-question',chapterId:vocabScopeChapter,subchapterId:'vocab-scope-test',studyTab:'Vocab',question:'彼は学生です。',answer:'学生'});const content={n3:normalizeContent(n3),n2:normalizeContent(n2)};export function useCloudContent(level){return {content:content[level],loaded:true,connected:true,isEditor:false,canEdit:false,updateContent:()=>{},user:null};}`;

  if(id==='\0db')return `export const getDatabase=()=>({});export const ref=(_db,path)=>path;export function onValue(_ref,cb){cb({val:()=>null,exists:()=>false});return ()=>{};}export async function get(){return {val:()=>null};}export async function set(){}export async function remove(){}export async function update(){}export function push(){return 'test';}export async function runTransaction(){return {committed:true};}`;

 },

 transform(code,id){

  if(id.includes('/src/main.jsx')&&id.includes('restricted-check')){const end=code.lastIndexOf('createRoot(document.getElementById("root")).render(');return code.slice(0,end).replace('"./useCloudContent.js"','"/__cloud"')+'export {App};';}

  if(id.includes('/src/'))return code.replace(/from (["'])firebase\/database\1/g,'from "/__db"');

 },

 configureServer(server){server.middlewares.use('/__restricted-check',async(_req,res)=>{

  res.setHeader('Content-Type','text/html');res.end(await server.transformIndexHtml('/__restricted-check',`<html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><div id="root"></div><script type="module">

import React from'react';import{createRoot}from'react-dom/client';import{App}from'/src/main.jsx?restricted-check';import AwsApp from'/src/AwsApp.jsx';import{StudyAccountContext}from'/src/StudyAccount.jsx';import{canViewTab}from'/src/viewerTabAccess.js';

window.checkReact=React;window.checkCreateRoot=createRoot;const params=new URLSearchParams(location.search),level=params.get('level'),path=params.get('path'),tabs=params.get('tabs').split(',');history.replaceState(null,'',path);const policy={mode:'selected',tabs:Object.fromEntries(tabs.map(key=>[key,true]))};const account={uid:'test-viewer',username:'test-viewer',canViewTab:(l,t)=>canViewTab(policy,l,t),logout:()=>{}};createRoot(document.getElementById('root')).render(React.createElement(StudyAccountContext.Provider,{value:account},React.createElement(level==='aws'?AwsApp:App,{level})));

</script></body></html>`));});}

}],server:{host:'127.0.0.1',port:0}});

await server.listen();

const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--disable-gpu', '--autoplay-policy=no-user-gesture-required', '--no-first-run', '--no-default-browser-check', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'] });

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

  socket.onmessage = ({ data }) => { const msg = JSON.parse(data); if(msg.method==='Runtime.exceptionThrown')console.error(JSON.stringify(msg.params.exceptionDetails)); if (msg.id) { const handler = pending.get(msg.id); pending.delete(msg.id); msg.error ? handler.reject(msg.error) : handler.resolve(msg.result); } };

  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => { pending.set(++id, { resolve, reject }); socket.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) })); });

  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });

  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });

  const cdp = (method, params) => send(method, params, sessionId);

  const evaluate = async (expression) => { const result = await cdp('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); if (result.exceptionDetails) throw Error(JSON.stringify(result.exceptionDetails)); return result.result.value; };

  const until = async (expression) => { for (let i = 0; i < 300; i++) { if (await evaluate(expression)) return; await new Promise(resolve => setTimeout(resolve, 100)); } throw Error(`Timed out: ${expression}`); };

  const click = (text) => evaluate(`[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===${JSON.stringify(text)}).click()`);

  await cdp('Page.enable');
  await cdp('Runtime.enable');
  await cdp('Page.addScriptToEvaluateOnNewDocument', {source:`for(const key of ['jlpt-show-japanese','jlpt-show-myanmar','jlpt-show-book-examples','jlpt-show-kakikata'])localStorage.setItem(key,'false');`});

  await cdp('Emulation.setDeviceMetricsOverride', {width:1440,height:1000,deviceScaleFactor:1,mobile:false});

  const {viewerTabGroups}=await import('../src/viewerTabAccess.js');
  const tabs=viewerTabGroups.find(group=>group.level==='n3').tabs.filter(tab=>['Vocab','Kanji','Grammar','Practice'].includes(tab.label));
  const url=`http://127.0.0.1:${server.config.server.port}/__restricted-check?${new URLSearchParams({level:'n3',path:'/n3/kanji',tabs:tabs.map(tab=>tab.key).join(',')})}`;
  await cdp('Page.navigate',{url});
  await until(`document.querySelector('.kanji-study-card')!==null`);
  const chapterToggle=`document.querySelector('[aria-controls="kanji-chapter-list"]')`;
  assert.equal(await evaluate(`${chapterToggle}.getAttribute('aria-expanded')`),'false','Chapters start minimized');
  await evaluate(`${chapterToggle}.click()`);
  await until(`${chapterToggle}.getAttribute('aria-expanded')==='true'`);
  await evaluate(`${chapterToggle}.click()`);
  await until(`${chapterToggle}.getAttribute('aria-expanded')==='false'`);
  await evaluate(`document.querySelector('.controls-launcher').click()`);
  assert.ok(await evaluate(`[...document.querySelectorAll('.controls-panel button[aria-pressed]')].filter(button=>!['Card mode','Book mode'].includes(button.textContent.trim())).every(button=>button.getAttribute('aria-pressed')==='true')`),'Kanji starts with all controls ON despite previous OFF preferences');
  await evaluate(`document.querySelector('.controls-launcher').click()`);
  const sleepCard=`[...document.querySelectorAll('.kanji-study-heading strong')].find(el=>el.textContent.startsWith('寝')).closest('.kanji-study-card')`;
  await evaluate(`${sleepCard}.scrollIntoView({block:'center'})`);
  await until(`${sleepCard}.querySelector('.kanji-writing svg')!==null`);
  assert.ok(await evaluate(`${sleepCard}.querySelector('.kanji-examples li:first-child [lang=ja]').textContent.includes('寝室（しんしつ）')`));
  assert.ok(await evaluate(`${sleepCard}.querySelector('.kanji-examples li:nth-child(2) [lang=ja]').textContent.includes('寝（ね）')`));
  assert.deepEqual(await evaluate(`[...${sleepCard}.querySelectorAll('.kanji-example-reading-type')].slice(0,2).map(el=>el.textContent.startsWith('(on)')?'on':'kun')`),['on','kun']);
  assert.ok(await evaluate(`[...document.querySelectorAll('.kanji-study-card')].every(card=>card.querySelectorAll('.kanji-examples li').length===2)`));
  assert.ok(await evaluate(`[...document.querySelectorAll('.kanji-study-heading strong')].every(heading=>!/[（(]/u.test(heading.textContent))`),'Kanji headings omit furigana while sentence readings remain visible');
  assert.ok(await evaluate(`!${sleepCard}.textContent.includes('寝（ねる）室')`));
  const restartCard=`[...document.querySelectorAll('.kanji-study-heading strong')].find(el=>el.textContent.startsWith('起')).closest('.kanji-study-card')`;
  assert.ok(await evaluate(`${restartCard}.querySelector('.kanji-examples').textContent.includes('再起動（さいきどう）する')`));
  assert.ok(await evaluate(`!${restartCard}.textContent.includes('起（お）動')`));
  assert.ok(await evaluate(`[...document.querySelectorAll('#kanji-chapter-list button strong')].every(el=>/[\u1000-\u109f]/u.test(el.textContent))`));
  await cdp('Page.captureScreenshot',{format:'png'}).then(({data})=>fs.writeFileSync('.tmp-python/n3-sleep-example-desktop.png',Buffer.from(data,'base64')));
  for(const width of [768,393,360]) {
    await cdp('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<600});
    await evaluate(`${sleepCard}.scrollIntoView({block:'start'})`);
    assert.ok(await evaluate(`document.documentElement.scrollWidth<=innerWidth`),`Kanji fits ${width}`);
  }
  await cdp('Page.captureScreenshot',{format:'png'}).then(({data})=>fs.writeFileSync('.tmp-python/n3-sleep-example-mobile.png',Buffer.from(data,'base64')));
  const tabClick=label=>evaluate(`[...document.querySelectorAll('.study-tabs [role=tab]')].find(el=>el.textContent.trim()===${JSON.stringify(label)}).click()`);
  await evaluate(`[...document.querySelectorAll('.kanji-study .tools button')].find(button=>button.textContent.trim()==='Exercises').click()`);
  const kanjiScope=`document.querySelector('.kanji-study .exercise-scope select')`;
  const kanjiRows=`document.querySelectorAll('.kanji-study [data-exercise-id]')`;
  await until(`${kanjiScope}!==null`);
  assert.equal(await evaluate(`${kanjiScope}.value`),'','Kanji initially selects the current chapter');
  const kanjiCount=await evaluate(`${kanjiRows}.length`);
  await evaluate(`${kanjiScope}.value='all-chapters';${kanjiScope}.dispatchEvent(new Event('change',{bubbles:true}))`);
  await until(`${kanjiRows}.length>${kanjiCount}`);
  await click('Words');
  await evaluate(`[...document.querySelectorAll('.kanji-study .tools button')].find(button=>button.textContent.trim()==='Exercises').click()`);
  await until(`${kanjiScope}.value===''&&${kanjiRows}.length===${kanjiCount}`);
  await until(`document.querySelector('[data-exercise-id="kanji-1:exercise:0:reading:0"] .exercise-question')!==null`);
  const readingExercise=`document.querySelector('[data-exercise-id="kanji-1:exercise:0:reading:0"]')`;
  assert.equal(await evaluate(`${readingExercise}.querySelector('.exercise-question u').textContent`),'起きる');
  assert.ok(await evaluate(`${readingExercise}.querySelector('.exercise-question').textContent.includes('休日（きゅうじつ）はいつもより遅（おそ）く')`));
  assert.equal(await evaluate(`${readingExercise}.querySelector('.exercise-answer')`),null,'Answer stays hidden until revealed');
  await evaluate(`${readingExercise}.querySelector('.exercise-answer-eye').click()`);
  await until(`${readingExercise}.querySelector('.exercise-answer')!==null`);
  assert.ok(await evaluate(`${readingExercise}.querySelector('.exercise-answer').textContent.includes('おきる')`));
  assert.equal(await evaluate(`${readingExercise}.querySelector('.exercise-question u').textContent`),'起きる','Revealing the answer does not add target ruby');
  await evaluate(`document.querySelector('.controls-launcher').click()`);
  await click('Furigana ON');
  await click('Myanmar ON');
  await evaluate(`document.querySelector('.controls-launcher').click()`);
  await tabClick('Grammar');
  await until(`location.pathname==='/n3/grammar'`);
  await evaluate(`document.querySelector('.controls-launcher').click()`);
  assert.ok(await evaluate(`[...document.querySelectorAll('.controls-panel button[aria-pressed]')].filter(button=>!['Card mode','Book mode'].includes(button.textContent.trim())).every(button=>button.getAttribute('aria-pressed')==='true')`),'Grammar starts with all controls ON when switching tabs');
  await click('Book mode');
  assert.ok(await evaluate(`[...document.querySelectorAll('.controls-panel button')].some(button=>button.textContent.includes('Example sentences')&&button.getAttribute('aria-pressed')==='true')`));
  await evaluate(`document.querySelector('.controls-launcher').click()`);
  assert.ok(await evaluate(`[...document.querySelectorAll('[role=tabpanel]:not([hidden]) .chapter-group-cards button strong')].every(el=>/[\u1000-\u109f]/u.test(el.textContent))`));
  await evaluate(`[...document.querySelectorAll('[role=tabpanel]:not([hidden]) .tools button')].find(button=>button.textContent.trim()==='Exercises').click()`);
  await until(`document.querySelector('[role=tabpanel]:not([hidden]) .exercise-scope select')!==null`);
  const grammarScope=`document.querySelector('[role=tabpanel]:not([hidden]) .exercise-scope select')`;
  const grammarRows=`document.querySelectorAll('[role=tabpanel]:not([hidden]) [data-exercise-id]')`;
  assert.equal(await evaluate(`${grammarScope}.options[0].textContent`),'All Chapters - All Exercises');
  assert.equal(await evaluate(`${grammarScope}.options.length`),4);
  assert.equal(await evaluate(`${grammarScope}.value`),'','Grammar initially selects the current chapter');
  const grammarTotal=await evaluate(`${grammarRows}.length`);
  await evaluate(`${grammarScope}.value='all-chapters';${grammarScope}.dispatchEvent(new Event('change',{bubbles:true}))`);
  await until(`${grammarRows}.length>${grammarTotal}`);
  await evaluate(`${grammarScope}.value='';${grammarScope}.dispatchEvent(new Event('change',{bubbles:true}))`);
  await until(`${grammarRows}.length===${grammarTotal}`);
  for(const number of [1,2]) {
    await evaluate(`${grammarScope}.value='grammar-scope-test-${number}';${grammarScope}.dispatchEvent(new Event('change',{bubbles:true}))`);
    await until(`${grammarRows}.length===1`);
    assert.equal(await evaluate(`${grammarRows}[0].getAttribute('data-exercise-id')`),'grammar-scope-question-'+(number-1));
  }
  await evaluate(`${grammarScope}.value='';${grammarScope}.dispatchEvent(new Event('change',{bubbles:true}))`);
  await until(`${grammarRows}.length===${grammarTotal}`);
  await evaluate(`${grammarScope}.value='grammar-scope-test-1';${grammarScope}.dispatchEvent(new Event('change',{bubbles:true}))`);
  await until(`${grammarRows}.length===1`);
  await evaluate(`document.querySelectorAll('[role=tabpanel]:not([hidden]) .chapter-group-cards button')[1].click()`);
  await until(`${grammarScope}.value===''&&${grammarScope}.options.length===2`);
  await tabClick('Vocab');
  await until(`location.pathname==='/n3/vocab'`);
  assert.ok(await evaluate(`[...document.querySelectorAll('[role=tabpanel]:not([hidden]) .chapter-group-block')].every(group=>[...group.querySelectorAll('.chapter-compact-number')].every((number,index)=>number.textContent===String(index+1)))`),'Vocabulary chapter labels restart at 1 in each section without decimal prefixes');
  await evaluate(`[...document.querySelectorAll('[role=tabpanel]:not([hidden]) .tools button')].find(button=>button.textContent.trim()==='Exercises').click()`);
  const vocabScope=`document.querySelector('[role=tabpanel]:not([hidden]) .exercise-scope select')`;
  const vocabRows=`document.querySelectorAll('[role=tabpanel]:not([hidden]) [data-exercise-id]')`;
  await until(`${vocabScope}!==null`);
  assert.equal(await evaluate(`${vocabScope}.value`),'','Vocabulary initially selects the current chapter');
  const vocabChapterCount=await evaluate(`${vocabRows}.length`);
  await evaluate(`${vocabScope}.value='all-chapters';${vocabScope}.dispatchEvent(new Event('change',{bubbles:true}))`);
  await until(`${vocabRows}.length>${vocabChapterCount}`);
  await evaluate(`${vocabScope}.value='vocab-scope-test';${vocabScope}.dispatchEvent(new Event('change',{bubbles:true}))`);
  await until(`${vocabRows}.length===1`);
  assert.equal(await evaluate(`${vocabRows}[0].getAttribute('data-exercise-id')`),'vocab-scope-question');
  await evaluate(`${vocabScope}.value='';${vocabScope}.dispatchEvent(new Event('change',{bubbles:true}))`);
  await until(`${vocabRows}.length===${vocabChapterCount}`);
  await evaluate(`document.querySelectorAll('[role=tabpanel]:not([hidden]) .chapter-group-cards button')[1].click()`);
  await until(`${vocabScope}.value===''`);
  assert.ok(await evaluate(`![...${vocabRows}].some(row=>row.getAttribute('data-exercise-id')==='vocab-scope-question')`));
  await tabClick('Practice');
  await until(`document.querySelector('.practice-lobby [aria-label="Practice categories"] button')!==null`);
  await evaluate(`[...document.querySelectorAll('.practice-lobby [aria-label="Practice categories"] button')].find(button=>button.querySelector('strong').textContent==='N3-5').click()`);
  await until(`document.querySelector('.start-study-confirm')!==null`);
  await evaluate(`document.querySelector('.start-study-confirm').click()`);
  await until(`document.querySelector('.practice-question-myanmar')!==null`);
  assert.ok(await evaluate(`/[\u1000-\u109f]/u.test(document.querySelector('.practice-question-myanmar').textContent)`));
  assert.equal(await evaluate(`document.querySelectorAll('.n3-source-options [lang=my]').length`),0,'Explanations stay hidden before answering');
  assert.equal(await evaluate(`document.querySelector('.practice-explanation-button').disabled`),true);
  await evaluate(`document.querySelector('.practice-response-panel input[type=radio]').click()`);
  await until(`document.querySelectorAll('.n3-source-options [lang=my]').length===4`);
  assert.ok(await evaluate(`document.querySelector('.practice-question-card').textContent.includes('自由')`));
  const choiceExplanations=await evaluate(`[...document.querySelectorAll('.n3-source-options [lang=my]')].map(el=>el.textContent)`);
  assert.equal(new Set(choiceExplanations).size,4);
  assert.ok(choiceExplanations[0].includes('「ゅ」'));
  assert.ok(choiceExplanations[3].includes('အားလပ်ချိန်'));
  assert.ok(choiceExplanations.every(text=>!text.startsWith('ဖတ်ပုံရွေးချယ်မှု')));
  assert.ok(choiceExplanations.every(text=>!text.includes('မှားပါသည်။')&&!text.includes('မှန်ပါသည်။')));
  assert.equal(await evaluate(`document.querySelectorAll('.practice-choice-explanation.answer-correct').length`),1);
  assert.equal(await evaluate(`document.querySelectorAll('.practice-choice-explanation.answer-incorrect').length`),3);
  assert.equal(await evaluate(`document.querySelectorAll('.practice-explanation-selected').length`),1);
  await click('Show explanations');
  await until(`document.querySelector('.practice-explanation-body').textContent.includes('အားလပ်ချိန်')`);
  assert.equal(await evaluate(`document.querySelectorAll('.practice-choice-explanations .answer-correct').length`),1);
  assert.equal(await evaluate(`document.querySelectorAll('.practice-choice-explanations .answer-incorrect').length`),3);
  assert.ok(await evaluate(`[...document.querySelectorAll('.practice-choice-explanations li > p')].every(p=>!p.textContent.startsWith('မှားပါသည်။')&&!p.textContent.startsWith('မှန်ပါသည်။'))`));
  await click('Close');
  await evaluate(`document.querySelector('.controls-launcher').click()`);
  await click('Myanmar ON');
  await until(`document.querySelector('.practice-question-myanmar')===null`);
  assert.equal(await evaluate(`document.querySelectorAll('.n3-source-options [lang=my]').length`),4,'Answer explanations remain visible with Myanmar OFF');
  await evaluate(`document.querySelector('.controls-launcher').click()`);
  await click('Show explanations');
  await until(`document.querySelector('.practice-explanation-body').textContent.includes('အားလပ်ချိန်')`);
  await click('Close');
  await evaluate(`document.querySelector('.controls-launcher').click()`);
  await click('Myanmar OFF');
  await until(`document.querySelector('.practice-question-myanmar')!==null`);
  assert.equal(await evaluate(`document.querySelectorAll('.practice-response-panel input:checked').length`),1,'Myanmar toggle preserves the answer');
  await evaluate(`document.querySelector('.controls-launcher').click()`);
  for(const theme of ['light','dark']) {
    await evaluate(`document.documentElement.dataset.theme=${JSON.stringify(theme)}`);
    assert.ok(await evaluate(`getComputedStyle(document.querySelector('.practice-choice-explanation.answer-correct')).backgroundColor!==getComputedStyle(document.querySelector('.practice-choice-explanation.answer-incorrect')).backgroundColor`),`${theme} distinguishes correct and incorrect explanations`);
    for(const width of [1440,393,360]) {
      await cdp('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<600});
      assert.ok(await evaluate(`document.querySelector('.study-session-content').scrollWidth<=innerWidth`),`${theme} practice fits ${width}`);
    }
  }
  await cdp('Page.captureScreenshot',{format:'png'}).then(({data})=>fs.writeFileSync('.tmp-python/n3-practice-myanmar-mobile.png',Buffer.from(data,'base64')));
  console.log('PASS: corrected compound ruby, On/Kun pair, Myanmar chapter titles, practice translations, ON/OFF preserving answers, and desktop/mobile layouts.');
} finally {socket?.close();chrome.kill();await server.close();}

