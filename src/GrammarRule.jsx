import React from 'react';

export function grammarRuleParts(text = '') {
  return text.split(/\s+(?=အုပ်စု (?:III|II|I)(?:\s|က)|する(?: က|→))/u).filter(Boolean);
}

export default function GrammarRule({ text, className = '' }) {
  const parts = grammarRuleParts(text);
  const highlight = value => value.split(/([うえおあい] တန်း[^။]*?(?:ထည့်မယ်|ပြောင်းမယ်|ထည့်ပါ|ပြောင်းပါ)|[\u3040-\u30ff\u3400-\u9fff]+(?:[＋→／・][\u3040-\u30ff\u3400-\u9fff]+)*)/gu)
    .map((part, index) => /[\u3040-\u30ff\u3400-\u9fff]/u.test(part) ? <mark key={index}>{part}</mark> : part);
  return <div className={`grammar-rule-notes ${className}`} lang="my">
    {parts.map((part, index) => <p key={index} className={/^(အုပ်စု|する)/u.test(part) ? 'grammar-rule-group' : undefined}>
      {part.startsWith('する') ? <><strong>အုပ်စု III · </strong>{highlight(part)}</> : /^အုပ်စု (III|II|I)/u.test(part)
        ? <><strong>{part.match(/^အုပ်စု (III|II|I)/u)[0]}</strong>{highlight(part.replace(/^အုပ်စု (III|II|I)/u, ''))}</> : highlight(part)}
    </p>)}
  </div>;
}
