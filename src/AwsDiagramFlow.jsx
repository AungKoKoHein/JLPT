import React, { useId, useState } from 'react';
import { useAwsLanguage } from './AwsLanguage.jsx';

const labels = {
  en: ['Follow the numbered connections', 'Choose a step to highlight its arrow. Each arrow shows the relationship named in that step; it does not always mean a user request.', 'What the destination does'],
  my: ['နံပါတ်အစဉ်လိုက် လိုက်ကြည့်ပါ', 'အဆင့်တစ်ခုကို နှိပ်ရင် အဲဒီမြားကို ထင်ရှားပြပေးမယ်။ မြားတိုင်းက user request မဟုတ်ဘူး။ အဆင့်မှာ ရေးထားတဲ့ ဆက်သွယ်မှုအမျိုးအစားကို ကြည့်ပါ။', 'မြားရောက်တဲ့ဘက်မှာ ဘာလုပ်လဲ'],
  ja: ['番号付きの接続を順に確認', '手順を選ぶと対応する矢印が強調されます。矢印は各手順に記載された関係を表し、必ずしもユーザーのリクエストではありません。', '接続先の役割'],
};

export default function AwsDiagramFlow({ diagram }) {
  const { language, translate: t } = useAwsLanguage();
  const copy = labels[language] || labels.en;
  const id = `diagram-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const [active, setActive] = useState(null);
  const nodes = diagram.nodes.map((node, index) => ({...node, x:300, y:50+index*140}));
  return <section className="aws-diagram-flow" data-aws-language-fixed lang={language}>
    <h4>{copy[0]}</h4><p>{copy[1]}</p>
    <div className="aws-diagram-scroll" role="region" aria-label={t(diagram.title)} tabIndex={0}>
      <svg className="aws-architecture-svg" viewBox={`0 0 900 ${nodes.length*140+50}`} role="img" aria-labelledby={`${id}-title ${id}-desc`}>
        <title id={`${id}-title`}>{t(diagram.title)}</title>
        <desc id={`${id}-desc`}>{diagram.edges.map((edge,index)=>`${index+1}: ${t(nodes[Number(edge.from)].name)} → ${t(nodes[Number(edge.to)].name)}: ${t(edge.label)}`).join('. ')}</desc>
        <defs><marker id={`${id}-arrow`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0L10 5L0 10Z" fill="var(--accent)" /></marker></defs>
        {nodes.map(node=><g key={node.id} transform={`translate(${node.x},${node.y})`}>
          <rect className="diagram-boundary" x="-12" y="-16" width="324" height="126" rx="8" />
          <foreignObject x="0" y="-13" width="300" height="38"><div className="diagram-boundary-label">{t(node.boundary)}</div></foreignObject>
          <rect className="diagram-node" y="28" width="300" height="70" rx="9" />
          <foreignObject x="8" y="32" width="284" height="62"><div className="diagram-node-label">{t(node.name)}</div></foreignObject>
        </g>)}
        {diagram.edges.map((edge,index)=>{
          const a=nodes[Number(edge.from)], b=nodes[Number(edge.to)];
          const right=index%2===0, x=right?600:300;
          const lane=right?800-Math.floor(index/2)*18:100+Math.floor(index/2)*18;
          const offset=(index%5-2)*9, y1=a.y+63+offset, y2=b.y+63+offset;
          return <g key={index} className={active===index?'diagram-step-active':undefined} style={{opacity:active===null||active===index?1:.65}}>
            <path data-edge-index={index} className="diagram-edge" d={`M${x},${y1}H${lane}V${y2}H${x}`} markerEnd={`url(#${id}-arrow)`} />
            <circle cx={lane} cy={y1} r="12" className="diagram-step-number" />
            <text x={lane} y={y1+4} textAnchor="middle" style={{fontSize:12}}>{index+1}</text>
          </g>;
        })}
      </svg>
    </div>
    <ol className="diagram-flow-steps">{diagram.edges.map((edge,index)=>{
      const a=nodes[Number(edge.from)], b=nodes[Number(edge.to)];
      return <li key={index}><button type="button" aria-pressed={active===index} onClick={()=>setActive(active===index?null:index)}>
        <strong>{index+1}. {t(a.name)} → {t(b.name)}</strong><span>{t(edge.label)}</span>
      </button><p><strong>{copy[2]}: </strong>{t(b.explanation)}</p></li>;
    })}</ol>
  </section>;
}
