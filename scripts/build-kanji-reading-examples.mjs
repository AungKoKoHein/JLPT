import { annotateKanjiFurigana } from '../src/kanjiFurigana.js';
import fs from 'node:fs';
import kuromoji from 'kuromoji';
import { hideReadings } from '../src/studyText.js';
import { kanjiExamples } from '../src/kanjiContent.js';
import characterReadings from '../src/kanjiReadings.json' with { type: 'json' };

const tokenizer = await new Promise((resolve,reject)=>kuromoji.builder({dicPath:'node_modules/kuromoji/dict'}).build((error,value)=>error?reject(error):resolve(value)));
const hira = text => String(text||'').replace(/[ァ-ヶ]/gu,ch=>String.fromCharCode(ch.charCodeAt(0)-0x60));
const plain = text => hideReadings(String(text||'')).replace(/\|/g,'');
const split = text => hira(text).split(/[・、,／/\s]+/u).filter(Boolean);
const snapshots = ['migrations/n3-catalog.json','migrations/n2-soumatome-catalog.json','.migration-backups/language-review/n3.json'].filter(fs.existsSync).map(file=>{
  let value=JSON.parse(fs.readFileSync(file,'utf8')); if(value.payload)value=JSON.parse(value.payload);return value;
});
const cards = new Map();
const knownReadings = {...JSON.parse(fs.readFileSync('.tmp-python/kanjidic-readings.json','utf8')),...structuredClone(characterReadings)};
const displayedReadings = structuredClone(characterReadings);
const corpus = new Map();
function add(japanese,myanmar='',sourceCard='',supplemental=false) {
  const authored=String(japanese||'');
  if(!supplemental && (/[はがをにともへ][（(][ぁ-ゖァ-ヶー]+[）)]/u.test(authored)||/読み方を|読み方を書|漢字で書いて|最もよいもの|最も良いもの|答えなさい|選びなさい/u.test(authored)))return;
  japanese=plain(japanese).replace(/^\s*[［\[]\d+[］\]]\s*/u,'').trim();
  if(japanese.length<6||japanese.length>140||!/[。！？]$/u.test(japanese)||/[＿_★☆□]|[（(][^）)]+[）)]|\d[）)]/u.test(japanese))return;
  const previous=corpus.get(japanese);
  if(!previous||(!previous.myanmar&&myanmar))corpus.set(japanese,{japanese,myanmar,sourceCard,authored,supplemental});
}
for(const content of snapshots) {
  const source=[...(content.baselineKanjiChapters||[]).flatMap(ch=>ch.cards.map((card,index)=>({...card,_id:`${ch.id}:kanji:${index}`}))),...(content.kanjiCards||[])];
  for(const card of source) {
    for(const character of card.kanji.match(/\p{Script=Han}/gu)||[])cards.set(character,card);
    for(const reading of card.readings||[])if(/^\p{Script=Han}$/u.test(reading.kanji||'')) {
      const previous=knownReadings[reading.kanji]||{};
      knownReadings[reading.kanji]={on:previous.on||reading.on||'',kun:previous.kun||reading.kun||''};
      const shown=displayedReadings[reading.kanji]||{};
      displayedReadings[reading.kanji]={on:shown.on||reading.on||'',kun:shown.kun||reading.kun||''};
    }
    for(const example of kanjiExamples(card))add(example.japanese,example.myanmar,card.kanji);
    for(const word of card.words||[])add(word.sentence,word.explanation,card.kanji);
  }
  for(const card of [...(content.baselineChapters||[]).flatMap(ch=>ch.cards),...(content.cards||[])]) {
    add(card.exampleJapanese,card.exampleMyanmar);
    for(const example of card.examples||[])if(!Array.isArray(example))add(example.japanese,example.myanmar);
  }
  for(const exercise of content.baselineExercises||[])if(exercise.studyTab==='Kanji') {
    const parts=exercise.questionParts;
    const text=parts?.length===3?`${parts[0]}${/\p{Script=Han}/u.test(exercise.answer)?plain(exercise.answer):parts[1]}${parts[2]}`:exercise.question;
    add(text);
  }
}
for(const set of JSON.parse(fs.readFileSync('src/n3PracticeBank.json','utf8')))for(const q of set.questions){add(q.prompt);for(const line of (typeof q.passage==='string'?q.passage:q.passage?.text||'').split(/(?<=[。！？])/u))add(line);}
for(const entries of Object.values(JSON.parse(fs.readFileSync('src/n2KanjiLessonExamples.json','utf8'))))for(const [jp,mm]of entries)add(jp,mm);
if(fs.existsSync('source/kanji-example-supplements.txt'))for(const line of fs.readFileSync('source/kanji-example-supplements.txt','utf8').split(/\r?\n/))if(line.trim()&&!line.startsWith('#'))add(line,'','',true);

