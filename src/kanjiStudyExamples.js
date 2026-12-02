import examplesByCharacter from './kanjiReadingExamples.json' with { type: 'json' };
import { kanjiExamples } from './kanjiContent.js';
import { hideReadings } from './studyText.js';

// Presentation-only supplements: keep the saved examples intact in the editor.
export function kanjiStudyExamples(card) {
  const characters=[...new Set(String(card.kanji||'').match(/\p{Script=Han}/gu)||[])];
  const candidates=characters.flatMap(character=>(examplesByCharacter[character]||[]).map(example=>({...example,readingCharacter:character})));
  const firstOn=candidates.find(example=>example.readingType==='on');
  const firstKun=candidates.find(example=>example.readingType==='kun'&&example.japanese!==firstOn?.japanese);
  const result=[];const seen=new Set();
  // Prefer one of each reading; characters with only one reading type use
  // a second distinct sentence of that type. Never invent a missing reading.
  for(const example of [firstOn,firstKun,...candidates,...kanjiExamples(card)].filter(Boolean)) {
    const key=hideReadings(example.japanese).replace(/\s+/g,'');
    if(seen.has(key))continue;
    seen.add(key);result.push({...example});
    if(result.length===2)break;
  }
  return result;
}

export const kanjiStudyMeaning = card => card.kanji==='寝' && card.meaning==='အိပ်ခန်း'
  ? 'အိပ်သည် / အိပ်စေသည်' : card.meaning;
