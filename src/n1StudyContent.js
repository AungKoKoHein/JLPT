import catalog from './n1Catalog.json' with {type:'json'};
import furigana from './n1Furigana.json' with {type:'json'};
import {hideReadings} from './studyText.js';
import {n1ReadingOverrides,n1ReadingExampleSupplements} from './n1ReadingExampleSupplements.js';

function withReadings(value) {
  if(typeof value==='string') return furigana[hideReadings(value)] ?? value.split(' / ').map(part=>furigana[hideReadings(part)]??part).join(' / ');
  if(Array.isArray(value)) return value.map(withReadings);
  if(value&&typeof value==='object') return Object.fromEntries(Object.entries(value).map(([key,item])=>[key,['kanji','readingCharacter','sourceTerm','id','chapterId'].includes(key)?item:withReadings(item)]));
  return value;
}
export function prepareN1StudyCatalog() {
  const studyCatalog=withReadings(catalog);
  const examplesByCharacter=new Map();
  const sourceExamples=[...studyCatalog.baselineChapters,...studyCatalog.baselineKanjiChapters].flatMap(chapter=>chapter.cards.flatMap(card=>card.examples||[]));
  sourceExamples.push(...studyCatalog.baselineExercises.filter(item=>item.completedSentence).map(item=>({japanese:item.completedSentence,myanmar:item.answerMyanmar,sourceReferences:item.sourceReferences})));
  for(const example of sourceExamples) for(const character of new Set(example.japanese.match(/\p{Script=Han}/gu)||[])) {
    if(!examplesByCharacter.has(character))examplesByCharacter.set(character,[]);
    examplesByCharacter.get(character).push(example);
  }
  for(const chapter of studyCatalog.baselineKanjiChapters)for(const card of chapter.cards) {
    card.additionalExamples=[...(examplesByCharacter.get(card.kanji)||[]),...(n1ReadingExampleSupplements[card.kanji]||[])];
    if(n1ReadingOverrides[card.kanji])card.readings=card.readings.map(reading=>({...reading,...n1ReadingOverrides[card.kanji]}));
  }
  return studyCatalog;
}
