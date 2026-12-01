import { hideReadings } from './studyText.js';
import supplementalMeanings from './studyExerciseGlossary.js';
import n2Reasons from './n2KanjiExerciseReasons.js';
import n2Questions from './n2KanjiLessonExercises.json' with { type: 'json' };
import { describeSentence, sentenceUsage, wordUsage } from './kanjiSentenceContext.js';

export const removedGrammarInstruction = 'ဤသဒ္ဒါပုံစံ၏ အဓိပ္ပာယ်နှင့် အသုံးပြုပုံကို ရှင်းပြပါ။';
const plain = value => hideReadings(String(value || '')).replace(/\|/g, '').trim();
const key = value => plain(value).normalize('NFKC').replace(/\s+/g, '');
const unique = values => [...new Set(values.filter(Boolean))].join('\n');
export const cleanGrammarGuide = value => String(value || '').replaceAll(removedGrammarInstruction, '').trim();
const cleanOldNote = value => String(value || '')
  .replace(/「[^」]+」၏ ဖတ်ပုံမှာ 「[^」]+」ဖြစ်သည်။\s*/gu, '')
  .replace(/「[^」]+」ကို 「[^」]+」ဟု ရေးသည်။\s*/gu, '').trim();
const canonicalN2 = new Map(Object.values(n2Questions).flat().map(([question, answer, page, number, annotated]) =>
  [`${page}-${number}`, { question: key(question), answer: key(annotated || answer) }]));

export function explainStudyExercises(exercises, grammarCards = [], kanjiCards = [], vocabularyCards = []) {
  const words = new Map();
  const sentences = new Map();
  const definitions = new Map();
  const examples = [];
  const addWord = entry => {
    if (!entry.term) return;
    const name = key(entry.term);
    if (!words.has(name)) words.set(name, []);
    words.get(name).push(entry);
    if (entry.sentence && entry.myanmar) {
      sentences.set(key(entry.sentence), { japanese: entry.sentence, myanmar: entry.myanmar });
      examples.push({ ...entry, japanese: entry.sentence });
    }
  };
  for (const card of vocabularyCards) {
    if ((!card.studyTab || card.studyTab === 'Vocab') && card.term && card.meaning) definitions.set(key(card.term), card.meaning);
  }
  for (const card of kanjiCards) {
    const chapterId = card.parentChapterId || card.chapterId;
    addWord({ term: plain(card.kanji), meaning: card.meaning, chapterId, card });
    if (card.studyWord) addWord({ term: plain(card.studyWord), myanmar: card.meaning, chapterId, card });
    for (const example of card.examples || []) {
      if (Array.isArray(example)) {
        const [sentence, reading, myanmar] = example;
        const term = sentence.match(/\|([^|]+)\|/)?.[1];
        if (term) addWord({ term, reading, sentence: plain(sentence), myanmar, chapterId, card });
      } else if (example.japanese && example.myanmar) {
        const japanese = plain(example.japanese);
        if (/[。！？]/u.test(japanese)) {
          sentences.set(key(japanese), { japanese, myanmar: example.myanmar });
          examples.push({ japanese, myanmar: example.myanmar, chapterId });
          if (example.term) addWord({ term: plain(example.term), sentence: japanese, myanmar: example.myanmar, chapterId, card });
        } else {
          const term = plain(example.term || japanese);
          addWord({ term, myanmar: example.myanmar, chapterId, card });
          if (term.endsWith('する')) addWord({ term: term.slice(0, -2), myanmar: example.myanmar, chapterId, card });
        }
      }
    }
    for (const word of card.words || []) {
      const term = plain(word.term || word.word);
      if (term) addWord({ term, sentence: plain(word.sentence), myanmar: word.explanation, chapterId, card });
    }
  }
  return exercises.map(item => {
    if (!['Grammar', 'Kanji'].includes(item.studyTab)) return item;
    const cleaned = cleanGrammarGuide(item.questionMyanmar);
    const originalNote = cleanOldNote(item.answerMyanmar);
    if (item.studyTab === 'Grammar') {
      const card = grammarCards.find(card => { const id = card._id || card.id; return id && item._id?.includes(id); })
        || grammarCards.find(card => (card.parentChapterId || card.chapterId) === item.chapterId && key(item.question).includes(key(card.term)));
      if (!card) return { ...item, questionMyanmar: cleaned, answerMyanmar: originalNote || item.explanationMyanmar || item.explanation || '' };
      return { ...item, questionMyanmar: cleaned, answerMyanmar: unique([
        `「${plain(card.term)}」သည် ${card.meaning}ဟူသော အဓိပ္ပာယ်ဖြင့် သုံးထားသည်။`,
        card.grammarExplanation,
        originalNote,
      ]) };
    }
    const canonicalId = item._id?.replace(/^n2-soumatome-text-/, '');
    const canonical = canonicalN2.get(canonicalId);
    if (canonical && canonical.question === key(item.question) && canonical.answer === key(item.answer) && n2Reasons[canonicalId]) {
      return { ...item, questionMyanmar: cleaned, answerMyanmar: unique([n2Reasons[canonicalId], originalNote]) };
    }
    const question = plain(item.question);
    const marked = item.questionParts?.[1] || String(item.question || '').match(/\|([^|]+)\|/)?.[1]
      || question.match(/[：:]\s*(.+)$/)?.[1] || question.match(/「(.+?)」/)?.[1] || '';
    const answer = plain(item.answer).replace(/^[a-d][.．]\s*/i, '');
    const term = /\p{Script=Han}/u.test(answer) ? answer : plain(marked);
    const isChoice = /[aａ][.．].*[bｂ][.．]/iu.test(question);
    const isWriting = /writing|漢字を書く|漢字で書|書き/u.test(item.section || '')
      || (/\p{Script=Han}/u.test(answer) && !/\p{Script=Han}/u.test(plain(marked)));
    const sentence = item.questionParts?.length === 3
      ? plain(`${item.questionParts[0]}${isWriting ? answer : item.questionParts[1]}${item.questionParts[2]}`)
      : isChoice ? question.replace(/[（(][aａ][.．][\s\S]+?[）)]/iu, answer) : question;
    const candidates = words.get(key(term)) || [];
    const entries = [...candidates].sort((a, b) => Number(b.chapterId === item.chapterId) - Number(a.chapterId === item.chapterId));
    const wordEntry = entries.find(entry => !entry.sentence && (entry.myanmar || entry.meaning));
    const translated = sentences.get(key(sentence));
    const definition = wordUsage(term, sentence) ? ''
      : translated ? (wordEntry?.myanmar || wordEntry?.meaning || '')
      : supplementalMeanings[term] || wordEntry?.myanmar || wordEntry?.meaning || definitions.get(key(term)) || '';
    const example = !translated ? examples.find(example => example.chapterId === item.chapterId && example.japanese.includes(term))
      || examples.find(example => example.japanese.includes(term)) : null;
    const usage = sentenceUsage(sentence, term);
    const explanation = describeSentence({ sentence, term, translation: translated?.myanmar, definition, example, usage });
    // Never attach another sentence's translation as this sentence's meaning.
    return { ...item, questionMyanmar: cleaned, answerMyanmar: unique([explanation, originalNote]),
      explanationSourceCard: (wordEntry || entries[0])?.card?._id || (wordEntry || entries[0])?.card?.id || '' };
  });
}
