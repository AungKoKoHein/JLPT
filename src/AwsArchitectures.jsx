import AwsDiagramFlow from './AwsDiagramFlow.jsx';
import AwsPlainWalkthrough from './AwsPlainWalkthrough.jsx';
import { AwsLocalized, useAwsLanguage } from './AwsLanguage.jsx';
import React, { useId, useRef, useState } from 'react';
import { awsArchitectures } from './awsArchitectures.js';
import './awsStudyGuide.css';

export function AwsArchitectureDiagram({ diagram }) {
  return <AwsDiagramFlow diagram={diagram} />;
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
