import fs from 'node:fs';
import { ZawgyiConverter } from './n4ZawgyiConverter.js';
const file = new URL('../src/n4VocabularyCatalog.json', import.meta.url);
const catalog = JSON.parse(fs.readFileSync(file, 'utf8'));
const converter = new ZawgyiConverter();
// The PDF character map shifts these legacy Myanmar code points.
const glyphs = {'း':'္','့':'း','ံ':'့','ဵ':'ံ','်':'ျ','ျ':'ြ','ြ':'ွ'};
for (const chapter of catalog.baselineChapters) for (const card of chapter.cards) {
  card.sourceMeaning ??= card.meaning;
  card.meaning = converter.zawgyiToUnicode(card.sourceMeaning.replace(/[း့ံဵ်ျြ]/g, value => glyphs[value]));
}
const corrections = {
  'とれます': 'ပြုတ်ထွက်သည်။ (ကြယ်သီးပြုတ်သွားသည်)',
  '落（お）ちます': 'ကျသည်။ ပြုတ်ကျသည်။',
  '落（お）とします': 'ပြုတ်ကျစေသည်။',
};
for (const chapter of catalog.baselineChapters) for (const card of chapter.cards) {
  if (corrections[card.term]) card.meaning = corrections[card.term];
}
fs.writeFileSync(file, JSON.stringify(catalog, null, 2) + '\n');
console.log('Converted Myanmar meanings to Unicode.');
