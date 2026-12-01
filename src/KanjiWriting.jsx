import React, { useEffect, useId, useRef, useState } from 'react';
import './kanjiWriting.css';

let strokeData;
const loadStrokes = () => strokeData ||= import('./kanjiStrokeData.json').then(module => module.default);

function StrokeGuide({ character, entry }) {
  const arrowId = `stroke-arrow-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const [step, setStep] = useState(entry.paths.length);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      if (step >= entry.paths.length) setPlaying(false);
      else setStep(value => value + 1);
    }, 900);
    return () => clearTimeout(timer);
  }, [playing, step, entry.paths.length]);
  return <section className="kanji-stroke-guide" aria-label={`${character} stroke order`}>
    <h4 lang="ja">{character} <small>{entry.paths.length} strokes</small></h4>
    <svg viewBox="0 0 109 109" role="img" aria-label={`${character}, stroke ${step} of ${entry.paths.length}`}>
      <defs><marker id={arrowId} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" markerUnits="userSpaceOnUse" orient="auto"><path d="M1 1L9 5L1 9Z" fill="#b45309" /></marker></defs>
      <path d="M0 54.5H109M54.5 0V109" stroke="#dbe3ed" strokeDasharray="3 3" />
      <g fill="none" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        {entry.paths.map((path, index) => <path key={`ghost-${index}`} d={path} stroke="#e2e8f0" />)}
        {entry.paths.slice(0, step).map((path, index) => <path key={`${step}-${index}`} d={path} pathLength="1" markerEnd={`url(#${arrowId})`} className={playing && index === step - 1 ? 'kanji-stroke-active' : ''} stroke={index === step - 1 ? '#b45309' : '#172033'} />)}
      </g>
      <g fill="#9a3412" fontSize="7" fontFamily="sans-serif">{entry.numbers.slice(0, step).map(([x, y], index) => <text x={x} y={y} key={index}>{index + 1}</text>)}</g>
    </svg>
    <div className="kanji-stroke-controls">
      <button type="button" aria-label={`Previous stroke for ${character}`} disabled={step === 0} onClick={() => { setPlaying(false); setStep(value => value - 1); }}>−</button>
      <output aria-live="polite">{step} / {entry.paths.length}</output>
      <button type="button" aria-label={`Next stroke for ${character}`} disabled={step === entry.paths.length} onClick={() => { setPlaying(false); setStep(value => value + 1); }}>+</button>
      <button type="button" aria-label={`${playing ? 'Pause' : 'Replay'} writing ${character}`} onClick={() => { if (playing) setPlaying(false); else { setStep(0); setPlaying(true); } }}>{playing ? 'Pause' : 'Replay'}</button>
    </div>
  </section>;
}

export default function KanjiWriting({ word }) {
  const characters = [...new Set(String(word || '').match(/\p{Script=Han}/gu) || [])];
  const container = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { setVisible(true); observer.disconnect(); }
    }, { rootMargin: "300px" });
    if (container.current) observer.observe(container.current);
    return () => observer.disconnect();
  }, []);
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    if (data || !visible) return;
    let cancelled = false;
    loadStrokes().then(value => { if (!cancelled) setData(value); }).catch(() => { if (!cancelled) setError(true); });
    return () => { cancelled = true; };
  }, [data, visible]);
  if (!characters.length) return null;
  return <section ref={container} className="kanji-writing" aria-label="Kanji writing guides">
      {!data && <p role="status">{error ? 'Writing guides could not load. Please reopen to retry.' : 'Loading writing guides…'}</p>}
      {data && <div className="kanji-writing-grid">{characters.map(character => data[character]
        ? <StrokeGuide key={character} character={character} entry={data[character]} />
        : <p key={character} lang="ja">{character} — A verified writing guide is not available yet.</p>)}</div>}
  </section>;
}
