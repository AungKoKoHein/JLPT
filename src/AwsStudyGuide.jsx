import { AwsLocalized, useAwsLanguage } from './AwsLanguage.jsx';
import AwsPlainExample from './AwsPlainExample.jsx';
import React, { useContext, useEffect, useId, useState } from 'react';
import { StudyAccountContext } from './StudyAccount.jsx';
import { awsServices, awsServiceCategories, chapterPart, chapterServiceSections, serviceSupplements } from './awsServiceCatalog.js';
import AwsChapterBody from './AwsChapterBody.jsx';
import './awsStudyGuide.css';

const labels = { what: 'ဘာလဲ', why: 'ဘာကြောင့်လိုသလဲ', use: 'ဘယ်အချိန်သုံးမလဲ — လက်တွေ့ဥပမာ', avoid: 'ဘယ်အချိန် မရွေးသင့်သလဲ', comparison: 'ဆင်တူဝန်ဆောင်မှုများနှင့် နှိုင်းယှဉ်ခြင်း', misunderstanding: 'မှားနားလည်လွယ်သောအချက်', limits: 'ကန့်သတ်ချက်များ', keywords: 'စာမေးပွဲတွင် ခွဲသိရန် စကားလုံးများ' };

export function AwsSupplement({ item }) {
  const headingId = useId();
  return <AwsLocalized><section className="aws-supplement" aria-labelledby={headingId} lang="my">
    <h3 id={headingId}>{item.title}</h3>
    {['what', 'why'].map(key => <section key={key}><h4>{labels[key]}</h4><p>{item[key]}</p></section>)}
    <section><h4>အဆင့်လိုက် အလုပ်လုပ်ပုံ</h4><ol>{item.steps.map(step => <li key={step}>{step}</li>)}</ol></section>
    {['use', 'avoid', 'comparison', 'misunderstanding', 'limits', 'keywords'].map(key => <section key={key}><h4>{labels[key]}</h4><p>{item[key]}</p></section>)}
    <aside className="aws-chapter-japanese" data-aws-note lang="ja"><h4>Note</h4><p>{item.ja}</p></aside>
    <ul className="aws-official-links">{item.references.map(url => <li key={url}><a href={url} target="_blank" rel="noreferrer">AWS documentation — {new URL(url).pathname.split('/').at(-1)}</a></li>)}</ul>
  </section></AwsLocalized>;
}

export function useAwsLocalProgress(section) {
  const account = useContext(StudyAccountContext);
  const key = `aws-study:${account?.uid || 'local'}:${section}:v1`;
  const read = () => {
    try { const value = JSON.parse(localStorage.getItem(key) || '{}'); return value && typeof value === 'object' && !Array.isArray(value) ? value : {}; }
    catch { return {}; }
  };
  const [state, setState] = useState(() => ({ key, saved: read() }));
  const saved = state.key === key ? state.saved : read();
  const [error, setError] = useState('');
  useEffect(() => { setState({ key, saved: read() }); setError(''); }, [key]);
  const toggle = id => {
    const next = { ...saved, [id]: !saved[id] };
    try { localStorage.setItem(key, JSON.stringify(next)); setError(''); }
    catch { setError('ဤ browser တွင် တိုးတက်မှုကို မသိမ်းနိုင်ပါ။ ယခုဖွင့်ထားချိန်အတွက်သာ မှတ်ထားမည်။'); }
    setState({ key, saved: next });
  };
  return { saved, toggle, error };
}

