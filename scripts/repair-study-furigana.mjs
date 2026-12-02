import fs from 'node:fs';
import { annotateKanjiFurigana } from '../src/kanjiFurigana.js';
import { repairReviewedFurigana } from '../src/reviewedFurigana.js';
import { hideReadings } from '../src/studyText.js';

let checked = 0;
let changed = 0;
const repair = (text, fillMissing = true) => {
  checked++;
  const result = fillMissing ? annotateKanjiFurigana(text) : repairReviewedFurigana(text);
  if (hideReadings(text) !== hideReadings(result)) throw Error(`Japanese changed: ${text}`);
  if (result !== text) changed++;
  return result;
};
for (const name of ['kanjiSentenceFurigana', 'vocabularyFurigana', 'practiceFurigana', 'studyFurigana']) {
  const file = `src/${name}.json`;
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  for (const key of Object.keys(data)) data[key] = repair(data[key], !['practiceFurigana', 'vocabularyFurigana'].includes(name));
  fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
}
const file = 'src/kanjiReadingExamples.json';
const examples = JSON.parse(fs.readFileSync(file, 'utf8'));
for (const items of Object.values(examples)) for (const example of items) example.annotated = repair(example.annotated);
fs.writeFileSync(file, JSON.stringify(examples, null, 2) + '\n');
console.log(JSON.stringify({ checked, changed }));
