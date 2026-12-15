// Consume complete authored words before either adding ruby or hiding kanji.
// Kana within the word must align: 落ち葉（おちば） is a whole word,
// while 木の根（ね） only annotates 根.
export function authoredReadingAt(text, index = 0) {
  const match = text.slice(index).match(/^([\p{Script=Han}々〆][\p{Script=Han}々〆ぁ-ゖァ-ヶー \t\u3000]*)[（(]([ぁ-ゖァ-ヶー\s]+(?:[/／][ぁ-ゖァ-ヶー\s]+)*)[）)]/u);
  if (!match) return null;
  const wordPattern = match[1].replace(/[ \t\u3000]+/gu, '').replace(/[\p{Script=Han}々〆]+/gu, '.+?')
    .replace(/ヶ/gu, '[かがけ]').replace(/ヵ/gu, 'か')
    .replace(/[ァ-ヶ]/gu, character => String.fromCharCode(character.charCodeAt(0) - 0x60));
  const pattern = new RegExp(`^${wordPattern}$`, 'u');
  if (!match[2].split(/[/／]/u).some(reading => pattern.test(reading.replace(/\s+/gu, '')))) return null;
  return { text: match[0], word: match[1], reading: match[2] };
}

// Replace the entire annotated word with its reading. Merely deleting kanji
// repeats okurigana in words such as 起きる（おきる） and 引き出す（ひきだす）.
export const displayKanji = (text = "", showKanji = true) => {
  if (showKanji) return text;
  let result = '';
  for (let index = 0; index < text.length;) {
    const authored = authoredReadingAt(text, index);
    if (authored) {
      result += authored.reading;
      index += authored.text.length;
    } else {
      const character = String.fromCodePoint(text.codePointAt(index));
      if (!/[\p{Script=Han}々〆]/u.test(character)) result += character;
      index += character.length;
    }
  }
  return result.replace(/[（(]([\p{Script=Hiragana}\p{Script=Katakana}ー\s]+)[）)]/gu, '$1');
};
// Only kana annotations attached to a Japanese word are readings. Parenthesized
// translations, grammar notes, and numbering must remain visible.
export const hideReadings = (text = "") =>
  text.replace(
    /([\p{Script=Han}々〆\p{Script=Hiragana}\p{Script=Katakana}])[（(][\p{Script=Hiragana}\p{Script=Katakana}ー][\p{Script=Hiragana}\p{Script=Katakana}ー\s]*[）)]/gu,
    "$1",
  );