function ServiceEntry({ service, complete, onToggle, onOpenChapter, canOpenChapter }) {
  const [open, setOpen] = useState(false);
  return <AwsLocalized><article className="aws-guide-card">
    <div className="aws-guide-card-meta"><span>{service.category} · {['', 'အရင်လေ့လာရန်', 'နောက်တစ်ဆင့်', 'အကျဉ်းချုပ်သိရန်'][service.priority]}</span><label><input type="checkbox" checked={complete} onChange={onToggle} /> လေ့လာပြီး</label></div>
    <details onToggle={event => setOpen(event.currentTarget.open)}><summary><h3>{service.name}</h3><p lang="my">{service.summary}</p></summary>
      {open && <div className="aws-guide-expanded">
        <AwsPlainExample chapter={service.chapter} />
        <aside className="aws-chapter-japanese" data-aws-note lang="ja"><h4>Note</h4><p>{service.ja}</p></aside>
        {serviceSupplements(service).map(item => <AwsSupplement key={item.id} item={item} />)}
        <h4 lang="my">မူလအခန်းမှ ဆက်စပ်ရှင်းလင်းချက်</h4>
        <AwsChapterBody blocks={chapterServiceSections(service)} />
        <p>Related comparisons: {awsServices.filter(item => item.category === service.category && item.id !== service.id).slice(0, 4).map(item => item.name).join(' · ')}</p>
        <button type="button" className="secondary-button" disabled={!canOpenChapter(service.chapter)} onClick={() => onOpenChapter(service.chapter)}>{chapterPart(service.chapter)} · Chapter {service.chapter}</button>
        <ul>{service.references.map(url => <li key={url}><a href={url} target="_blank" rel="noreferrer">{service.name} — AWS documentation</a></li>)}</ul>
      </div>}
    </details>
  </article></AwsLocalized>;
}

export default function AwsStudyGuide({ onOpenChapter, canOpenChapter }) {
  const { translate } = useAwsLanguage();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [priority, setPriority] = useState('all');
  const progress = useAwsLocalProgress('services');
  const services = awsServices.filter(item => (category === 'all' || item.category === category) && (priority === 'all' || item.priority === Number(priority)) && `${item.name} ${item.summary} ${translate(item.summary)} ${item.ja}`.normalize('NFKC').toLowerCase().includes(query.normalize('NFKC').trim().toLowerCase())).sort((a, b) => a.priority - b.priority || a.name.localeCompare(b.name));
  return <AwsLocalized><section className="aws-guide" lang="my"><header><p className="aws-kicker">AWS SAA-C03</p><h2>Service Guide</h2><p>အမည်ကျက်ရုံမဟုတ်ဘဲ လိုအပ်ချက်၊ ရွေးချယ်ရသည့်အကြောင်းနှင့် ကန့်သတ်ချက်ကို တွဲမှတ်ပါ။ အသေးစိတ်ဖွင့်လျှင် မူလအခန်းနှင့် မျှဝေထားသော ရှင်းလင်းချက်များကို ဖတ်နိုင်သည်။</p><p>{awsServices.filter(item => progress.saved[item.id]).length} / {awsServices.length} လေ့လာပြီး · ဤ account အတွက် ဤ browser တွင်သာ သိမ်းသည်။</p></header>
    <div className="aws-guide-filters"><label>ရှာရန်<input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="S3, queue, 暗号…" /></label><label>အမျိုးအစား<select value={category} onChange={event => setCategory(event.target.value)}><option value="all">အားလုံး</option>{awsServiceCategories.map(value => <option key={value}>{value}</option>)}</select></label><label>ဦးစားပေးအဆင့်<select value={priority} onChange={event => setPriority(event.target.value)}><option value="all">အားလုံး</option><option value="1">၁ — အရင်လေ့လာရန်</option><option value="2">၂ — နောက်တစ်ဆင့်</option><option value="3">၃ — အကျဉ်းချုပ်သိရန်</option></select></label></div>
    {progress.error && <p role="status">{progress.error}</p>}
    <p role="status">{services.length} ခု တွေ့သည်</p>
    <div className="aws-guide-list">{services.map(service => <ServiceEntry key={service.id} service={service} complete={Boolean(progress.saved[service.id])} onToggle={() => progress.toggle(service.id)} onOpenChapter={onOpenChapter} canOpenChapter={canOpenChapter} />)}</div>
    {!services.length && <p>ရှာဖွေမှုနှင့် ကိုက်ညီသော ဝန်ဆောင်မှုမရှိပါ။ စကားလုံး သို့မဟုတ် filter ကို ပြောင်းကြည့်ပါ။</p>}
    <footer><a href="https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-associate-03/saa-03-in-scope-services.html" target="_blank" rel="noreferrer">AWS official in-scope list</a> · စစ်ဆေးရက် 2026-12-08 · စာမေးပွဲစာရင်းတွင် ပါခြင်းနှင့် new customer အတွက် ရနိုင်ခြင်း မတူပါ။</footer>
  </section></AwsLocalized>;
}
