import React from 'react';
import ThemeToggle from './ThemeToggle.jsx';
import './studyAccessRecovery.css';

export default function StudyAccessRecovery({ message, onRetry, onCompatibility, onSignOut }) {
  const network = /connection|network|reached|timed out|taking too long|temporarily unavailable/i.test(message);
  return <main className="access-recovery" lang="my">
    <header className="access-recovery-header"><a href="/" aria-label="JLPT Study"><span lang="ja">学</span> AKKH STUDY</a><ThemeToggle /></header>
    <section className="access-recovery-card" aria-labelledby="recovery-title">
      <div className="access-recovery-art" aria-hidden="true">
        <svg viewBox="0 0 360 230" fill="none">
          <ellipse cx="180" cy="211" rx="105" ry="10" fill="currentColor" opacity=".06" />
          <circle cx="180" cy="111" r="91" stroke="currentColor" opacity=".1" strokeDasharray="3 9" />
          <path className="recovery-route" d="M92 156Q180 205 272 117" stroke="currentColor" strokeWidth="2" strokeDasharray="5 7" opacity=".4" />
          <g className="recovery-cloud"><path d="M193 58a34 34 0 0 1 64-5 27 27 0 0 1 8 53h-69a24 24 0 0 1-3-48Z" fill="var(--recovery-paper)" stroke="currentColor" strokeWidth="2" /><path d="m223 79 9 9 17-20" stroke="var(--recovery-accent)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></g>
          <g className="recovery-phone"><rect x="89" y="66" width="80" height="132" rx="17" fill="var(--recovery-paper)" stroke="currentColor" strokeWidth="2" /><rect x="97" y="84" width="64" height="93" rx="8" fill="var(--recovery-tint)" /><path d="M119 75h20M122 187h14" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /><path d="M110 119q19-19 38 0m-30 10q11-11 22 0" stroke="var(--recovery-accent)" strokeWidth="3" strokeLinecap="round" /><circle cx="129" cy="139" r="3" fill="var(--recovery-accent)" /></g>
          <circle className="recovery-spark" cx="70" cy="51" r="4" fill="var(--recovery-accent)" /><path d="M286 164v14m-7-7h14M164 34v10m-5-5h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity=".4" />
        </svg>
      </div>
      <p className="access-recovery-eyebrow">သင်ယူမှုခရီးကို ဆက်လိုက်ရအောင်</p>
      <h1 id="recovery-title">{network ? 'ချိတ်ဆက်ဖို့ ခဏလောက် အကူအညီလိုနေပါတယ်' : 'အကောင့်ဝင်ရောက်ခွင့်ကို ပြန်စစ်ပေးပါ'}</h1>
      <p className="access-recovery-copy" role="status">{network
        ? 'သင့်အင်တာနက်မှ လေ့လာရေးဒေတာထံ ချိတ်ဆက်မရသေးပါ။ အောက်ပါခလုတ်ကို နှိပ်ပြီး ပြန်စမ်းပါ။ မရသေးလျှင် VPN ချိတ်၍ ထပ်စမ်းနိုင်ပါတယ်။'
        : 'အကောင့်မှ ထွက်ပြီး ပြန်ဝင်ပေးပါ။ မရသေးလျှင် သင့်အကောင့်ကို စီမံပေးသူထံ ဆက်သွယ်ပေးပါ။'}</p>
      <div className="access-recovery-actions">
        <button type="button" className="primary-button" onClick={network ? onCompatibility : onSignOut}>{network ? 'ပြန်လည်ချိတ်ဆက်မည်' : 'အကောင့်ပြန်ဝင်မည်'} <span aria-hidden="true">↻</span></button>
        {network && <button type="button" className="secondary-button" onClick={onRetry}>VPN ချိတ်ပြီးပါပြီ — ပြန်စမ်းမည်</button>}
      </div>
      {network && <p className="access-recovery-note">ဝင်ရောက်ပြီးနောက် VPN ပိတ်၍ စမ်းနိုင်ပါတယ်။ ချိတ်ဆက်မှု ထပ်ပြတ်လျှင် VPN ပြန်ဖွင့်ပေးပါ။</p>}
      {network && <button type="button" className="access-recovery-signout" onClick={onSignOut}>အခြားအကောင့်ဖြင့် ဝင်မည်</button>}
    </section>
    <footer>တစ်လှမ်းချင်း၊ ကိုယ့်အရှိန်နဲ့ကိုယ်။</footer>
  </main>;
}
