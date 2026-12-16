import AwsPlainWalkthrough from './AwsPlainWalkthrough.jsx';
import { AwsLocalized, useAwsLanguage } from './AwsLanguage.jsx';
import React, { useId, useRef, useState } from 'react';
import { awsArchitectures } from './awsArchitectures.js';
import './awsStudyGuide.css';

export function AwsArchitectureDiagram({ diagram }) {
  const unique = useId().replaceAll(':', '');
  const height = Math.max(...diagram.nodes.map(node => node.y + 140));
  return <AwsLocalized><div className="aws-diagram-scroll" role="region" aria-label={`${diagram.title} diagram; scroll horizontally`} tabIndex={0}>
    <svg className="aws-architecture-svg" viewBox={`0 0 940 ${height}`} role="img" aria-labelledby={`${unique}-title ${unique}-desc`}>
      <title id={`${unique}-title`}>{diagram.title}</title><desc id={`${unique}-desc`}>{diagram.nodes.map(node => <React.Fragment key={node.id}>{node.name}{': '}{node.boundary}{'. '}</React.Fragment>)}{diagram.edges.map((edge,index) => <React.Fragment key={index}>{diagram.nodes[Number(edge.from)].name}{' → '}{diagram.nodes[Number(edge.to)].name}{': '}{edge.label}{'. '}</React.Fragment>)}</desc>
      <defs><marker id={`${unique}-arrow`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 10 5 0 10Z" fill="currentColor" /></marker></defs>
      <text x="20" y="28">{diagram.title}</text>
      {diagram.edges.map((edge, index) => {
        const a = diagram.nodes[Number(edge.from)], b = diagram.nodes[Number(edge.to)];
        const horizontal = a.x !== b.x;
        const forward = b.x > a.x;
        const x1 = a.x + (horizontal ? forward ? 250 : 0 : 125), x2 = b.x + (horizontal ? forward ? 0 : 250 : 125);
        const y1 = a.y + (horizontal ? 66 : b.y > a.y ? 102 : 32), y2 = b.y + (horizontal ? 66 : b.y > a.y ? 32 : 102);
        return <g key={index}><path className="diagram-edge" d={`M${x1},${y1} C${(x1+x2)/2},${y1} ${(x1+x2)/2},${y2} ${x2},${y2}`} markerEnd={`url(#${unique}-arrow)`} /><text className="diagram-context" x={(x1+x2)/2} y={(y1+y2)/2-7} textAnchor="middle">{edge.label}</text></g>;
      })}
      {diagram.nodes.map(node => <g key={node.id} transform={`translate(${node.x},${node.y})`}><rect className="diagram-boundary" width="270" height="120" x="-10" y="0" rx="8" /><text className="diagram-context" x="5" y="20">{node.boundary}</text><rect className="diagram-node" y="32" width="250" height="70" rx="9" /><text x="125" y="62" textAnchor="middle">{node.name.length > 33 ? <><tspan x="125" dy="-5">{node.name.split(' ').slice(0,3).join(' ')}</tspan><tspan x="125" dy="20">{node.name.split(' ').slice(3).join(' ')}</tspan></> : node.name}</text></g>)}
    </svg>
  </div></AwsLocalized>;
}

function ArchitectureCard({ diagram }) {
  const dialog = useRef(null);
  return <AwsLocalized><article className="aws-guide-card"><h3>{diagram.title}</h3><AwsPlainWalkthrough diagram={diagram.id} /><AwsArchitectureDiagram diagram={diagram} /><button type="button" className="secondary-button" onClick={() => dialog.current.showModal()}>ပုံချဲ့ကြည့်ရန်</button>
    <dialog ref={dialog} className="aws-diagram-modal" aria-label={diagram.title}><button type="button" onClick={() => dialog.current.close()}>ပိတ်ရန်</button><AwsArchitectureDiagram diagram={diagram} /></dialog>
    <details><summary>အစိတ်အပိုင်းများ၊ ပျက်ကွက်မှုနှင့် ဒီဇိုင်းရွေးချယ်မှု</summary><p>{diagram.why}</p><ol>{diagram.nodes.map(node => <li key={node.id}><strong>{node.name}</strong> — {node.explanation}</li>)}</ol>{Object.entries({ failure:'ပျက်ကွက်ချိန်', security:'လုံခြုံရေး', performance:'စွမ်းဆောင်ရည်', cost:'ကုန်ကျစရိတ်' }).map(([key,label]) => <section key={key}><h4>{label}</h4><p>{diagram[key]}</p></section>)}<a href={diagram.references[0]} target="_blank" rel="noreferrer">AWS documentation</a></details>
  </article></AwsLocalized>;
}
export default function AwsArchitectures() {
  const { translate } = useAwsLanguage();
  const [query, setQuery] = useState('');
  const diagrams = awsArchitectures.filter(item => `${item.title} ${translate(item.title)} ${item.why} ${translate(item.why)} ${item.nodes.map(node => node.name).join(' ')}`.toLowerCase().includes(query.trim().toLowerCase()));
  return <AwsLocalized><section className="aws-guide" lang="my"><header><p className="aws-kicker">AWS SAA-C03</p><h2>Architecture Diagrams</h2><p>မြားသည် တောင်းဆိုမှု၊ ဒေတာ သို့မဟုတ် ထိန်းချုပ်မှု၏ ဦးတည်ချက်ကို စာတန်းနှင့်တွဲပြထားသည်။ Dash ဘောင်သည် ထို resource ၏ နေရာ သို့မဟုတ် trust boundary ကို ဖော်ပြသည်။ Shared service များကို subnet အတွင်းရှိစက်ဟု မယူဆပါနှင့်။ ဤပုံများသည် logical architecture ဖြစ်ပြီး တိုက်ရိုက်တင်နိုင်သော template မဟုတ်ပါ။</p></header><label>ပုံရှာရန်<input type="search" value={query} onChange={event => setQuery(event.target.value)} /></label><p role="status">{diagrams.length} / {awsArchitectures.length}</p><div className="aws-guide-list">{diagrams.map(diagram => <ArchitectureCard key={diagram.id} diagram={diagram} />)}</div></section></AwsLocalized>;
}
