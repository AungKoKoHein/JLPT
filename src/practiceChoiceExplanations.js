import { promptUnderlines } from './questionPresentation.js';
import { hideReadings } from './studyText.js';
import { savedPracticeExplanation } from './savedPracticeExplanations.js';

// Status badges already state whether the choice is correct.
export const explanationBody = text => String(text ?? '').replace(/(^|\n)(?:မှားပါသည်|မှန်ပါသည်)။\s*/gu, '$1');

const plain = value => hideReadings(String(value ?? '')).normalize('NFKC').replace(/\s+/gu, '');
const hira = value => plain(value).replace(/[ァ-ヶ]/gu, ch => String.fromCharCode(ch.charCodeAt(0) - 0x60));

// Compare the actual printed options. In particular, do not assign invented
// dictionary meanings to deliberately misspelled pronunciation distractors.
function difference(actual, expected) {
  let start = 0;
  while (start < actual.length && start < expected.length && actual[start] === expected[start]) start++;
  let endActual = actual.length;
  let endExpected = expected.length;
  while (endActual > start && endExpected > start && actual[endActual - 1] === expected[endExpected - 1]) {
    endActual--; endExpected--;
  }
  return { wrong: actual.slice(start, endActual), right: expected.slice(start, endExpected) };
}

function readingReason(choice, correct) {
  const { wrong, right } = difference(hira(choice), hira(correct));
  const changes = [];
  const small = { ゃ: 'や', ゅ: 'ゆ', ょ: 'よ', っ: 'つ', ぁ: 'あ', ぃ: 'い', ぅ: 'う', ぇ: 'え', ぉ: 'お' };
  for (const [little, full] of Object.entries(small)) {
    if (wrong.includes(little) && right.includes(full)) changes.push(`「${little}」အသေးကို သုံးထားသော်လည်း ဤနေရာတွင် 「${full}」အကြီးဖြင့် သီးခြားအသံတစ်သံအဖြစ် ဖတ်ရပါသည်။`);
    else if (wrong.includes(full) && right.includes(little)) changes.push(`「${full}」အကြီးအစား 「${little}」အသေးကို သုံးရပါသည်။ အသေးနှင့်အကြီးသည် အသံထွက်မတူပါ။`);
  }
  if (!wrong && right) changes.push(`ဖတ်ပုံတွင် 「${right}」 ကျန်နေပါသည်။`);
  else if (wrong && !right) changes.push(`မှန်ကန်သောဖတ်ပုံတွင် မပါသော 「${wrong}」ကို ထပ်ထည့်ထားပါသည်။`);
  else if (wrong && right) changes.push(`「${wrong}」ဟု ပြောင်းဖတ်ထားသော်လည်း မှန်ကန်သောအသံမှာ 「${right}」 ဖြစ်ပါသည်။`);
  return changes.join(' ');
}

