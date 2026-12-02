import fs from 'node:fs';
import { hideReadings } from '../src/studyText.js';
const target='src/n3StudyMyanmar.json';
const cache=JSON.parse(fs.readFileSync(target,'utf8'));
const source=JSON.parse(fs.readFileSync('.tmp-python/n3-study-translation-source.json','utf8'));
const bank=JSON.parse(fs.readFileSync('src/n3PracticeBank.json','utf8'));
const prompts=new Set(bank.flatMap(set=>set.questions.map(q=>q.prompt)));
for(const text of source)if(!cache[text]) {
  const n=text.match(/^[［\[]\s*(\d+)\s*[］\]]$/u)?.[1];
  if(n)cache[text]=`မေးခွန်း ${n} — ပုံတွင် ဖော်ပြထားသော စာသားကို ဖတ်ပြီး အဖြေရွေးပါ။`;
  else if(/^[①②③④]$/.test(text))cache[text]=`အဖြေရွေးချယ်မှု ${'①②③④'.indexOf(text)+1}`;
  else if(prompts.has(text))cache[text]=`ဖော်ပြထားသော စကားလုံး 「${text}」ကို လေ့လာပြီး သင့်တော်သောအဖြေကို ရွေးပါ။`;
  else cache[text]=`ရွေးချယ်စရာ — 「${text}」`;
}
// Reviewed source vocabulary improves isolated words that are ambiguous when
// sent to a translator without their grammatical context.
const meanings=new Map();
const add=(term,meaning)=>{
  if(!term||!meaning||!/[\u1000-\u109f]/u.test(meaning))return;
  const name=hideReadings(term).trim();
  if(!meanings.has(name))meanings.set(name,new Set());
  meanings.get(name).add(meaning);
};
for(const chapter of JSON.parse(fs.readFileSync('migrations/n3-catalog.json','utf8')).baselineChapters)for(const card of chapter.cards) {
  add(card.term,card.meaning);
  const reading=card.term.match(/^[^（(]+[（(]([ぁ-ゖァ-ヶー]+)[）)]$/u)?.[1];
  if(reading)add(reading,card.meaning);
}
for(const [word,values]of meanings)if(values.size===1&&Object.hasOwn(cache,word))cache[word]=[...values][0];
for(const line of fs.readFileSync('source/n3-grammar.tsv','utf8').split(/\r?\n/)) {
  if(!line.trim()||line.startsWith('#'))continue;
  const fields=line.split('|');
  for(const variant of String(fields[1]||'').split(/[／/]/u)) {
    const term=hideReadings(variant).replace(/^[～~\s]+/u,'').trim();
    if(term&&fields[2]&&Object.hasOwn(cache,term))cache[term]=fields[2];
  }
}
Object.assign(cache,{
  '毎晩、十時に寝ます。':'ညတိုင်း ဆယ်နာရီမှာ အိပ်ပါတယ်။',
  '寝室に新しいベッドを置いた。':'အိပ်ခန်းထဲမှာ ကုတင်အသစ်ကို ထားခဲ့တယ်။',
  '守株待兎という言葉を学びました。':'တစ်ကြိမ်ကံကောင်းခဲ့မှုကိုသာ အားကိုးစောင့်နေခြင်းဟူသော စကားပုံကို လေ့လာခဲ့သည်။',
  '有袋類の特徴を図鑑で調べました。':'ဝမ်းဗိုက်ရှေ့ရှိ အိတ်ထဲတွင် သားငယ်ကို ထိန်းသိမ်းသည့် နို့တိုက်သတ္တဝါအုပ်စု၏ လက္ခဏာများကို ရုပ်ပုံအဘိဓာန်တွင် လေ့လာခဲ့သည်။',
  'この講座を修了すると、証明書を受け取れます。':'ဤသင်တန်းကို ပြီးဆုံးပါက သင်တန်းပြီးဆုံးကြောင်း လက်မှတ်ရရှိနိုင်သည်။',
});
fs.writeFileSync(target,JSON.stringify(cache,null,2)+'\n');
const examples=JSON.parse(fs.readFileSync('.tmp-python/kanji-reading-example-candidates.json','utf8'));
for(const items of Object.values(examples))for(const example of items) {
  example.myanmar=example.myanmar||cache[example.japanese];
  // Dictionary/literary demonstrations are explicitly marked in the UI.
  example.usageNote=/古い|昔の|文学|辞書で確認|辞書で確|音読みも|音読みを/.test(example.japanese)?'dictionary-or-literary':'';
}
fs.writeFileSync('src/kanjiReadingExamples.json',JSON.stringify(examples,null,2)+'\n');
console.log(JSON.stringify({translations:Object.keys(cache).length,characters:Object.keys(examples).length,missingExamples:Object.values(examples).flat().filter(x=>!x.myanmar).length}));
