import React, { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState } from 'react';
import { awsStudyLanguages, awsStudyLanguageKey, readAwsStudyLanguage, translateAwsStudyText, compileAwsStudyTemplates, normalizeAwsTranslation } from './awsStudyLanguage.js';
import templateSources from './awsStudyTranslationTemplates.json';
import overrides from './awsStudyTranslationOverrides.json';
import { preserveAwsTechnicalTerms, isAwsTechnicalTerm, japaneseAwsTechnicalTerms } from './awsTechnicalTerms.js';
import './awsLanguage.css';
import { plainAwsMyanmar } from './awsPlainMyanmar.js';
import { bilingualAwsMyanmar } from './awsMyanmarGlossary.js';

const identity = value => value;
const AwsLanguageContext = createContext({ language: null, translate: identity, setLanguage: () => {}, loading: false, error: false });
const templates = compileAwsStudyTemplates(templateSources);
const loaders = {
  my: () => import('./awsStudyTranslations.my.json'),
  en: () => import('./awsStudyTranslations.en.json'),
  ja: () => import('./awsStudyTranslations.ja.json'),
};
const dictionaries = new Map();
export const useAwsLanguage = () => useContext(AwsLanguageContext);

export function AwsLanguageProvider({ children }) {
  const [language, setSelectedLanguage] = useState(() => {
    try { return readAwsStudyLanguage(localStorage); } catch { return 'my'; }
  });
  const [dictionary, setDictionary] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const generation = useRef(0);
  const load = useCallback(async next => {
    if (!awsStudyLanguages.includes(next)) return;
    const version = ++generation.current;
    setLoading(true); setError(false);
    try {
      if (!dictionaries.has(next)) dictionaries.set(next, loaders[next]().then(module => module.default));
      const value = await dictionaries.get(next);
      if (generation.current !== version) return;
      setDictionary(Object.fromEntries(Object.entries({ ...value, ...overrides[next] }).map(([key, text]) => [key, normalizeAwsTranslation(text, next)]))); setSelectedLanguage(next);
      try { localStorage.setItem(awsStudyLanguageKey, next); } catch { /* The preference still works for this visit. */ }
    } catch {
      dictionaries.delete(next);
      if (generation.current === version) setError(true);
    } finally { if (generation.current === version) setLoading(false); }
  }, []);
  useEffect(() => { load(language); return () => { generation.current++; }; }, []);
  const translate = useCallback(text => {
    if(typeof text === 'string' && /^(?:Note|日本語ノート|日本語総まとめ)$/.test(text.trim())) return 'Note';
    if(isAwsTechnicalTerm(text))return language === 'ja' ? japaneseAwsTechnicalTerms(text) : text;
    if(language === 'ja') return japaneseAwsTechnicalTerms(translateAwsStudyText(text, dictionary, templates));
    const translated = translateAwsStudyText(text, dictionary, templates);
    return language === 'my' ? bilingualAwsMyanmar(plainAwsMyanmar(translated)) : preserveAwsTechnicalTerms(translated);
  }, [dictionary, language]);
  const value = useMemo(() => ({ language, translate, setLanguage: load, loading, error }), [language, translate, load, loading, error]);
  return <AwsLanguageContext.Provider value={value}>{children}</AwsLanguageContext.Provider>;
}

// Translate React-rendered text while preserving component identity, event
// handlers, IDs, option values, URLs, state and saved answer identities.
// No DOM rewriting, HTML injection or runtime translation service is used.
function translateTree(node, translate, language) {
  if (typeof node === 'string') return translate(node);
  if (!React.isValidElement(node)) return node;
  const props = node.props;
  if (props['data-aws-language-fixed'] || props.translate === 'no'
    || ['code','pre','script','style'].includes(node.type)) return node;
  const next = {};
  for (const name of ['title','aria-label','placeholder','alt','label','quitLabel','message','confirmLabel','cancelLabel']) {
    if (typeof props[name] === 'string') next[name] = translate(props[name]);
  }
  if (props.lang && typeof node.type === 'string') next.lang = language;
  if (node.type === 'option' && props.value === undefined && typeof props.children === 'string') next.value = props.children;
  if (props.children !== undefined) next.children = React.Children.map(props.children, child => translateTree(child, translate, language));
  return React.cloneElement(node, next);
}

export function AwsLocalized({ children }) {
  const { language, translate } = useAwsLanguage();
  return language ? React.Children.map(children, child => translateTree(child, translate, language)) : children;
}

const copy = {
  my: { label:'AWS လေ့လာမည့်ဘာသာစကား', loading:'ဘာသာစကား ပြင်ဆင်နေသည်…', error:'ဘာသာပြန်ဖိုင် မဖွင့်နိုင်ပါ။ ဘာသာစကားကို ထပ်ရွေးကြည့်ပါ။', note:'ဖြည့်စွက်ဘာသာပြန်များကို စက်ဖြင့် ပြန်ဆိုထားသည်။ နည်းပညာဝေါဟာရနှင့် အတိအကျလိုအပ်ချက်ကို မူရင်း AWS စာတမ်းနှင့် တွဲစစ်ပါ။' },
  en: { label:'AWS study language', loading:'Loading language…', error:'Could not load this language. Select it again to retry.', note:'Additional study translations are machine translated. Check technical terms and exact requirements against the linked AWS documentation.' },
  ja: { label:'AWSの学習言語', loading:'言語を読み込み中…', error:'翻訳を読み込めませんでした。もう一度言語を選択してください。', note:'追加の学習用翻訳には機械翻訳を使用しています。技術用語や厳密な要件は、リンク先のAWS公式ドキュメントでも確認してください。' },
};

export function AwsLanguageSetting({ compact = false }) {
  const { language, setLanguage, loading, error } = useAwsLanguage();
  const id = useId();
  const text = copy[language || 'my'];
  return <div className={`aws-language-setting${compact ? ' aws-language-compact' : ''}`} lang={language || 'my'} data-aws-language-fixed="true">
    <label htmlFor={id}>{text.label}<select id={id} data-aws-language-select aria-label={text.label} value={language || 'my'} onChange={event => setLanguage(event.target.value)} aria-busy={loading}>
      <option value="my" lang="my">မြန်မာ</option><option value="en" lang="en">English</option><option value="ja" lang="ja">日本語</option>
    </select></label>
    {loading && <span role="status">{text.loading}</span>}{error && <span role="alert">{text.error}</span>}
    {!compact && <p className="aws-translation-note">{text.note}</p>}
  </div>;
}
