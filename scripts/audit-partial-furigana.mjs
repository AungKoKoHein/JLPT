import fs from 'node:fs';import kuromoji from 'kuromoji';import {hideReadings}from'../src/studyText.js';
const tokenizer=await new Promise((ok,no)=>kuromoji.builder({dicPath:'node_modules/kuromoji/dict'}).build((e,t)=>e?no(e):ok(t)));
const hira=s=>s.replace(/[ァ-ヶ]/gu,c=>String.fromCharCode(c.charCodeAt(0)-96));const cases=new Map();let fields=0;
const corpora=['kanjiSentenceFurigana','vocabularyFurigana','practiceFurigana','studyFurigana'].flatMap(name=>Object.values(JSON.parse(fs.readFileSync(`src/${name}.json`,'utf8'))));
corpora.push(...Object.values(JSON.parse(fs.readFileSync('src/kanjiReadingExamples.json','utf8'))).flat().map(example=>example.annotated));
for(const value of corpora) {
 fields++;const plain=hideReadings(value);let cursor=0;const tokens=tokenizer.tokenize(plain).map(token=>{const start=plain.indexOf(token.surface_form,cursor);cursor=start+token.surface_form.length;return{...token,start,end:cursor};});
 for(const match of value.matchAll(/([\p{Script=Han}々][\p{Script=Han}々ぁ-ゖ]*)[（(]([ぁ-ゖァ-ヶー]+)[）)]/gu)) {
  const word=match[1];if((word.match(/\p{Script=Han}/gu)||[]).length<2)continue;
  const start=hideReadings(value.slice(0,match.index)).length,end=start+word.length;
  const ts=tokens.filter(t=>t.start>=start&&t.end<=end);
  if(!ts.length||ts[0].start!==start||ts.at(-1).end!==end||ts.some(t=>!t.reading))continue;
  const expected=ts.map(t=>hira(t.reading)).join(''),reading=hira(match[2]);
  if(expected!==reading&&expected.endsWith(reading)){
   const key=word+'|'+reading;const old=cases.get(key);if(old)old.count++;else cases.set(key,{word,reading,expected,count:1,example:value});
  }
 }
}
const result={fields,candidates:[...cases.values()]};fs.writeFileSync('.tmp-python/partial-ruby-audit.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));
