import fs from 'node:fs';
import {prepareN1StudyCatalog} from '../src/n1StudyContent.js';
import {kanjiStudyExamples} from '../src/kanjiStudyExamples.js';
const cards=prepareN1StudyCatalog().baselineKanjiChapters.flatMap(chapter=>chapter.cards);
const missing=[];
for(const card of cards){
  const reading=card.readings[0];
  const examples=kanjiStudyExamples(card);
  const types=examples.map(example=>example.readingType);
  for(const type of ['on','kun'])if(reading[type]?.trim()&&!types.includes(type))missing.push({kanji:card.kanji,type,reading:reading[type],on:reading.on,kun:reading.kun,id:card.id});
}
fs.writeFileSync('docs/n1-reading-pair-audit.json',JSON.stringify({cards:cards.length,missing},null,2)+'\n');
console.log(JSON.stringify({cards:cards.length,missing:missing.length,on:missing.filter(item=>item.type==='on').length,kun:missing.filter(item=>item.type==='kun').length}));
if(process.argv.includes('--details'))console.log(JSON.stringify(missing));
