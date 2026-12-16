import translations from './awsPracticeTranslations.json' with { type: 'json' };
import { plainAwsMyanmar } from './awsPlainMyanmar.js';
import { japaneseAwsTechnicalTerms } from './awsTechnicalTerms.js';
import { bilingualAwsMyanmar } from './awsMyanmarGlossary.js';

export const awsPracticeLanguages = ['my', 'en', 'ja'];
const t = (my, en, ja) => ({ my, en, ja });
export const awsPracticeLabels = {
  language: t('မေးခွန်း ဘာသာစကား', 'Question language', '問題の言語'),
  practice: t('လေ့ကျင့်မှု', 'Practice', '練習'),
  question: t('မေးခွန်း', 'Question', '問題'),
  submitted: t('ဖြေဆိုပြီး', 'submitted', '解答済み'),
  results: t('ရလဒ်များ', 'Results', '結果'),
  correct: t('မှန်ကန်သောအဖြေ', 'Correct', '正解'),
  graded: t('စစ်ဆေးပြီး', 'graded', '採点済み'),
  ungraded: t('မစစ်ဆေးရသေး', 'ungraded', '未採点'),
  source: t('အဖြေများကို ပေးထားသော အဖြေမှတ်စုများနှင့် ဖြည့်စွက်အဖြေများဖြင့် စစ်ဆေးထားသည်။', 'Answers are checked against the supplied solution notes and documented supplemental keys.', '解答は提供された解説と補足の解答に基づいて採点されます。'),
  show: t('ပြရန်', 'Show', '表示'),
  all: t('မေးခွန်းအားလုံး', 'All questions', 'すべての問題'),
  unchecked: t('မဖြေရသေး', 'Unchecked', '未解答'),
  review: t('ပြန်လည်လေ့လာရန်', 'Review', '要復習'),
  empty: t('ဤနေရာတွင် မေးခွန်းမရှိပါ။', 'No questions in this view.', '該当する問題はありません。'),
  back: t('မေးခွန်းများသို့ ပြန်သွားရန်', 'Back to questions', '問題に戻る'),
  restart: t('အစမှပြန်စရန်', 'Start over', '最初からやり直す'),
  choose1: t('အဖြေတစ်ခု ရွေးပါ', 'Choose one answer', '解答を1つ選択'),
  choose2: t('အဖြေနှစ်ခု ရွေးပါ', 'Choose two answers', '解答を2つ選択'),
  choose3: t('အဖြေသုံးခု ရွေးပါ', 'Choose three answers', '解答を3つ選択'),
  selection: t('အဖြေရွေးချယ်မှု', 'Answer selection', '解答の選択'),
  selected: t('ရွေးထားသည်', 'selected', '選択済み'),
  explanation: t('ရှင်းလင်းချက်ကြည့်ရန်', 'Show explanation', '解説を表示'),
  retry: t('ပြန်ဖြေရန်', 'Try again', 'もう一度解く'),
  previous: t('ရှေ့မေးခွန်း', 'Previous', '前へ'),
  next: t('နောက်မေးခွန်း', 'Next', '次へ'),
  finish: t('ပြီးဆုံးရန်', 'Finish', '終了'),
  progress: t('လေ့ကျင့်မှု တိုးတက်မှု', 'Practice progress', '練習の進捗'),
  selectQuestion: t('မေးခွန်းရွေးရန်', 'Select question', '問題を選択'),
  machine: t('အလိုအလျောက် ဘာသာပြန်ထားသည်။ AWS နည်းပညာဝေါဟာရများကို မူရင်းအတိုင်း ထားနိုင်သည်။', 'Machine translated. AWS technical terms may remain in English.', '機械翻訳です。AWSの技術用語は英語のままの場合があります。'),
  authored: t('လေ့ကျင့်ရန် သီးသန့်ရေးသားထားသော မေးခွန်းဖြစ်သည်။ တရားဝင် AWS မေးခွန်းမဟုတ်ပါ။', 'An original practice question, independently written in three languages. Not an official AWS question.', '3言語で独自に作成した練習問題です。AWS公式問題ではありません。'),
  pending: t('ဤမေးခွန်း၏ ဘာသာပြန် မရရှိသေးပါ။ မူရင်း အင်္ဂလိပ်စာကို ပြထားသည်။', 'Translation is not available for this question. Showing the English original.', 'この問題の翻訳はまだありません。英語の原文を表示しています。'),
};

export function localizeAwsQuestion(question, language) {
  const translated = question.localized?.[language] || translations[question.id]?.[language];
  const localized = translated ? { ...question, ...translated, explanation: translated.explanation || question.explanation || '',
    ...(question.answerReviewedAt && translated.explanation ? { rationaleLanguage: language } : {}) } : question;
  if (language === 'ja') return {
    ...localized,
    prompt: Array.isArray(localized.prompt) ? localized.prompt.map(japaneseAwsTechnicalTerms) : japaneseAwsTechnicalTerms(localized.prompt),
    choices: localized.choices?.map(japaneseAwsTechnicalTerms),
    explanation: japaneseAwsTechnicalTerms(localized.explanation),
  };
  if (language !== 'my') return localized;
  return {
    ...localized,
    prompt: Array.isArray(localized.prompt) ? localized.prompt.map(text=>bilingualAwsMyanmar(plainAwsMyanmar(text))) : bilingualAwsMyanmar(plainAwsMyanmar(localized.prompt)),
    explanation: bilingualAwsMyanmar(plainAwsMyanmar(localized.explanation)),
  };
}

export function hasAwsPracticeTranslation(question, language) {
  return language === 'en' || Boolean(question.localized?.[language] || translations[question.id]?.[language]);
}
