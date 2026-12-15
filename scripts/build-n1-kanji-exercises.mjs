import fs from 'node:fs';import kuromoji from 'kuromoji';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const keys=read('source/n1-kanji-answer-keys.json');
// Corrections confirmed by the original sentence and answer key.
keys['65'].reading[14]='びこう';keys['71'].reading[14]='ぼうはてい';
fs.writeFileSync('source/n1-kanji-answer-keys.json',JSON.stringify(keys,null,2)+'\n');
const catalog=read('src/n1Catalog.json');const tokenizer=await new Promise((ok,no)=>kuromoji.builder({dicPath:'node_modules/kuromoji/dict'}).build((e,t)=>e?no(e):ok(t)));
const hira=s=>String(s||'').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60));
const reading=s=>tokenizer.tokenize(s).map(t=>hira(t.reading||t.surface_form)).join('');
const need=new Set(Object.values(keys).flatMap(k=>k.reading.flatMap(r=>[r,r.replace(/[なに]$/,'')])));
const byReading=new Map();const dict=tokenizer.token_info_dictionary;
for(let i=0;i<dict.dictionary.buffer.length;i+=10){const f=dict.getFeatures(i).split(',');const r=hira(f[8]);if(need.has(r)&&/[\p{Script=Han}]/u.test(f[0])){if(!byReading.has(r))byReading.set(r,new Set());byReading.get(r).add(f[0]);}}
const distance=(a,b)=>{let d=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){let n=[i];for(let j=1;j<=b.length;j++)n[j]=Math.min(n[j-1]+1,d[j]+1,d[j-1]+(a[i-1]!==b[j-1]));d=n;}return d[b.length];};
const clean=s=>s.replace(/[<>\\|\[\]「」『』_]/g,'').replace(/[.,、:：;；]+$/,'').trim();
const out=[],issues=[];const seen=new Set();
for(const file of fs.readdirSync('.tmp-python/n1-fix/questions')){
 const page=read('.tmp-python/n1-fix/questions/'+file);const sourceKeys=keys[page.printedPage];if(!sourceKeys)continue;
 const chapters=catalog.baselineKanjiChapters.filter(ch=>ch.sourceExercisePages?.some(r=>r.number===page.printedPage));
 for(const row of page.groups){
  const kind=page.printedPage<128&&row.y>1020?'writing':'reading';const number=Number(row.question.match(/^[^0-9]{0,3}(\d{1,2})[.,、_]?/)?.[1]);
  const answer=sourceKeys[kind]?.[number-1];if(!answer)continue;
  const ident=`${page.printedPage}:${kind}:${number}`;if(seen.has(ident))continue;
  let q=clean(row.question.replace(/^[^0-9]{0,3}\d{1,2}[.,、_]?/,''));let target=clean(row.target);
  q=q.replaceAll('人遮って','遮って').replaceAll('く<','く').replaceAll('して<','して');
  const r=kind==='reading'?answer:reading(answer);
  let candidate;
  if(kind==='reading'){
   const tokens=tokenizer.tokenize(q);
   for(let i=0;i<tokens.length;i++){let v='',surface='';for(let j=i;j<Math.min(i+7,tokens.length);j++){v+=hira(tokens[j].reading||tokens[j].surface_form);surface+=tokens[j].surface_form;if(v===r&&/\p{Script=Han}/u.test(surface)){candidate=surface;break;}if(v.length>r.length)break;}if(candidate)break;}
   if(!candidate){const c=[...(byReading.get(r)||[])];if(/[なに]$/.test(r))for(const stem of byReading.get(r.slice(0,-1))||[])c.push(stem+r.slice(-1));
    c.sort((a,b)=>distance(target,a)-distance(target,b));if(c[0]&&distance(target,c[0])<=Math.max(1,Math.floor(target.length/3))){candidate=c[0];if(q.includes(target))q=q.replace(target,candidate);}
   }
  }else{
   if(q.includes(r))candidate=r;
   else if(target&&q.includes(target)&&distance(target,r)<=2){q=q.replace(target,r);candidate=r;}
  }
  if(!candidate||!q.includes(candidate)||row.confidence<75){issues.push({page:page.printedPage,kind,number,q,target,answer,reason:'Target or sentence needs source review'});continue;}
  target=candidate;const pos=q.indexOf(target);const parts=[q.slice(0,pos),target,q.slice(pos+target.length)];
  let assigned=chapters.filter(ch=>ch.cards.some(c=>[...target,...answer].includes(c.kanji)));if(!assigned.length)assigned=chapters;
  for(const ch of assigned){out.push({_id:`${ch.id}:pdf-review:${page.printedPage}:${kind}:${number}`,chapterId:ch.id,studyTab:'Kanji',section:kind==='reading'?'Read the kanji':'Write the kanji',question:q,questionParts:parts,answer,sourceKind:'book-exercise',sourceReferences:[{book:'N1 Kanji Master',page:page.printedPage,pdfPage:page.page,group:kind==='reading'?1:2,number,answerKeyPdfPages:sourceKeys.keyPdfPages}]});}
  seen.add(ident);
 }
}
fs.writeFileSync('source/n1-kanji-exercises.json',JSON.stringify(out,null,2)+'\n');fs.writeFileSync('.tmp-python/n1-fix/kanji-exercise-review.json',JSON.stringify(issues,null,2)+'\n');
console.log({questions:out.length,canonicalQuestions:seen.size,review:issues.length,chapters:new Set(out.map(x=>x.chapterId)).size});
