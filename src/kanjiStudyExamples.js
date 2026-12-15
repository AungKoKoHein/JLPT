import examplesByCharacter from './kanjiReadingExamples.json' with { type: 'json' };
import { kanjiExamples } from './kanjiContent.js';
import { hideReadings } from './studyText.js';
import {n1DictionaryReadingExercise} from './n1ReadingExampleSupplements.js';

const hiragana = value => String(value || '').replace(/[ァ-ヶ]/gu, character => String.fromCharCode(character.charCodeAt(0) - 0x60));
function sourceReadingType(card, example) {
  if (example.readingType) return example.readingType;
  const readings = card.readings?.find(reading => reading.kanji === card.kanji) || card.readings?.[0] || {};
  const on = hiragana(readings.on).split(/[・、/]/u).filter(Boolean);
  const kun = hiragana(readings.kun).split(/[・、/]/u).filter(Boolean);
  for (const match of String(example.annotated || example.japanese).matchAll(/([\p{Script=Han}々]+)[（(]([ぁ-ゖー]+)[）)]([ぁ-ゖ]*)/gu)) {
    const [,word,reading,suffix] = match;
    if (!word.includes(card.kanji)) continue;
    const aligns = value => word.startsWith(card.kanji) ? reading.startsWith(value) : word.endsWith(card.kanji) ? reading.endsWith(value) : reading.includes(value);
    if (word === card.kanji && kun.some(value => value === reading + suffix || value.startsWith(reading) && reading.length >= 2)) return 'kun';
    if (on.some(aligns)) return 'on';
    if (kun.some(value => { const stem=value.replace(/[ぁ-ゖ]$/u, ''); return stem && aligns(stem); })) return 'kun';
  }
  if (on.length && !kun.length) return 'on';
  if (kun.length && !on.length) return 'kun';
  return undefined;
}

// Presentation-only supplements: keep the saved examples intact in the editor.
export function kanjiStudyExamples(card) {
  const characters=[...new Set(String(card.kanji||'').match(/\p{Script=Han}/gu)||[])];
  const shared=characters.flatMap(character=>(examplesByCharacter[character]||[]).map(example=>({...example,readingCharacter:character})));
  const source=[...kanjiExamples(card),...(card.additionalExamples || [])].map(example=>({...example,readingType:sourceReadingType(card,example),readingCharacter:card.kanji}));
  const isN1=card.sourceReferences?.some(reference=>reference.book==='N1 Kanji Master');
  const candidates=isN1 || card.sourceLevel==='n4' ? [...source,...shared].filter(example=>hideReadings(example.japanese||'').includes(card.kanji)&&example.myanmar?.trim()) : shared;
  const firstOn=candidates.find(example=>example.readingType==='on');
  const firstKun=candidates.find(example=>example.readingType==='kun'&&example.japanese!==firstOn?.japanese);
  // N1 has one slot per reading type. A second on example must never
  // substitute for a missing kun example, or vice versa.
  if (isN1) return [firstOn || n1DictionaryReadingExercise(card,'on'),firstKun || n1DictionaryReadingExercise(card,'kun')].filter(Boolean).map(example=>({...example}));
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
