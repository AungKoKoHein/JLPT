import registry from './awsTechnicalTerms.json' with { type: 'json' };

const terms = new Map(registry.flatMap(([english, aliases]) => aliases
  .filter(alias => /[\u1000-\u109f]/.test(alias)).map(alias => [alias, english])));
for (const pair of [
  ['အလုပ်ဝန်', 'Workload'], ['ဗိသုကာဆိုင်ရာ ကန့်သတ်ချက်များ', 'Architectural Constraints'],
  ['ဗိသုကာဆိုင်ရာ ကန့်သတ်ချက်', 'Architectural Constraint'], ['ဗိသုကာ', 'Architecture'],
  ['လိုအပ်ချက်များ', 'Requirements'], ['ချို့ယွင်းမှုနယ်နိမိတ်', 'Failure Boundary'],
  ['ချို့ယွင်းမှု', 'Failure'], ['ခွင့်ပြုချက်', 'Permission'], ['အတည်ပြုခြင်း', 'Verification'],
  ['လုပ်ဆောင်နိုင်စွမ်း', 'Capability'], ['တစ်ပြိုင်နက်လုပ်ဆောင်မှု', 'Concurrency'],
  ['နှောင့်နှေးချိန်', 'Latency'], ['ကူးယူပွားခြင်း', 'Replication'],
  ['ပြန်လည်ရယူခြင်း', 'Recovery'], ['ပြန်လည်ထူထောင်ခြင်း', 'Recovery'],
  ['ရရှိနိုင်မှု', 'Availability'], ['ခံနိုင်ရည်', 'Resilience'],
  ['လမ်းကြောင်းသတ်မှတ်ခြင်း', 'Routing'], ['ကုန်ကျစရိတ်', 'Cost'],
  ['စွမ်းဆောင်ရည်', 'Performance'], ['မှီခိုမှု', 'Dependency'],
]) terms.set(...pair);
const escape = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const pattern = new RegExp([...terms.keys()].sort((a,b)=>b.length-a.length).map(escape).join('|'), 'g');

export function bilingualAwsMyanmar(text) {
  if (typeof text !== 'string') return text;
  return text.split(/(`[^`]*`|https?:\/\/\S+|\{\d+\})/g).map((part,index)=>index%2?part:part.replace(pattern,(value,offset)=>{
    const english=terms.get(value);
    return part.slice(offset+value.length).startsWith(` (${english})`) || part.slice(offset+value.length).startsWith(`(${english})`)
      ? value : `${value} (${english})`;
  })).join('');
}
