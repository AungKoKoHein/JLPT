import React from 'react';
import './studyLoading.css';

export default function StudyLoading({ phase = 'session' }) {
  const aws = typeof window !== 'undefined' && window.location.pathname.startsWith('/aws');
  const level = typeof window !== 'undefined' ? (window.location.pathname.match(/^\/(n[1-4])(?:\/|$)/)?.[1].toUpperCase() || 'N3') : 'N3';
  return <main className="study-loading-screen" lang="my">
    <div className="study-loading-brand"><span className="study-loading-brand-icon" aria-hidden="true">学</span><span>AKKH <span>လေ့လာရေး</span></span></div>
    <section className="study-loading-content" role="status" aria-live="polite" aria-atomic="true">
      <div className="study-loading-art" aria-hidden="true">
        <div className="study-loading-orbit" />
        <div className="study-loading-sheet study-loading-sheet-back" />
        <div className="study-loading-sheet study-loading-sheet-middle" />
        <div className="study-loading-sheet study-loading-sheet-front"><span className="study-loading-sheet-label">{aws ? 'နည်းပညာမှတ်စု' : '日本語ノート'}</span><strong>{aws ? '雲' : '学'}</strong><span className="study-loading-sheet-lines"><i /><i /><i /></span><span className="study-loading-seal">{aws ? 'AWS' : level}</span></div>
        <span className="study-loading-spark study-loading-spark-one">✦</span><span className="study-loading-spark study-loading-spark-two">✧</span>
      </div>
      <p className="study-loading-eyebrow">{aws ? 'နည်းပညာလေ့လာရေး ခရီးစဉ်' : 'ဂျပန်စာလေ့လာရေး ခရီးစဉ်'}</p>
      <h1>ဒီနေ့လည်း<br /><em>အတူ လေ့လာကြမယ်။</em></h1>
      <p className="study-loading-caption" lang="ja">{aws ? '学びを、ひとつずつ。' : '一歩ずつ、自分のペースで。'}</p>
      <div className="study-loading-progress" aria-hidden="true"><span /></div>
      <p className="study-loading-status"><span aria-hidden="true" />{phase === 'session' ? 'သင့်အကောင့်ကို စစ်ဆေးနေပါတယ်' : 'သင်ခန်းစာတွေ ပြင်ဆင်ပေးနေပါတယ်'}<span className="study-loading-dots" aria-hidden="true">…</span></p>
    </section>
    <p className="study-loading-footer">နေ့စဉ် နည်းနည်းစီ လေ့လာရင်း ပိုတတ်မြောက်လာမယ်။</p>
  </main>;
}
