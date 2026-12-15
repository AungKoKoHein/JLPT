// Authored examples for dictionary-supported readings missing from the PDF.
// 披く is a reading outside the standard joyo reading list.
export const n1ReadingOverrides = {
  '披': { kun: 'ひらく' },
};

export const n1ReadingExampleSupplements = {
  '抗': [{
    japanese: '彼は不正に抗う。',
    annotated: '彼（かれ）は不正（ふせい）に抗（あらが）う。',
    myanmar: 'သူသည် မသမာမှုကို ဆန့်ကျင်တွန်းလှန်သည်။',
    readingType: 'kun', readingCharacter: '抗', origin: 'authored',
  }],
  '披': [{
    japanese: '彼は友人に胸中を披いた。',
    annotated: '彼（かれ）は友人（ゆうじん）に胸中（きょうちゅう）を披（ひら）いた。',
    myanmar: 'သူသည် မိတ်ဆွေကို ရင်တွင်းရှိ ခံစားချက်များ ဖွင့်ဟပြောပြခဲ့သည်။',
    readingType: 'kun',
    readingCharacter: '披',
    usageNote: true,
    origin: 'authored',
    referenceUrl: 'https://www.kanjipedia.jp/kotoba/0005805400',
  }],
};

// A dictionary reading is not necessarily used in a modern contextual sentence.
// Keep these explicit reading exercises distinct from contextual PDF examples.
export function n1DictionaryReadingExercise(card, type) {
  const data=card.readings?.find(item=>item.kanji===card.kanji)||card.readings?.[0];
  const listed=data?.[type]?.split(/[・、,／/]/u).map(value=>value.trim()).find(Boolean);
  if(!listed)return null;
  const reading=listed.replace(/[.．-]/gu,'').replace(/[ァ-ヶ]/gu,char=>String.fromCharCode(char.charCodeAt(0)-0x60));
  const label=type==='on'?'音読み':'訓読み';
  const annotatedLabel=type==='on'?'音読（おんよ）み':'訓読（くんよ）み';
  return {
    japanese:`「${card.kanji}」の${label}を辞書で確認する。`,
    annotated:`「${card.kanji}（${reading}）」の${annotatedLabel}を辞書（じしょ）で確認（かくにん）する。`,
    myanmar:`「${card.kanji}」၏ ${type==='on'?'အွန်ယိုမိ':'ကွန်ယိုမိ'} အသံထွက် 「${reading}」 ကို အဘိဓာန်တွင် အတည်ပြုသည်။`,
    readingType:type,readingCharacter:card.kanji,reading,readingPractice:true,origin:'dictionary-reading-practice',
  };
}
