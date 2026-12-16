import React from 'react';
import { studyNotesForQuestion } from './awsQuestionStudyNotes.js';
import { bilingualAwsMyanmar } from './awsMyanmarGlossary.js';

export default function AwsQuestionStudyHelp({ question, language }) {
  if (!['my', 'en'].includes(language)) return null;
  const notes = studyNotesForQuestion(question, language);
  return <section className="aws-beginner-guide" lang={language} data-aws-language-fixed>
    <h4>{language === 'en' ? 'Understand the choice instead of memorizing it' : 'အဖြေနာမည်ပဲ မကျက်ဘဲ ဒီလိုပြန်စဉ်းစားကြည့်ပါ'}</h4>
    {language === 'en' ? <ol>
      <li>What problem is the company trying to solve: speed, cost, security or keeping the app available?</li>
      <li>Find the must-have conditions. For example: no lost orders, immediate reads or no changes to app code.</li>
      <li>Explain how each option meets those conditions. A useful service can still be the wrong fit for this question.</li>
    </ol> : <ol>
      <li>ကုမ္ပဏီက ဘာကို ဖြေရှင်းချင်တာလဲ။ မြန်ချင်တာလား၊ စရိတ်လျှော့ချင်တာလား၊ စက်ပျက်လည်း ဆက်သုံးချင်တာလား။</li>
      <li>မဖြစ်မနေလိုတဲ့အချက်ကို ရှာပါ။ ဥပမာ data မပျောက်ရဘူး၊ ချက်ချင်းဖတ်ရမယ်၊ app code မပြင်နိုင်ဘူးဆိုတာတွေ။</li>
      <li>ရွေးချယ်စရာတစ်ခုချင်းက အဲဒီလိုအပ်ချက်ကို ဘယ်လိုဖြည့်ပေးလဲ ပြန်ပြောကြည့်ပါ။ Service က ကောင်းပေမယ့် ဒီမေးခွန်းနဲ့ မကိုက်တာ ဖြစ်နိုင်တယ်။</li>
    </ol>}
    {notes.map(note => <div key={note.title}><h4>{language === 'my' ? bilingualAwsMyanmar(note.title) : note.title}</h4><p>{language === 'my' ? bilingualAwsMyanmar(note.text) : note.text}</p></div>)}
  </section>;
}
