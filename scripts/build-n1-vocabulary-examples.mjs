// Offline, additive examples. Textbook examples and unrelated study data stay intact.
import fs from 'node:fs/promises';
import kuromoji from 'kuromoji';
import { hideReadings } from '../src/studyText.js';

const read = async path => JSON.parse(await fs.readFile(path, 'utf8'));
const catalog = await read('src/n1Catalog.json');
const supplements = await read('source/n1-vocabulary-example-supplements.json');
const readings = await read('src/n1Furigana.json');
const overrides = await read('source/n1-reading-overrides.json');
const tokenizer = await new Promise((resolve, reject) => kuromoji.builder({ dicPath: 'node_modules/kuromoji/dict' }).build((error, result) => error ? reject(error) : resolve(result)));
const han = /[\p{Script=Han}々〆]/u;
const hira = text => text.replace(/[ァ-ヶ]/g, character => String.fromCharCode(character.charCodeAt(0) - 0x60));
const unknown = new Set();

function annotate(value) {
  const text = hideReadings(value);
  if (readings[text]) return readings[text];
  let cursor = 0, result = '';
  for (const token of tokenizer.tokenize(text)) {
    const word = token.surface_form, start = text.indexOf(word, cursor);
    result += text.slice(cursor, start);
    if (!han.test(word)) result += word;
    else {
      const reading = overrides[word] || (token.reading ? hira(token.reading) : '');
      if (!reading || han.test(reading)) { unknown.add(word); result += word; }
      else {
        const suffix = word.match(/[ぁ-ゖァ-ヶー]+$/u)?.[0] || '';
        result += suffix && reading.endsWith(hira(suffix)) && reading.length > suffix.length
          ? `${word.slice(0, -suffix.length)}（${reading.slice(0, -suffix.length)}）${suffix}`
          : `${word}（${reading}）`;
      }
    }
    cursor = start + word.length;
  }
  result += text.slice(cursor);
  if (hideReadings(result) !== text) throw Error(`Annotation changed text: ${text}`);
  readings[text] = result;
  return result;
}

let applied = 0, corrected = 0;
const seen = new Set();
for (const chapter of catalog.baselineChapters) for (const card of chapter.cards) {
  const supplement = supplements[card.id];
  if (!supplement) continue;
  seen.add(card.id);
  const term = hideReadings(card.term);
  if (![supplement.targetTerm, supplement.correctedTerm].filter(Boolean).map(hideReadings).includes(term)) throw Error(`Headword changed: ${card.id}`);
  const existing = card.examples?.some(example => example.japanese?.trim()) || card.exampleJapanese?.trim();
  const supplemental = card.examples?.length && card.examples.every(example => ['existing-study-example', 'original-supplement'].includes(example.exampleOrigin));
  if (!existing || supplemental) {
    if (!supplement.examples.length || supplement.examples.some(example => !example.japanese?.trim() || !/[\u1000-\u109f]/u.test(example.myanmar))) throw Error(`Incomplete example: ${card.id}`);
    card.examples = supplement.examples.map(example => ({ ...example, sourceVerified: false }));
    card.exampleJapanese = card.examples[0].japanese;
    card.exampleMyanmar = card.examples[0].myanmar;
    applied++;
  }
  if (supplement.correctedTerm) {
    card.term = supplement.correctedTerm;
    card.meaning = supplement.correctedMeaning;
    corrected++;
  }
  // Existing examples are never replaced; supplement readings are saved separately.
  for (const example of supplement.examples) annotate(example.japanese);
  if (supplement.correctedTerm) annotate(supplement.correctedTerm);
}
if (seen.size !== Object.keys(supplements).length) throw Error('Some supplemental IDs are not present in the catalog.');
if (unknown.size) throw Error(`Review unknown readings before saving: ${[...unknown].join(', ')}`);
const cards = catalog.baselineChapters.flatMap(chapter => chapter.cards);
const missing = cards.filter(card => !card.examples?.some(example => example.japanese?.trim() && example.myanmar?.trim()));
if (missing.length) throw Error(`Vocabulary examples still missing: ${missing.map(card => card.id).join(', ')}`);
await fs.writeFile('src/n1Catalog.json', JSON.stringify(catalog, null, 2) + '\n');
await fs.writeFile('src/n1Furigana.json', JSON.stringify(readings, null, 2) + '\n');
await fs.writeFile('docs/n1-vocabulary-example-coverage.json', JSON.stringify({
  vocabularyUnits: catalog.baselineChapters.length,
  vocabularyCards: cards.length,
  cardsWithExamples: cards.length - missing.length,
  missingExamples: missing.map(card => card.id),
  supplementedCards: seen.size,
  reusedStudyExamples: Object.values(supplements).filter(item => item.examples[0].exampleOrigin === 'existing-study-example').length,
  originalSupplementExamples: Object.values(supplements).filter(item => item.examples[0].exampleOrigin === 'original-supplement').length,
  correctedOcrHeadwords: corrected,
  translationMethod: 'Existing study translations where reused; offline machine translation with contextual corrections for original supplements. No runtime translation calls.',
  reviewLimit: 'Coverage and source-preservation checks do not certify all Myanmar translations or historical OCR. Original supplements are not attributed to the textbooks.',
}, null, 2) + '\n');
console.log(JSON.stringify({ applied, corrected, vocabularyCards: cards.length, missingExamples: missing.length }));
