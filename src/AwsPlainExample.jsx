import React from 'react';
import { useAwsLanguage } from './AwsLanguage.jsx';
import { awsPlainLessons } from './awsPlainLessons.js';
import { awsPlainEnglishLessons } from './awsPlainEnglishLessons.js';

export default function AwsPlainExample({ chapter }) {
  const { language, translate: t } = useAwsLanguage();
  const lesson = language === 'en' ? awsPlainEnglishLessons[chapter] : awsPlainLessons[chapter];
  if (!['my', 'en'].includes(language) || !lesson) return null;
  return <section className="aws-beginner-guide" lang={language} data-aws-language-fixed>
    <h4>{language === 'en' ? 'A simple example of this topic' : 'ဒီအကြောင်းကို ဥပမာနဲ့ ကြည့်ရအောင်'}</h4>
    <p>{t(lesson[0])}</p><p>{t(lesson[1])}</p>
    <h4>{language === 'en' ? 'What to check before choosing' : 'ရွေးတဲ့အခါ ဘာကြည့်မလဲ'}</h4><p>{t(lesson[2])}</p>
    <details><summary>{t(lesson[3])}</summary><p>{t(lesson[4])}</p></details>
  </section>;
}
