// Reviewed unambiguous compounds. Repair partial/character ruby as a word,
// including legacy saved content, without changing the underlying Japanese.
export const reviewedCompoundReadings = {
  再起動: 'さいきどう', 起動: 'きどう', 実現: 'じつげん', 現実的: 'げんじつてき',
  小数点: 'しょうすうてん', 火山活動: 'かざんかつどう', 日曜日: 'にちようび',
  火曜日: 'かようび', 天気予報: 'てんきよほう', 四階: 'よんかい',
  内部構造: 'ないぶこうぞう', 一級建築士: 'いっきゅうけんちくし',
  歴史的建造物: 'れきしてきけんぞうぶつ', 進行方向: 'しんこうほうこう',
  緑黄色野菜: 'りょくおうしょくやさい', 家庭菜園: 'かていさいえん',
  関東一帯: 'かんとういったい', 優勝決定戦: 'ゆうしょうけっていせん',
  学生時代: 'がくせいじだい', 新聞記事: 'しんぶんきじ',
  世界新記録: 'せかいしんきろく', 体重測定: 'たいじゅうそくてい', 五打点: 'ごだてん',
  大恋愛: 'だいれんあい', 教育理念: 'きょういくりねん', 自己紹介: 'じこしょうかい',
  優勝祝賀: 'ゆうしょうしゅくが', 道具一式: 'どうぐいっしき', 急行列車: 'きゅうこうれっしゃ',
  入学願書: 'にゅうがくがんしょ', 入部: 'にゅうぶ', 四捨五入: 'ししゃごにゅう',
};
const annotation = '[（(][ぁ-ゖァ-ヶー]+[）)]';
const compoundPatterns = Object.entries(reviewedCompoundReadings)
  .sort(([a], [b]) => b.length - a.length)
  .map(([word, reading]) => ({ word, reading, pattern: new RegExp(String.raw`(?<![\p{Script=Han}々〆])${[...word].map(character => `${character}(?:${annotation})?`).join('')}`, 'gu') }));

const corrections = [
  ['湖（うずうみ）', '湖（みずうみ）'],
  ['試合（しがい）', '試合（しあい）'],
  ['試合（しはい）', '試合（しあい）'],
  ['仕事（しこと）', '仕事（しごと）'],
  ['歯（を）', '歯（は）'],
  ['長い（ながい）間（ながいあいだ）', '長い（ながい）間（あいだ）'],
  ['飲み（のみ）会（のみかい）', '飲み会（のみかい）'],
  ['目覚まし（めざまし）時計（めざましどけい）', '目覚まし時計（めざましどけい）'],
  ['若い（わかい）人（わかいひと）', '若い（わかい）人（ひと）'],
  ['少し（すこし）前（すこしまえ）', '少し（すこし）前（まえ）'],
  ['もう一度（もういちど）', 'もう一度（いちど）'],
  ['に対（にたい）', 'に対（たい）'],
  ['に関（にかん）', 'に関（かん）'],
  ['お手伝（おてつだ）', 'お手伝（てつだ）'],
  ['苦り切（にがりき）った表情（にがりきったひょうじょう）', '苦り切（にがりき）った表情（ひょうじょう）'],
];

export function repairReviewedFurigana(value = '') {
  let text = String(value);
  for (const { word, reading, pattern } of compoundPatterns) {
    text = text.replace(pattern, match => /[（(]/u.test(match) ? `${word}（${reading}）` : match);
  }
  for (const [wrong, right] of corrections) text = text.replaceAll(wrong, right);
  return text;
}