const voiced={'か':'が','き':'ぎ','く':'ぐ','け':'げ','こ':'ご','さ':'ざ','し':'じ','す':'ず','せ':'ぜ','そ':'ぞ','た':'だ','ち':'ぢ','つ':'づ','て':'で','と':'ど','は':'ば','ひ':'び','ふ':'ぶ','へ':'べ','ほ':'ぼ'};
function align(surface,reading) {
  const walk=(index,cursor,parts)=>{
    if(index===surface.length)return cursor===reading.length?parts:null;
    const ch=surface[index];
    if(!/\p{Script=Han}/u.test(ch))return reading.startsWith(hira(ch),cursor)?walk(index+1,cursor+1,parts):null;
    const data=knownReadings[ch]||{};
    const choices=[];
    for(const type of ['on','kun'])for(const raw of split(data[type])) {
      const normalized=raw.replace(/[.．-]/g,'');
      const variants=new Set([normalized]);
      if(type==='kun'&&/[ぁ-ゖ]/u.test(surface[index+1]||''))for(let n=1;n<normalized.length;n++)variants.add(normalized.slice(0,n));
      for(const v of [...variants]) {
        if(index>0&&voiced[v[0]])variants.add(voiced[v[0]]+v.slice(1));
        if(index>0&&'はひふへほ'.includes(v[0]))variants.add('ぱぴぷぺぽ'['はひふへほ'.indexOf(v[0])]+v.slice(1));
        if(/[くつちき]$/.test(v))variants.add(v.slice(0,-1)+'っ');
      }
      for(const value of variants)if(value&&reading.startsWith(value,cursor))choices.push({value,type});
    }
    choices.sort((a,b)=>b.value.length-a.value.length||(/[ぁ-ゖ]/u.test(surface[index+1]||'')?Number(b.type==='kun')-Number(a.type==='kun'):0));
    for(const choice of choices){const result=walk(index+1,cursor+choice.value.length,[...parts,{character:ch,...choice}]);if(result)return result;}
    return null;
  };
  return walk(0,0,[]);
}
const candidates=new Map();
const annotations={};
for(const entry of corpus.values()) {
  const tokens=tokenizer.tokenize(entry.japanese);
  let annotated='';let cursor=0;
  const rendered=[];
  const found=[];
  for(const token of tokens) {
    const word=token.surface_form;const start=entry.japanese.indexOf(word,cursor);
    annotated+=entry.japanese.slice(cursor,start);cursor=start+word.length;
    const annotationStart=annotated.length;
    const reading=hira(token.reading||'');
    if(/\p{Script=Han}/u.test(word)&&reading) {
      const suffix=word.match(/[ぁ-ゖ]+$/u)?.[0]||'';
      annotated+=suffix&&reading.endsWith(suffix)&&reading.length>suffix.length?`${word.slice(0,-suffix.length)}（${reading.slice(0,-suffix.length)}）${suffix}`:`${word}（${reading}）`;
      const parts=align(word,reading);
      if(parts)for(const part of parts)found.push({...part,term:word,reading,start});
    } else annotated+=word;
    rendered.push({start,end:cursor,text:annotated.slice(annotationStart)});
  }
  annotated+=entry.japanese.slice(cursor);
  const authored=[...entry.authored.matchAll(/([\p{Script=Han}々]+[ぁ-ゖ]*)[（(]([ぁ-ゖァ-ヶー]+)[）)]/gu)];
  for(const match of authored) {
    const suffix=entry.authored.slice(match.index+match[0].length).match(/^[ぁ-ゖ]+/u)?.[0]||'';
    const parts=align(match[1]+suffix,hira(match[2])+suffix);
    const start=plain(entry.authored.slice(0,match.index)).length;
    if(parts)for(const part of parts){for(let index=found.length-1;index>=0;index--)if(found[index].character===part.character&&found[index].start>=start&&found[index].start<start+match[1].length+suffix.length)found.splice(index,1);found.push({...part,term:match[1],reading:hira(match[2]),start,authored:true});}
  }
  if(authored.length) {
    const offset=plain(entry.authored).indexOf(entry.japanese);
    const explicit=authored.map(match=>{const start=plain(entry.authored.slice(0,match.index)).length-offset;return {start,end:start+match[1].length,text:match[0]};}).filter(span=>span.start>=0);
    const spans=[...rendered.filter(token=>!explicit.some(span=>token.start<span.end&&token.end>span.start)),...explicit].sort((a,b)=>a.start-b.start);
    annotated='';let end=0;
    for(const span of spans){annotated+=entry.japanese.slice(end,span.start)+span.text;end=span.end;}
    annotated+=entry.japanese.slice(end);
  }
  // Reviewed compounds and stems split by spaces in the source PDF.
  annotated=annotated.replaceAll('四捨（ししゃ）五入','四捨五入（ししゃごにゅう）')
    .replaceAll('払 って','払（はら） って').replaceAll('浮 く','浮（う） く')
    .replaceAll('乳（ち）飲み子','乳飲み子（ちのみご）').replaceAll('吸い（すい）取る','吸（す）い取（と）る')
    .replaceAll('願い（ねがい）事','願（ねが）い事（ごと）').replaceAll('貯 める','貯（た） める')
    .replaceAll('働 き','働（はたら） き').replaceAll('1 月（つき）25 日（ひ）','1 月（がつ）25 日（にち）');
  annotated=annotateKanjiFurigana(annotated);
  annotations[entry.japanese]=annotated;
  for(const target of found) {
    if(!cards.has(target.character))continue;
    if(!candidates.has(target.character))candidates.set(target.character,[]);
    candidates.get(target.character).push({...entry,annotated,...target,score:(entry.sourceCard===target.character?100:0)+(entry.myanmar?40:0)+(entry.supplemental?80:0)+(entry.supplemental&&target.authored?100:0)+(target.term===target.character?20:0)-Math.abs(entry.japanese.length-25)});
  }
}
const selected={};const missing=[];
for(const [character,card]of cards) {
  const pool=(candidates.get(character)||[]).sort((a,b)=>b.score-a.score);
  const wanted=['on','kun'].filter(type=>split(displayedReadings[character]?.[type]).length);
  const examples=[];
  for(const type of wanted) {
    const match=pool.find(item=>item.type===type&&!examples.some(example=>example.japanese===item.japanese));
    if(match)examples.push(match);else missing.push({character,type,readings:knownReadings[character]?.[type],cardId:card._id});
  }
  for(const candidate of pool)if(examples.length<2&&!examples.some(item=>item.japanese===candidate.japanese))examples.push(candidate);
  selected[character]=examples.map(({japanese,myanmar,annotated,type,term,reading})=>({japanese,myanmar,annotated,readingType:type,term,reading}));
}
fs.writeFileSync('.tmp-python/kanji-reading-example-candidates.json',JSON.stringify(selected,null,2)+'\n');
fs.writeFileSync('.tmp-python/kanji-reading-example-gaps.json',JSON.stringify(missing,null,2)+'\n');
fs.writeFileSync('src/kanjiSentenceFurigana.json',JSON.stringify(annotations,null,2)+'\n');
fs.writeFileSync('.tmp-python/kanji-all-readings.json',JSON.stringify(knownReadings,null,2)+'\n');
console.log(JSON.stringify({characters:cards.size,sentences:corpus.size,missing:missing.length,sample:missing.slice(0,12)}));
