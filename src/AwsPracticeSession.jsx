import AwsQuestionStudyHelp from './AwsQuestionStudyHelp.jsx';
import { AwsLocalized } from './AwsLanguage.jsx';
import React, { useContext, useEffect, useRef, useState } from 'react';
import { awsQuestions, awsPracticeTitle, awsAnswerStatus, toggleAwsAnswer } from './awsPractice.js';
import { awsPracticeLabels, hasAwsPracticeTranslation, localizeAwsQuestion } from './awsPracticeLanguage.js';
import './awsPractice.css';
import { awsOriginalQuestions } from './awsOriginalQuestions.js';
import { awsServices, awsAllChapters } from './awsServiceCatalog.js';
import { awsMockDomains } from './awsMockExam.js';
import { questionReview } from './awsQuestionReview.js';
import { matchesAwsPracticeFilter } from './awsPracticeFilters.js';
import { useAwsLocalProgress } from './AwsStudyGuide.jsx';
import { StudyAccountContext } from './StudyAccount.jsx';
import { parseAwsPracticeProgress } from './awsPracticeProgress.js';
const practiceQuestions = [...awsQuestions, ...awsOriginalQuestions];

export default function AwsPracticeSession({ language = 'en', onLanguageChange }) {
  const [ownLanguage, setOwnLanguage] = useState(language);
  const activeLanguage = onLanguageChange ? language : ownLanguage;
  const changeLanguage = onLanguageChange || setOwnLanguage;
  const text = key => awsPracticeLabels[key][activeLanguage];
  const statusText = value => text(({ Correct: 'correct', Review: 'review', Unchecked: 'unchecked', Ungraded: 'ungraded' })[value]);
  const [index, setIndex] = useState(0);
  const account = useContext(StudyAccountContext);
  const progressKey = `aws-practice-progress:${account?.uid || 'local'}:v2`;
  const stored = useRef(null);
  if (!stored.current) { try { stored.current = parseAwsPracticeProgress(localStorage.getItem(progressKey), practiceQuestions); } catch { stored.current = {}; } }
  const [answers, setAnswers] = useState(stored.current.answers || {});
  const [submitted, setSubmitted] = useState(stored.current.submitted || {});
  const [saveError, setSaveError] = useState('');
  useEffect(()=>{try { localStorage.setItem(progressKey, JSON.stringify({answers,submitted})); setSaveError(''); } catch { setSaveError('Progress could not be saved in this browser.'); }},[answers,submitted,progressKey]);
  const bookmarks = useAwsLocalProgress('bookmarks');
  const [studyFilter, setStudyFilter] = useState({service:'',chapter:'',domain:'',review:''});
  const filteredQuestions = practiceQuestions.filter(item=>matchesAwsPracticeFilter(item, studyFilter, {answers,submitted,bookmarks:bookmarks.saved}));
  const filteredIndex = filteredQuestions.findIndex(item => item.id === practiceQuestions[index]?.id);
  useEffect(()=>{
    if(filteredQuestions.length && !filteredQuestions.some(q=>q.id===practiceQuestions[index]?.id)) setIndex(practiceQuestions.indexOf(filteredQuestions[0]));
  },[studyFilter,answers,submitted,bookmarks.saved,index]);
  const changeFilter = (key, value) => { const next={...studyFilter,[key]:value};setStudyFilter(next);const first=practiceQuestions.findIndex(item=>matchesAwsPracticeFilter(item,next,{answers,submitted,bookmarks:bookmarks.saved}));if(first>=0)setIndex(first);setResults(false); };
  const [results, setResults] = useState(false);
  const [filter, setFilter] = useState('all');
  const card = useRef(null);
  const question = localizeAwsQuestion(practiceQuestions[index], activeLanguage);
  const selected = answers[question.id] || [];
  const checked = Boolean(submitted[question.id]);
  const completed = Object.values(submitted).filter(Boolean).length;
  const graded = practiceQuestions.filter(item => submitted[item.id] && Array.isArray(item.answers));
  const correct = graded.filter(item => awsAnswerStatus(item, answers[item.id] || [], true) === 'Correct').length;
  const status = awsAnswerStatus(question, selected, checked);
  const select = nextIndex => {
    setIndex(nextIndex); setResults(false);
    requestAnimationFrame(() => { card.current?.focus({ preventScroll: true }); card.current?.scrollIntoView({ block: 'start' }); });
  };
  const restart = () => { setAnswers({}); setSubmitted({}); select(0); };
  const chooseAnswer = letter => {
    if (checked) return;
    const next = toggleAwsAnswer(selected, letter, question.selectCount);
    setAnswers(current => ({ ...current, [question.id]: next }));
    if (next.length === question.selectCount) {
      setSubmitted(current => ({ ...current, [question.id]: true }));
    }
  };
  const visibleResults = filteredQuestions.filter(item => filter === 'all' || (filter === 'unchecked' ? !submitted[item.id] : submitted[item.id]));

  return <AwsLocalized><article className="aws-practice-session" lang={activeLanguage}>
    <div className="aws-session-heading">
      <div><p className="reading-eyebrow">AWS · {text('practice')}</p><h2>{awsPracticeTitle}</h2></div>
      <div className="aws-progress"><span>{text('question')} {index + 1} / {practiceQuestions.length}</span><progress value={completed} max={practiceQuestions.length} aria-label={text('progress')} /><span>{completed} {text('submitted')}</span></div>
    </div>
    <div className="aws-practice-toolbar">
      <label className="aws-exercise-language">{text('language')}
        <select aria-label={text('language')} value={activeLanguage} onChange={event => changeLanguage(event.target.value)}>
          <option value="my" lang="my">မြန်မာ</option>
          <option value="en" lang="en">English</option>
          <option value="ja" lang="ja">日本語</option>
        </select>
      </label>
      {activeLanguage !== 'en' && <p className="reading-note">{text(question.original ? 'authored' : hasAwsPracticeTranslation(question, activeLanguage) ? 'machine' : 'pending')}</p>}
    </div>
    <div className="aws-guide-filters">
      <label>Service<select aria-label="Practice service" value={studyFilter.service} onChange={event=>changeFilter('service',event.target.value)}><option value="">All services (unclassified items remain in All)</option>{awsServices.map(item=><option value={item.id} key={item.id}>{item.name}</option>)}</select></label>
      <label>Chapter<select aria-label="Practice chapter" value={studyFilter.chapter} onChange={event=>changeFilter('chapter',event.target.value)}><option value="">All chapters</option>{awsAllChapters.map(item=><option value={item.id} key={item.id}>{item.id} - {item.en}</option>)}</select></label>
      <label>Exam domain<select aria-label="Practice domain" value={studyFilter.domain} onChange={event=>changeFilter('domain',event.target.value)}><option value="">All domains</option>{awsMockDomains.map(item=><option value={item.id} key={item.id}>{item.label}</option>)}</select></label>
      <label>Review<select aria-label="Practice review" value={studyFilter.review} onChange={event=>changeFilter('review',event.target.value)}><option value="">All questions</option><option value="incorrect">Incorrect answers</option><option value="bookmarked">Bookmarks</option><option value="needs-review">Answer review pending</option></select></label>
    </div>
    <p role="status">{filteredQuestions.length} questions match. Domain/service filters currently include individually classified items; unclassified items remain available in All.</p>
    {(saveError || bookmarks.error) && <p role="status">{saveError || bookmarks.error}</p>}
    {!filteredQuestions.length ? <p>No questions match. Change the filters to continue.</p> : results ? <section className="aws-results">
      <h3>{text('results')}</h3>
      <p>{completed} / {practiceQuestions.length} {text('submitted')} · {text('correct')}: {correct} / {graded.length} {text('graded')} · {completed - graded.length} {text('ungraded')}</p>
      <p>{text('source')}</p>
      <label>{text('show')} <select value={filter} onChange={event => setFilter(event.target.value)}><option value="all">{text('all')}</option><option value="submitted">{text('submitted')}</option><option value="unchecked">{text('unchecked')}</option></select></label>
      <div className="aws-result-list">{visibleResults.map(item => <button key={item.id} type="button" onClick={() => select(item.number - 1)}><strong>{text('question')} #{item.number}</strong><span lang={hasAwsPracticeTranslation(item, activeLanguage) ? activeLanguage : 'en'}>{localizeAwsQuestion(item, activeLanguage).prompt.join(' ')}</span><small>{statusText(awsAnswerStatus(item, answers[item.id] || [], submitted[item.id]))}{submitted[item.id] ? ` · ${(answers[item.id] || []).join(', ')}` : ''}</small></button>)}</div>
      {!visibleResults.length && <p>{text('empty')}</p>}
      <div className="aws-actions"><button type="button" className="secondary-button" onClick={() => setResults(false)}>{text('back')}</button><button type="button" className="primary-button" onClick={restart}>{text('restart')}</button></div>
    </section> : <div className="aws-practice-layout">
      <section className="aws-source-card" aria-labelledby="aws-question-heading" ref={card} tabIndex={-1}>
        <header><h3 id="aws-question-heading">{text('question')} #{question.number}</h3><div className="aws-question-header-tools"><select id="aws-question-select" aria-label={text('selectQuestion')} value={index} onChange={event => select(Number(event.target.value))}>{practiceQuestions.map((item, itemIndex) => !filteredQuestions.some(q=>q.id===item.id) ? null : <option key={item.id} value={itemIndex}>#{item.number}{submitted[item.id] ? ` · ${text('submitted')}` : ''}</option>)}</select><span>{question.original ? "Original practice - not official AWS questions" : "Supplied practice - not official AWS questions"}</span></div></header>
        <button type="button" className="secondary-button" aria-pressed={Boolean(bookmarks.saved[question.id])} onClick={()=>bookmarks.toggle(question.id)}>{bookmarks.saved[question.id] ? 'Remove bookmark' : 'Bookmark question'}</button>
        <p className="reading-note">{questionReview(question).answerReviewed && !questionReview(question).issue ? 'Answer and per-option rationale reviewed against the linked documentation.' : 'Supplied answer key remains under review; this result is for practice only.'}</p>
        {questionReview(question).issue && <p className="reading-note">Review needed: {questionReview(question).issue} <a href={questionReview(question).reference} target="_blank" rel="noreferrer">AWS reference</a></p>}
        <div className="aws-source-body" lang={hasAwsPracticeTranslation(question, activeLanguage) ? activeLanguage : 'en'}>
          <div className="aws-prompt">{question.prompt.map((paragraph, paragraphIndex) => <p key={paragraphIndex}>{paragraph}</p>)}</div>
          {question.promptImages.map(asset => <img key={asset.src} className="aws-policy-image" src={asset.src} alt={asset.alt} />)}
          <ol className="aws-source-options" type="A">{question.choices.map((choice, choiceIndex) => {
            const asset = question.choiceImages[String.fromCharCode(65 + choiceIndex)];
            return <li key={choiceIndex}>{choice}{asset && <img className="aws-policy-image" src={asset.src} alt={asset.alt} />}</li>;
          })}</ol>
          {question.sourceIssue && <p className="reading-note">{question.sourceIssue}</p>}
        </div>
      </section>
      <section className="aws-answer-panel" aria-label={text('selection')}>
        <fieldset disabled={checked}>
          <legend>{text(`choose${question.selectCount}`)}</legend>
          <div className="aws-answer-buttons">{question.choices.map((_, choiceIndex) => {
            const letter = String.fromCharCode(65 + choiceIndex);
            return <button type="button" key={letter} aria-pressed={selected.includes(letter)} className={`aws-answer-letter${selected.includes(letter) ? ' selected' : ''}${checked && question.answers?.includes(letter) ? ' correct' : ''}${status === 'Review' && selected.includes(letter) && !question.answers?.includes(letter) ? ' incorrect' : ''}`} disabled={question.selectCount > 1 && !selected.includes(letter) && selected.length >= question.selectCount} onClick={() => chooseAnswer(letter)}>{letter}</button>;
          })}</div>
        </fieldset>
        <p className="aws-selection-count" role="status">{selected.length} / {question.selectCount} {text('selected')}</p>
        {checked && question.explanation && <details key={question.id} className="aws-explanation"><summary>{text('explanation')}</summary><p style={{whiteSpace:'pre-line'}} lang={question.rationaleLanguage || (hasAwsPracticeTranslation(question, activeLanguage) ? activeLanguage : 'en')}>{question.explanation}</p><AwsQuestionStudyHelp question={question} language={activeLanguage} />{question.reviewExplanation && question.reviewExplanation !== question.explanation && <section lang="en"><h4>Per-option review</h4><p style={{whiteSpace:'pre-line'}}>{question.reviewExplanation}</p></section>}<ul>{question.references.map(reference => <li key={reference.url}><a href={reference.url} target="_blank" rel="noreferrer">{reference.title}</a></li>)}</ul></details>}
        <div className="aws-actions">
          {checked && <button type="button" className="secondary-button" onClick={() => { setAnswers(current => ({ ...current, [question.id]: [] })); setSubmitted(current => ({ ...current, [question.id]: false })); }}>{text('retry')}</button>}
        </div>
        <div className="aws-question-navigation"><button type="button" className="secondary-button" disabled={filteredIndex <= 0} onClick={() => select(practiceQuestions.indexOf(filteredQuestions[filteredIndex - 1]))}>{text('previous')}</button><button type="button" className="primary-button" onClick={() => { filteredIndex === filteredQuestions.length - 1 ? setResults(true) : select(practiceQuestions.indexOf(filteredQuestions[filteredIndex + 1])); }}>{filteredIndex === filteredQuestions.length - 1 ? text('finish') : text('next')}</button></div>
        <button type="button" className="secondary-button aws-results-button" onClick={() => setResults(true)}>{text('results')} ({completed}/{practiceQuestions.length})</button>
      </section>
    </div>}
  </article></AwsLocalized>;
}
