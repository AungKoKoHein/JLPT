// Offline readings for the reviewed N4 grammar import. Save complete word
// readings so the shared character fallback cannot misread inflected verbs.
import fs from 'node:fs';
import kuromoji from 'kuromoji';
import { hideReadings } from '../src/studyText.js';

const target = 'src/n4GrammarCatalog.json';
const catalog = JSON.parse(fs.readFileSync(target, 'utf8'));
const tokenizer = await new Promise((resolve, reject) => kuromoji.builder({ dicPath: 'node_modules/kuromoji/dict' }).build((error, value) => error ? reject(error) : resolve(value)));
const hira = value => value.replace(/[ァ-ヶ]/gu, character => String.fromCharCode(character.charCodeAt(0) - 0x60));
const labels = {
  '普通形':'ふつうけい','疑問詞':'ぎもんし','可能動詞':'かのうどうし','可能形':'かのうけい',
  '意向形':'いこうけい','自動詞':'じどうし','他動詞':'たどうし','辞書形':'じしょけい',
  '命令形':'めいれいけい','禁止形':'きんしけい','条件形':'じょうけんけい','受身形':'うけみけい',
  '使役形':'しえきけい','尊敬形':'そんけいけい','尊敬語':'そんけいご','謙譲語':'けんじょうご',
  '普通の言い方':'ふつうのいいかた','元の形':'もとのかたち',
  'ます形':'ますけい','ない形':'ないけい','た形':'たけい','て形':'てけい',
  '現在':'げんざい','過去':'かこ','肯定':'こうてい','否定':'ひてい','名詞':'めいし',
  '動詞':'どうし','形容詞':'けいようし','形':'けい',
};
const overrides = {
  '私':'わたし','明日':'あした','日本':'にほん','箸':'はし','花火':'はなび',
  '運動会':'うんどうかい','書き方':'かきかた','分から':'わから','分かり':'わかり',
  '降り':'おり','降りる':'おりる','降りたら':'おりたら',
  '上り':'のぼり','上りたい':'のぼりたい','方':'かた',
};
const wordReading = text => tokenizer.tokenize(text).map(token => {
  const surface = token.surface_form;
  if (!/\p{Script=Han}/u.test(surface)) return surface;
  const reading = overrides[surface] || hira(token.reading || '');
  if (!reading || !/^[\p{Script=Hiragana}ー]+$/u.test(reading)) throw Error(`Missing N4 reading: ${surface}`);
  return `${surface}（${reading}）`;
}).join('');
const labelPattern = new RegExp(Object.keys(labels).sort((a,b) => b.length-a.length).join('|'), 'gu');
function annotate(text, grammarLabel = false) {
  text = hideReadings(text);
  if (!grammarLabel) return wordReading(text);
  let result = '', cursor = 0;
  for (const match of text.matchAll(labelPattern)) {
    result += wordReading(text.slice(cursor, match.index));
    result += `${match[0]}（${labels[match[0]]}）`;
    cursor = match.index + match[0].length;
  }
  return result + wordReading(text.slice(cursor));
}
for (const card of catalog.cards) {
  card.term = annotate(card.term, true);
  for (const example of card.examples) example.japanese = annotate(example.japanese);
  for (const form of card.formTables || []) {
    form.title = annotate(form.title, true);
    form.columns = form.columns.map(column => annotate(column, true));
    form.rows = form.rows.map(row => row.map(cell => annotate(cell)));
  }
}
fs.writeFileSync(target, JSON.stringify(catalog, null, 2) + '\n');
const reportPath = 'docs/n4-grammar-import-report.json';
const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
report.furigana = 'Full-word readings generated offline with the existing Kuromoji dictionary and explicit grammar-label/context overrides.';
fs.writeFileSync(reportPath, JSON.stringify(report, null, 2) + '\n');
console.log(`Annotated ${catalog.cards.length} N4 grammar cards offline.`);
