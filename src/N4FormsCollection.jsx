import React, { useState } from 'react';
import grammar from './n4GrammarPresentation.js';
import GrammarForms from './GrammarForms.jsx';

const entries = grammar.cards.filter(card => card.formTables?.length);

export default function N4FormsCollection() {
  const [query, setQuery] = useState('');
  const [showMyanmar, setShowMyanmar] = useState(true);
  const [showReadings, setShowReadings] = useState(true);
  const matches = entries.filter(card =>
    `${card.term} ${card.meaning} ${JSON.stringify(card.formTables)}`.toLowerCase().includes(query.toLowerCase().trim()));
  return <article className="chapter-content">
    <h2>けいs collections</h2>
    <p>N4 verb forms · {entries.length} reference tables</p>
    <div className="tools">
      <label>Search forms <input type="search" value={query} onChange={event => setQuery(event.target.value)} /></label>
      <button type="button" aria-pressed={showReadings} onClick={() => setShowReadings(value => !value)}>Furigana {showReadings ? 'ON' : 'OFF'}</button>
      <button type="button" aria-pressed={showMyanmar} onClick={() => setShowMyanmar(value => !value)}>Myanmar {showMyanmar ? 'ON' : 'OFF'}</button>
    </div>
    {matches.map(card => <section key={card.id}>
      <h3 lang="ja">{card.term}</h3>
      {showMyanmar && <p lang="my">{card.meaning}</p>}
      <GrammarForms forms={card.formTables} showReadings={showReadings} showKanji showMyanmar={showMyanmar} showJapanese />
    </section>)}
    {!matches.length && <p>No matching forms.</p>}
  </article>;
}
