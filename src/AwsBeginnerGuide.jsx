import { AwsLocalized, useAwsLanguage } from './AwsLanguage.jsx';
import React from 'react';
import { awsBeginnerLessons, awsFoundationTopics, awsBeginnerSources } from './awsBeginnerLessons.js';
import { awsPlainLessons } from './awsPlainLessons.js';
import { awsPlainEnglishLessons } from './awsPlainEnglishLessons.js';
import { awsPlainEnglishTerms, awsPlainEnglishFoundations } from './awsPlainEnglishTerms.js';

const partGuides = {
  'Part 1': 'ပထမဆုံး cloud နှင့် app တစ်ခု၏ အလုပ်လုပ်ပုံကို လေ့လာပါ။ ထို့နောက် လူနှင့် program ကို ခွင့်ပြုချက်ပေးခြင်း၊ network ခွဲခြင်း၊ data ကာကွယ်ခြင်းကို Chapter 1 မှ 9 အထိ အစဉ်လိုက် သင်ယူပါ။',
  'Part 2': 'Part 1 ၏ account၊ permission၊ network နှင့် backup ကို သိထားလျှင် ပိုလွယ်ပါမည်။ Chapter 10 မှ 17 တွင် စက်ပျက်ခြင်း၊ request များခြင်းနှင့် data ပြန်ယူခြင်းကို အဆင့်လိုက် လေ့လာပါ။',
  'Part 3': 'Part 1 နှင့် Part 2 ပြီးမှ စွမ်းဆောင်ရည်ကို လေ့လာပါ။ Chapter 18 မှ 25 တွင် ဘယ်အပိုင်းနှေးနေသလဲကို တိုင်းတာပြီး storage၊ compute၊ database နှင့် network ကို ကိုက်ညီအောင် ရွေးတတ်ရန် သင်ယူပါ။',
  'Part 4': 'စရိတ်ကို လုံခြုံရေးနှင့် ခံနိုင်ရည် မပျက်ဘဲ လျှော့တတ်ရန် Part 1 မှ 3 ၏ အခြေခံများလိုသည်။ Chapter 26 မှ 30 တွင် သုံးစွဲမှုပမာဏမှ စတင်၍ compute၊ storage၊ database နှင့် traffic ကုန်ကျမှုကို ခွဲတွက်ပါ။',
};

export default function AwsBeginnerGuide({ chapter, part, chapters, onOpenChapter, canOpenChapter }) {
  const { language } = useAwsLanguage();
  const original = awsBeginnerLessons[chapter.id];
  const lesson = language === 'my' ? awsPlainLessons[chapter.id] : language === 'en' ? awsPlainEnglishLessons[chapter.id] : null;
  const guide = lesson && original ? {
    ...original, goal: lesson[0], steps: [lesson[1], lesson[2]],
    question: lesson[3], answer: lesson[4],
    terms: original.terms.map(([term, explanation]) => [term, language === 'en' ? awsPlainEnglishTerms[term] ?? explanation : explanation]),
  } : original;
  const foundationTopics = language === 'en' ? awsPlainEnglishFoundations : awsFoundationTopics;
  if (!guide) return null;
  return <AwsLocalized><section className="aws-beginner-guide" lang="my" aria-labelledby={`aws-beginner-${chapter.id}`}>
    <header><span className="aws-kicker">BEGINNER GUIDE</span><h3 id={`aws-beginner-${chapter.id}`}>အစမှ စတင်လေ့လာမည့်သူများအတွက်</h3><p>{partGuides[part]}</p></header>
    <details className="aws-foundation-guide" open={chapter.id === 1}>
      <summary>Cloud ကို မသိသေးလျှင် ဒီနေရာမှ စပါ</summary>
      <p>ဤအခြေခံရှင်းလင်းချက်များကို အရင်ဖတ်ပြီး စာရွက်ပေါ်တွင် app ပုံဆွဲကြည့်ပါ။ AWS account ဖွင့်ခြင်း သို့မဟုတ် resource တည်ဆောက်ခြင်း မလိုဘဲ လေ့လာနိုင်ပါသည်။</p>
      <dl>{foundationTopics.map(([term, explanation]) => <React.Fragment key={term}><dt>{term}</dt><dd>{explanation}</dd></React.Fragment>)}</dl>
      <p>ဥပမာဆိုင်တစ်ခုတည်းကို အခြေခံ၍ လေ့လာပါမည်။ Part 1 တွင် ဆိုင်ကို ကာကွယ်မည်၊ Part 2 တွင် ပျက်လျှင် ဆက်အလုပ်လုပ်နိုင်အောင် လုပ်မည်၊ Part 3 တွင် မြန်အောင်လုပ်မည်၊ Part 4 တွင် လိုအပ်ချက်မပျက်ဘဲ စရိတ်ကို ပြင်ဆင်မည်။</p>
      <ul className="aws-beginner-sources">{awsBeginnerSources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.title} · AWS</a></li>)}</ul>
    </details>
    {guide.prerequisites.length > 0 && <div className="aws-beginner-prerequisites"><strong>မသိသေးလျှင် အရင်ပြန်ဖတ်ရန်</strong><div>{guide.prerequisites.map(id => {
      const previous = chapters.find(item => item.id === id);
      return <button key={id} type="button" className="secondary-button" disabled={!canOpenChapter(id)} onClick={() => onOpenChapter(id)}>Chapter {id} · {previous.my}</button>;
    })}</div></div>}
    <h4>ဒီအခန်းပြီးလျှင် ဘာလုပ်တတ်မလဲ</h4><p>{guide.goal}</p>
    <h4>အရင်နားလည်ရမည့် စကားလုံးများ</h4>
    <dl>{guide.terms.map(([term, explanation]) => <React.Fragment key={term}><dt>{term}</dt><dd>{explanation}</dd></React.Fragment>)}</dl>
    <h4>ဥပမာကို တစ်ဆင့်ချင်း လိုက်ကြည့်ပါ</h4><ol>{guide.steps.map(step => <li key={step}>{step}</li>)}</ol>
    <aside className="aws-beginner-mistake"><strong>မကြာခဏ မှားနားလည်တတ်သည့်အချက်</strong><p>{guide.mistake}</p></aside>
    <div className="aws-beginner-check"><h4>နားလည်မှုကို ကိုယ်တိုင်စစ်ကြည့်ပါ</h4><p>{guide.question}</p><details key={chapter.id}><summary>အဖြေနှင့် အကြောင်းရင်းကို ကြည့်မည်</summary><p>{guide.answer}</p></details></div>
    <p className="aws-beginner-next">မိမိစကားဖြင့် ဥပမာကို ပြန်ရှင်းနိုင်ပြီဆိုလျှင် အောက်ပါ အသေးစိတ်သင်ခန်းစာကို ဆက်ဖတ်ပါ။ ပြီးလျှင် Exercises တွင် လေ့ကျင့်ပြီး မှားသောအဖြေ၏ အကြောင်းရင်းကို ပြန်ဖတ်ပါ။ မရှင်းသေးလျှင် စကားလုံးများနှင့် ဥပမာအဆင့်များကို ပြန်ကြည့်ပါ။</p>
  </section></AwsLocalized>;
}
