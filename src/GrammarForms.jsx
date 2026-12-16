import React, { useId, useState } from 'react';
import { vocabularyText } from './vocabularyText.js';
import './grammarForms.css';
import GrammarRule from './GrammarRule.jsx';

function FormTable({ form, showReadings, showKanji, showMyanmar, showJapanese }) {
  const [expanded, setExpanded] = useState(false);
  const tableId = useId();
  const rows = expanded ? form.rows : form.rows.slice(0, 4);
  const display = text => vocabularyText(text, showReadings, showKanji);
  return <section className="grammar-form-panel" aria-label={form.title}>
    <div className="grammar-form-header">
      {showJapanese && <h4 lang="ja">{display(form.title)}</h4>}
      <span className="grammar-form-count">{form.rows.length} {showMyanmar ? 'ပုံစံ' : 'forms'}</span>
    </div>
    {showMyanmar && <GrammarRule className="grammar-form-rule" text={form.ruleMyanmar} />}
    {showJapanese && <>
      <div className="grammar-form-scroll" tabIndex={0} role="region" aria-label={`${form.title} table`}>
        <table id={tableId} className="grammar-form-table" lang="ja">
          <caption className="sr-only">{form.title}</caption>
          <thead><tr>{form.columns.map((column, index) => <th key={index} scope="col">{display(column)}</th>)}</tr></thead>
          <tbody>{rows.map((row, index) => <tr key={index}>{row.map((cell, col) => col === 0
            ? <th key={col} scope="row">{display(cell)}</th>
            : <td key={col}>{display(cell)}</td>)}</tr>)}</tbody>
        </table>
      </div>
      {form.rows.length > 4 && <button type="button" className="grammar-form-expand"
        aria-expanded={expanded} aria-controls={tableId} onClick={() => setExpanded(value => !value)}>
        {showMyanmar ? expanded ? 'အကျဉ်းပြမည်' : `ပုံစံ ${form.rows.length} ခုလုံး ကြည့်မည်` : expanded ? 'Show fewer forms' : `Show all ${form.rows.length} forms`}
      </button>}
    </>}
  </section>;
}

export default function GrammarForms({ forms, ...props }) {
  return <div className="grammar-form-list">{forms.map((form, index) => <FormTable key={index} form={form} {...props} />)}</div>;
}
