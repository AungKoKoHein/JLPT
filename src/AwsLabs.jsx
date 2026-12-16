import AwsPlainWalkthrough from './AwsPlainWalkthrough.jsx';
import { AwsLocalized, useAwsLanguage } from './AwsLanguage.jsx';
import React, { useState } from 'react';
import { awsLabs } from './awsLabs.js';
import { awsArchitectures } from './awsArchitectures.js';
import { AwsArchitectureDiagram } from './AwsArchitectures.jsx';
import { useAwsLocalProgress } from './AwsStudyGuide.jsx';
import './awsStudyGuide.css';

export default function AwsLabs() {
  const { translate } = useAwsLanguage();
  const progress = useAwsLocalProgress('labs');
  const [query, setQuery] = useState('');
  const labs = awsLabs.filter(lab => `${lab.title} ${translate(lab.title)} ${lab.objective} ${translate(lab.objective)}`.toLowerCase().includes(query.trim().toLowerCase()));
  return <AwsLocalized><section className="aws-guide" lang="my"><header><p className="aws-kicker">AWS SAA-C03</p><h2>Hands-on Labs</h2><p>ဤစာမျက်နှာသည် AWS resource မဖန်တီးပေးသကဲ့သို့ AWS credentials ကို မတောင်းပါ။ စာရွက်ပေါ်စမ်းသပ်နည်းဖြင့် အရင်စပြီး လက်တွေ့လုပ်မည်ဆိုမှ prerequisites၊ ကုန်ကျစရိတ်နှင့် ရှင်းလင်းဖျက်သိမ်းနည်းကို အရင်ဖတ်ပါ။</p><p>လေ့လာပြီးမှုကို ဤ account အတွက် ဤ browser တွင်သာ သိမ်းသည်။</p></header><label>Lab ရှာရန်<input type="search" value={query} onChange={event => setQuery(event.target.value)} /></label>{progress.error && <p role="status">{progress.error}</p>}<div className="aws-guide-list">{labs.map(lab => <article key={lab.id} className="aws-guide-card"><div className="aws-guide-card-meta"><h3>{lab.title}</h3><label><input type="checkbox" checked={Boolean(progress.saved[lab.id])} onChange={() => progress.toggle(lab.id)} /> လေ့လာပြီး</label></div><p>{lab.objective}</p><AwsPlainWalkthrough diagram={lab.diagram} lab labId={lab.id} /><details><summary>Lab အပြည့်အစုံ ဖတ်ရန်</summary><h4>အရင်လိုအပ်သောအရာ</h4><p>{lab.prerequisites}</p><aside className="aws-lab-warning"><h4>Resource မဖန်တီးမီ — ကုန်ကျစရိတ်</h4><p>{lab.cost}</p><a href="https://calculator.aws/" target="_blank" rel="noreferrer">AWS Pricing Calculator</a> · <a href="https://aws.amazon.com/free/free-tier-faqs/" target="_blank" rel="noreferrer">Current Free Tier conditions</a></aside><h4>ငွေမကုန်သော စာရွက်ပေါ်စမ်းသပ်နည်း</h4><p>{lab.paper}</p><AwsArchitectureDiagram diagram={awsArchitectures.find(diagram => diagram.id === lab.diagram)} /><h4>လုပ်ဆောင်ရန်အဆင့်များ</h4><ol>{lab.steps.map(step => <li key={step}>{step}</li>)}</ol><h4>မျှော်လင့်ရသောရလာဒ်</h4><p>{lab.expected}</p><h4>မအောင်မြင်လျှင် စစ်ရန်</h4><ul>{lab.troubleshooting.map(step => <li key={step}>{step}</li>)}</ul><h4>ပြီးလျှင် မဖြစ်မနေ ရှင်းလင်းဖျက်သိမ်းရန်</h4><ol>{lab.cleanup.map(step => <li key={step}>{step}</li>)}</ol><a href={lab.references[0]} target="_blank" rel="noreferrer">AWS official instructions</a></details></article>)}</div></section></AwsLocalized>;
}
