import React from 'react';
import { useAwsLanguage } from './AwsLanguage.jsx';
import { awsPlainWalkthroughs } from './awsPlainWalkthroughs.js';
import { awsPlainLabNotes } from './awsPlainLabNotes.js';
import { awsPlainEnglishWalkthroughs, awsPlainEnglishLabNotes } from './awsPlainEnglishWalkthroughs.js';
import { awsJapaneseDiagramNotes } from './awsJapaneseDiagramNotes.js';

export default function AwsPlainWalkthrough({ diagram, lab = false, labId }) {
  const { language, translate: t } = useAwsLanguage();
  const diagrams = language === 'ja' ? awsJapaneseDiagramNotes : language === 'en' ? awsPlainEnglishWalkthroughs : awsPlainWalkthroughs;
  const labs = language === 'en' ? awsPlainEnglishLabNotes : awsPlainLabNotes;
  const example = lab ? labs[labId] : diagrams[diagram];
  if (!example || (language === 'ja' && lab)) return null;
  return <aside className="aws-beginner-guide" lang={language} data-aws-language-fixed>
    <h4>{language === 'ja' ? 'この例で図を読んでみましょう' : language === 'en' ? lab ? 'What to look for in this lab' : 'Follow the diagram with this example' : lab ? 'ဒီလေ့ကျင့်ခန်းမှာ ဘာကို ကြည့်ရမလဲ' : 'ပုံကို ဒီဥပမာနဲ့ လိုက်ကြည့်ပါ'}</h4>
    <p>{t(example[0])}</p><h4>{language === 'ja' ? '押さえておきたい点' : language === 'en' ? 'The important part' : 'နားလည်ထားဖို့ အရေးကြီးတာ'}</h4><p>{t(example[1])}</p>
  </aside>;
}
