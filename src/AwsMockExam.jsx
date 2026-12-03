import React, { useEffect, useRef, useState } from 'react';
import { createAwsMockExam, awsMockDomains } from './awsMockExam.js';
import { awsAnswerStatus, toggleAwsAnswer } from './awsPractice.js';
import { localizeAwsQuestion } from './awsPracticeLanguage.js';
import './awsPractice.css';
import './n3QuestionLayout.css';
import './mockExamDesign.css';
import ConfirmDialog from './ConfirmDialog.jsx';
import useQuestionNavigation from './useQuestionNavigation.js';
import { scrollToQuestion } from './questionPresentation.js';

const domainLabels = {
  security: 'လုံခြုံသော စနစ်များ တည်ဆောက်ခြင်း',
  resilience: 'ချို့ယွင်းမှုကို ခံနိုင်ရည်ရှိသော စနစ်များ တည်ဆောက်ခြင်း',
  performance: 'စွမ်းဆောင်ရည်မြင့်သော စနစ်များ တည်ဆောက်ခြင်း',
  cost: 'ကုန်ကျစရိတ်သက်သာသော စနစ်များ တည်ဆောက်ခြင်း',
};

export default function AwsMockExam({ language = 'en', onLanguageChange }) {
  const [questions] = useState(() => createAwsMockExam());
  const [deadline, setDeadline] = useState(() => Date.now() + 120 * 60 * 1000);
  const [paused, setPaused] = useState(false);
  const [hideTimer, setHideTimer] = useState(false);
  const [remaining, setRemaining] = useState(7200);
  const [answers, setAnswers] = useState({});
  const [flags, setFlags] = useState({});
  const [index, setIndex] = useState(0);
  const [finished, setFinished] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const questionCard = useRef(null);
  useQuestionNavigation(questionCard, index, !finished);
  useEffect(() => { scrollToQuestion(questionCard.current); }, [index]);
  useEffect(() => {
    if (finished || paused) return;
    const tick = () => {
      const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining(seconds);
      if (!seconds) setFinished(true);
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [deadline, finished, paused]);
  const question = localizeAwsQuestion(questions[index], language);
  const selected = answers[question.id] || [];
  const answered = questions.filter(q => answers[q.id]?.length === q.selectCount).length;
  const correct = q => awsAnswerStatus(q, answers[q.id] || [], true) === 'Correct';
  const score = questions.filter(correct).length;
  return <article className="mock-exam-panel mock-attempt n3-letter-layout aws-mock-exam" lang="my">
    <div className="mock-exam-topline"><div><div className="mock-exam-eyebrow">AWS SAA-C03 · အစမ်းစာမေးပွဲ</div><h2>{finished ? 'အဖြေလွှာ တင်ပြီးပါပြီ' : `မေးခွန်း ${index + 1} / 60`}</h2></div><div className="mock-timer-block">
      {!hideTimer && <div className={`mock-timer${remaining < 300 ? ' low-time' : ''}`}><span>{paused ? 'အချိန်ရေတွက်မှု ရပ်ထားသည်' : 'ကျန်ချိန်'}</span><strong>{Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, '0')}</strong></div>}
      {!finished && <><div className="mock-timer-controls"><button type="button" className="secondary-button" onClick={() => { if (paused) setDeadline(Date.now() + remaining * 1000); setPaused(value => !value); }}>{paused ? 'Resume timer' : 'Pause timer'}</button><button type="button" className="secondary-button" onClick={() => { setRemaining(7200); setDeadline(Date.now() + 7200000); setPaused(false); }}>Reset timer</button></div><label className="mock-hide-timer"><input type="checkbox" checked={hideTimer} onChange={event => setHideTimer(event.target.checked)} /> အချိန် ဖျောက်ထားမည်</label></>}
    </div></div>
    <div className="mock-progress" aria-label={`မေးခွန်း ${index + 1} / 60`}><div style={{width: `${(index + 1) / 60 * 100}%`}} /></div>
    <div className="aws-practice-toolbar"><label>မေးခွန်းဘာသာစကား <select value={language} onChange={event => onLanguageChange(event.target.value)}><option value="en">အင်္ဂလိပ်</option><option value="my">မြန်မာ</option><option value="ja">ဂျပန်</option></select></label></div>
    {finished && <section className="aws-results" aria-label="စာမေးပွဲရလဒ်"><h3>အဖြေမှန် {score} / 60 ပုဒ် · {Math.round(score / 60 * 100)}%</h3><p>ဤရလဒ်သည် အစမ်းစာမေးပွဲတွင် မှန်ကန်စွာဖြေဆိုထားသည့် ရာခိုင်နှုန်းဖြစ်ပါသည်။ AWS သည် အမှတ်များကို သတ်မှတ်စနစ်ဖြင့် ပြောင်းလဲတွက်ချက်သောကြောင့် ဤရာခိုင်နှုန်းဖြင့် တရားဝင်စာမေးပွဲ အောင်မအောင်ကို မခန့်မှန်းနိုင်ပါ။</p>{awsMockDomains.map(domain => <p key={domain.id}>{domainLabels[domain.id]}: {questions.filter(q => q.examDomain === domain.id && correct(q)).length} / {domain.count}</p>)}<p>မိမိအဖြေနှင့် ရှင်းလင်းချက်ကို ပြန်ကြည့်ရန် အောက်မှ မေးခွန်းတစ်ပုဒ်ကို ရွေးပါ။</p></section>}

    <div className="mock-attempt-grid"><section className="mock-question-card mock-split-question" ref={questionCard} tabIndex={-1}>
      <div className="practice-prompt-panel"><div className="n3-question-header"><div className="mock-question-meta"><h3>မေးခွန်း {index + 1} / 60</h3><span>အဖြေ {question.selectCount} ခု ရွေးပါ</span></div><aside className="mock-question-nav"><details className="mock-navigation-drawer"><summary>မေးခွန်းများ · ပြန်စစ်ရန် မှတ်ထားသည့် မေးခွန်း {Object.values(flags).filter(Boolean).length} ပုဒ်</summary><nav className="mock-question-palette" aria-label="စာမေးပွဲမေးခွန်းများ">{questions.map((q, i) => <button type="button" key={q.id} className={`${index === i ? "current " : ""}${answers[q.id]?.length === q.selectCount ? "answered " : ""}${flags[q.id] ? "flagged" : ""}`} aria-current={index === i ? 'step' : undefined} onClick={() => setIndex(i)}>{i + 1}{flags[q.id] ? ' ⚑' : ''}{finished ? correct(q) ? ' ✓' : ' ✗' : answers[q.id]?.length === q.selectCount ? ' ✓' : ''}</button>)}</nav></details></aside></div><div className="aws-source-body" lang={language}><div className="aws-prompt">{question.prompt.map((p, i) => <p key={i}>{p}</p>)}</div>{question.promptImages.map(asset => <img key={asset.src} className="aws-policy-image" src={asset.src} alt={asset.alt} />)}<ol className="n3-source-options" type="A">{question.choices.map((choice, i) => { const asset = question.choiceImages[String.fromCharCode(65 + i)]; return <li key={i}>{choice}{asset && <img className="aws-policy-image" src={asset.src} alt={asset.alt} />}</li>; })}</ol></div></div>
      <div className="practice-response-panel" aria-label="စာမေးပွဲအဖြေများ"><div className="practice-response-heading"><strong>အဖြေကို ရွေးပါ</strong><span>အစမ်းစာမေးပွဲ</span></div><fieldset className="mock-answer-list" disabled={finished}><legend>အဖြေ {question.selectCount} ခု ရွေးပါ</legend>{question.choices.map((choice, i) => { const letter = String.fromCharCode(65 + i); return <label key={letter} className={`mock-answer-option${selected.includes(letter) ? ' selected' : ''}${finished && question.answers.includes(letter) ? ' correct' : ''}${finished && selected.includes(letter) && !question.answers.includes(letter) ? ' incorrect' : ''}`}><input type={question.selectCount === 1 ? 'radio' : 'checkbox'} name={`aws-mock-${question.id}`} checked={selected.includes(letter)} onChange={() => setAnswers(current => ({...current, [question.id]: toggleAwsAnswer(selected, letter, question.selectCount)}))} /><span className="mock-option-letter">{letter}</span><span className="n3-answer-accessible" lang={language}>{choice}</span></label>; })}</fieldset>
        <p>ရွေးထားသည့်အဖြေ {selected.length} / {question.selectCount} ခု</p>
        {!finished && <div className="mock-question-actions"><label className="mock-flag"><input type="checkbox" checked={!!flags[question.id]} onChange={() => setFlags(current => ({...current, [question.id]: !current[question.id]}))} /> ပြန်စစ်ရန် မှတ်ထားမည်</label><button type="button" className="text-button" disabled={!selected.length} onClick={() => setAnswers(current => ({...current, [question.id]: []}))}>Clear answer</button></div>}
        {finished && <div className="aws-explanation"><h3>{correct(question) ? 'အဖြေမှန်ပါသည်' : 'အဖြေမမှန်ပါ'}</h3><p>မိမိအဖြေ: {selected.join(', ') || 'မဖြေရသေးပါ'} · အဖြေမှန်: {question.answers.join(', ')}</p><p lang={language}>{question.explanation}</p>{question.references?.map(ref => <p key={ref.url}><a href={ref.url} target="_blank" rel="noreferrer">{ref.title}</a></p>)}</div>}
        <div className="mock-navigation-controls"><button type="button" className="secondary-button" disabled={index === 0} onClick={() => setIndex(index - 1)}>Back</button><span>{index + 1} / 60</span>{index === 59 && !finished ? <button type="button" className="primary-button" onClick={() => setConfirm(true)}>Finish exam</button> : <button type="button" className="primary-button" disabled={index === 59} onClick={() => setIndex(index + 1)}>Next</button>}</div>
        {!finished && index < 59 && <button type="button" className="mock-finish-button" onClick={() => setConfirm(true)}>Finish exam</button>}
      </div></section>
    </div>
    {confirm && !finished && <ConfirmDialog title="အဖြေလွှာတင်မည်လား။" message={`မဖြေရသေးသော သို့မဟုတ် အဖြေမပြည့်စုံသော မေးခွန်း ${60 - answered} ပုဒ် ရှိပါသည်။ အဖြေလွှာတင်ပြီး အဖြေမှန်များကို ကြည့်မည်လား။`} confirmLabel="Finish and view results" cancelLabel="Keep working" onClose={() => setConfirm(false)} onConfirm={() => { setFinished(true); setConfirm(false); }} />}
  </article>;
}
