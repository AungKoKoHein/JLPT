import translations from './n3StudyMyanmar.json' with { type: 'json' };
import { practiceChoiceExplanation } from './practiceChoiceExplanations.js';

// Match source text rather than question IDs: cloud imports remap IDs and
// edited questions must never display an old question's translation.
export function n3PracticeMyanmar(value) {
  const text=typeof value==='string'?value:value?.text||'';
  if (/^問題/u.test(text.trim()) && text.length<220) {
    if (/読み方/u.test(text)) return 'မျဉ်းသားထားသော စကားလုံး၏ ဖတ်ပုံမှန်ကို ၁၊ ၂၊ ၃၊ ၄ ထဲမှ တစ်ခုရွေးပါ။';
    if (/漢字で書/u.test(text)) return 'မျဉ်းသားထားသော စကားလုံးအတွက် ကန်ဂျီရေးပုံမှန်ကို ၁၊ ၂၊ ၃၊ ၄ ထဲမှ တစ်ခုရွေးပါ။';
    if (/★/u.test(text)) return 'စကားလုံးများကို ဝါကျမှန်ရအောင် အစီအစဉ်ချပြီး ★ နေရာ၌ ကျရောက်သောအဖြေကို ရွေးပါ။';
    if (/言葉の使い方/u.test(text)) return 'ဖော်ပြထားသော စကားလုံးကို မှန်ကန်စွာ အသုံးပြုထားသည့် ဝါကျကို ရွေးပါ။';
    if (/意味が最も近/u.test(text)) return 'မျဉ်းသားထားသော စကားလုံးနှင့် အဓိပ္ပာယ်အနီးစပ်ဆုံး အဖြေကို ရွေးပါ။';
    if (/文章を読/u.test(text)&&/19.*23/u.test(text)) return 'စာပိုဒ်ကို ဖတ်ပြီး နံပါတ် ၁၉ မှ ၂၃ အတွင်း ကွက်လပ်များအတွက် အသင့်တော်ဆုံးအဖြေကို ရွေးပါ။';
    if (/入れ|入る|何を入/u.test(text)) return 'ဝါကျ၏ ကွက်လပ်အတွင်း ထည့်ရန် အသင့်တော်ဆုံးအဖြေကို ၁၊ ၂၊ ၃၊ ၄ ထဲမှ တစ်ခုရွေးပါ။';
    if (/読|見て/u.test(text)) return 'ပေးထားသော စာသား သို့မဟုတ် ဇယားကို ဖတ်ပြီး မေးခွန်းအတွက် အသင့်တော်ဆုံးအဖြေကို ၁၊ ၂၊ ၃၊ ၄ ထဲမှ တစ်ခုရွေးပါ။';
  }
  return translations[text]||'';
}

export function n3PracticeChoiceMyanmar(question, index) {
  const explanation = practiceChoiceExplanation(question)?.choices.find(choice => choice.index === index)?.explanation;
  if (explanation) return explanation;
  if (question.choicesMyanmar?.[index]) return question.choicesMyanmar[index];
  const problem=String(question.problem||'').normalize('NFKC').replace(/^問題\s*/u,'');
  const choice=question.choices[index];
  if (question.topic==='Vocabulary' && ['I','1'].includes(problem)) return `ဖတ်ပုံရွေးချယ်မှု — 「${choice}」`;
  if (question.topic==='Vocabulary' && ['II','2'].includes(problem)) return `ကန်ဂျီရွေးချယ်မှု — 「${choice}」`;
  return n3PracticeMyanmar(choice);
}