export function practiceChoiceExplanation(question) {
  // Existing reviewed explanations also describe vocabulary meanings and
  // sentence context. Reject stale snapshots after an owner edits a question.
  try {
    const saved = savedPracticeExplanation(question);
    if (saved) return saved;
  } catch (error) {
    if (error.code !== 'explanation-source-changed') throw error;
    return null;
  }
  const problem = String(question.problem ?? '').normalize('NFKC').replace(/^問題\s*/u, '').trim();
  if (question.topic !== 'Vocabulary' || !['I', 'II', '1', '2'].includes(problem)) return null;
  if (!Number.isInteger(question.answer) || !question.choices?.[question.answer] || question.sourceIssue) return null;
  const spelling = ['II', '2'].includes(problem);
  const spans = promptUnderlines(question);
  const target = spans.map(({ start, end }) => question.prompt.slice(start, end)).join('・');
  const correct = plain(question.choices[question.answer]);
  const subject = target ? `「${hideReadings(target)}」` : 'မျဉ်းသားထားသော စကားလုံး';
  const summary = spelling
    ? `${subject} အတွက် မှန်ကန်သော ကန်ဂျီရေးပုံမှာ 「${correct}」 ဖြစ်ပါသည်။`
    : `${subject} ၏ မှန်ကန်သောဖတ်ပုံမှာ 「${correct}」 ဖြစ်ပါသည်။`;

  // This question tests full-size ゆ and the long vowel, not a contracted じゅ.
  if (!spelling && plain(target) === '自由な' && correct === 'じゆうな'
    && question.prompt.includes('土曜日は自由な時間がたくさんあるので、うれしいです。')) {
    const reasons = {
      'じゅうな': 'မှားပါသည်။ 「ゅ」အသေးကို သုံးသောကြောင့် 「じゅ」ဟူသော ပေါင်းစပ်အသံ ဖြစ်သွားပါသည်။ 自由 ကို 「じ・ゆ・う」ဟု ဖတ်ရပြီး 「ゆ」အကြီးကို သုံးရပါသည်။',
      'じゅな': 'မှားပါသည်။ 「ゅ」အသေးကို သုံးထားသည့်အပြင် 「う」လည်း ကျန်နေပါသည်။ 「じゅな」အစား 「じゆうな」ဖြစ်ရပါသည်။',
      'じうな': 'မှားပါသည်။ 自由 ၏ 「由」ကို 「ゆう」ဟု ဖတ်ရသဖြင့် 「ゆ」ကို ချန်ထား၍ မရပါ။ 「じうな」အစား 「じゆうな」ဖြစ်ရပါသည်။',
      'じゆうな': 'မှန်ပါသည်။ 自由（じゆう）မှာ “လွတ်လပ်ခြင်း / အားလပ်ခြင်း” ဖြစ်ပြီး な ဖြင့် 時間 ကို အထူးပြုထားပါသည်။ 自由な時間 သည် “အားလပ်ချိန်” ဖြစ်၍ စနေနေ့တွင် အားလပ်ချိန်များသောကြောင့် ဝမ်းသာသည်ဟူသော ဝါကျနှင့် ကိုက်ညီပါသည်။ 「じ ゆうな」အတွင်းရှိ နေရာလွတ်သည် PDF မှ စာသားထုတ်ယူရာတွင် ပါလာခြင်း ဖြစ်ပါသည်။',
    };
    return { summary, choices: question.choices.map((choice, index) => ({ index, explanation: reasons[plain(choice)] || `${summary} ${readingReason(choice, correct)}` })), source: 'reading-comparison' };
  }
  return {
    summary,
    choices: question.choices.map((choice, index) => {
      if (index === question.answer) return { index, explanation: `မှန်ပါသည်။ ${summary} ${spelling ? 'မေးခွန်းတွင် ပေးထားသော အသံထွက်၏ စကားလုံးရေးပုံနှင့် ကိုက်ညီပါသည်။' : 'မျဉ်းသားထားသော စကားလုံးကို ဝါကျအတွင်း ဤအသံထွက်ဖြင့် ဖတ်ရပါသည်။'}` };
      if (hira(choice) === hira(correct)) return { index, explanation: `ဤရွေးချယ်မှုသည် နေရာလွတ်များဖယ်ပြီး ဖတ်ပါက အဖြေမှန်နှင့် တူနေပါသည်။ ${summary} မူရင်း PDF ရှိ ရွေးချယ်စရာနှင့် အဖြေကီးကို ပြန်စစ်ရန် လိုပါသည်။` };
      if (!spelling) return { index, explanation: `မှားပါသည်။ ${readingReason(choice, correct)}` };
      const { wrong, right } = difference(plain(choice), correct);
      const reason = wrong && right ? `「${wrong}」အစား 「${right}」ကို သုံးရပါသည်။`
        : right ? `ရေးပုံတွင် 「${right}」 ကျန်နေပါသည်။` : `「${wrong}」ကို ပိုထည့်ထားပါသည်။`;
      return { index, explanation: `မှားပါသည်။ ${reason} အသံတူနိုင်သော်လည်း ကန်ဂျီရေးပုံမတူလျှင် တူညီသောစကားလုံးဟု မယူဆရပါ။` };
    }),
    source: 'reading-comparison',
  };
}
