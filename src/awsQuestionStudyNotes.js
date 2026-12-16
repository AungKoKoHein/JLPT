// Topic reminders explain concepts; they never infer or replace a question's key.
import { awsPlainEnglishQuestionNotes } from './awsPlainEnglishQuestionNotes.js';
export const awsQuestionStudyNotes = [
  { pattern: /\b(?:SQS|idempoten\w*|visibility timeout)\b/i, title: 'Queue နဲ့ ထပ်ရောက်တဲ့အလုပ်',
    text: 'ဆိုင်မှာ အော်ဒါစာရွက်တစ်ရွက်ကို နှစ်ခါရသွားလို့ ပစ္စည်းနှစ်ခါပို့မိတာ မဖြစ်စေချင်ဘူး။ Queue message လည်း ထပ်ရောက်နိုင်တယ်။ အော်ဒါနံပါတ်နဲ့ ပြီးသားအလုပ်ကို စစ်ပြီး ထပ်မလုပ်အောင် ထိန်းတာကို idempotency လို့ ခေါ်တယ်။' },
  { pattern: /multi[- ]az|read replica|replication lag/i, title: 'မပိတ်သွားဖို့နဲ့ ဖတ်တဲ့အလုပ်ခွဲဖို့',
    text: 'Primary ပျက်ရင် အစားထိုးဖို့ standby ထားတာနဲ့ report ဖတ်တဲ့အလုပ်ခွဲဖို့ replica ထားတာကို ခွဲမှတ်ပါ။ Replica မှာ အခုမှရေးတဲ့ data ခဏနောက်ကျနိုင်တယ်။ မိတ္တူရှိတာနဲ့ မှားဖျက်တဲ့ data ပြန်ရမယ်လို့လည်း မယူဆပါနဲ့။' },
  { pattern: /\b(?:RTO|RPO|disaster recovery)\b/i, title: 'ဘယ်လောက်စောင့်နိုင်လဲ / ဘယ်လောက်ပျောက်ခံနိုင်လဲ',
    text: 'ဆိုင်ပိတ်ချိန် တစ်နာရီအထိ ခံနိုင်တယ်ဆိုတာ RTO ကို ပြောတာ။ အော်ဒါ ၅ မိနစ်စာအထိ ပျောက်ခံနိုင်တယ်ဆိုတာ RPO ကို ပြောတာ။ App မြန်မြန်ပြန်ဖွင့်နိုင်ပေမယ့် backup ဟောင်းကနေ ယူရရင် data အများကြီး ပျောက်နိုင်လို့ နှစ်ခုခွဲကြည့်ရမယ်။' },
  { pattern: /\b(?:IAM|SCP|AssumeRole|trust policy|permission)\b/i, title: 'ဘယ်သူဝင်လို့ရလဲ / ဝင်ပြီး ဘာလုပ်လို့ရလဲ',
    text: 'ဝန်ထမ်းကို အခန်းထဲဝင်ခွင့်ပေးတာနဲ့ စာရင်းပြင်ခွင့်ပေးတာ မတူသလိုပဲ။ Role ယူခွင့်ရှိတာနဲ့ အဲဒီ role က data ပြင်ခွင့်ရှိတာကို ခွဲကြည့်ပါ။ သက်ဆိုင်တဲ့ policy မှာ explicit Deny ရှိရင် Allow တစ်ခုရှိရုံနဲ့ မရနိုင်ဘူး။' },
  { pattern: /\b(?:NAT|subnet|security group|NACL|route table)\b/i, title: 'လမ်းရှိတာနဲ့ ဝင်ခွင့်ရှိတာ မတူဘူး',
    text: 'အိမ်ဆီလမ်းရောက်ပေမယ့် တံခါးပိတ်ထားရင် ဝင်လို့မရဘူး။ Network မှာလည်း route က လမ်းပြပေးပြီး Security Group နဲ့ NACL က ဝင်ထွက်ခွင့်ကို စစ်တယ်။ ပြန်လာမယ့် traffic လမ်းကိုပါ စစ်ဖို့လိုတယ်။' },
  { pattern: /\b(?:CloudFront|cache|TTL|ElastiCache)\b/i, title: 'အဖြေကို အနီးမှာ ခဏသိမ်းထားတာ',
    text: 'ပစ္စည်းဈေးကို အကြိမ်တိုင်း database ဆီ မေးမယ့်အစား အဖြေကို cache ထဲ ခဏသိမ်းထားနိုင်တယ်။ ပိုမြန်နိုင်ပေမယ့် ဈေးပြောင်းသွားရင် အဟောင်းကျန်နိုင်တယ်။ မြန်ဖို့အပြင် data ဘယ်လောက်ဟောင်းလို့ရလဲဆိုတာပါ ကြည့်ပါ။' },
  { pattern: /\b(?:KMS|encrypt\w*|TLS|HTTPS)\b/i, title: 'သော့ခတ်တာနဲ့ ဖတ်ခွင့်ပေးတာ',
    text: 'စာရွက်ကို သော့ခတ်သိမ်းထားတာနဲ့ ဘယ်သူ့ကို ဖတ်ခွင့်ပေးလဲဆိုတာ နှစ်ခုခွဲစဉ်းစားပါ။ Encryption ရှိလည်း permission မှားပေးမိရင် အချက်အလက်ပေါက်နိုင်တယ်။ KMS နဲ့ကာကွယ်ထားတဲ့ data ဆို data ဖတ်ခွင့်အပြင် သင့်တော်တဲ့ key permission ပါ လိုနိုင်တယ်။' },
  { pattern: /\b(?:IOPS|throughput|latency|bottleneck)\b/i, title: 'မြန်တာကို ဘာနဲ့တိုင်းမလဲ',
    text: 'IOPS က တစ်စက္ကန့်မှာ ဖတ်ရေးအကြိမ် ဘယ်လောက်လုပ်နိုင်လဲ။ Throughput က တစ်စက္ကန့်မှာ data ဘယ်လောက်ပို့နိုင်လဲ။ Latency က တစ်ခါလုပ်ဖို့ ဘယ်လောက်စောင့်ရလဲ။ ဖိုင်သေးသေးအများကြီးဖတ်တာနဲ့ video ကြီးတစ်ဖိုင်ကူးတာမှာ လိုအပ်ချက်မတူဘူး။' },
  { pattern: /\b(?:Spot|Savings Plans|Reserved Instances|commitment)\b/i, title: 'ဈေးသက်သာတာနဲ့ အလုပ်ကိုက်တာကို တွဲကြည့်ပါ',
    text: 'ညတိုင်း report ထုတ်တဲ့အလုပ်က ပြတ်သွားလည်း ပြန်စလို့ရရင် Spot ကို စဉ်းစားနိုင်တယ်။ မရပ်နိုင်တဲ့အလုပ်မှာတော့ အစားထိုးနည်းကို ကြိုပြင်ရမယ်။ Commitment ရွေးရင် တကယ်ကြာကြာသုံးမယ့်ပမာဏကို အရင်တိုင်းပါ။' },
  { pattern: /\b(?:S3|Glacier|lifecycle|storage class)\b/i, title: 'သိမ်းခပဲ မကြည့်ဘဲ ပြန်ဖတ်မယ့်ပုံကိုပါ ကြည့်ပါ',
    text: 'မကြာခဏကြည့်တဲ့ ပစ္စည်းပုံနဲ့ နှစ်ဟောင်း invoice ကို သိမ်းပုံတူဖို့ မလိုဘူး။ သိမ်းစရိတ်နည်းတဲ့ class က ပြန်ယူဖို့ စောင့်ရနိုင်သလို retrieval စရိတ်လည်း ရှိနိုင်တယ်။ ဖတ်တဲ့အကြိမ်နဲ့ လိုချင်တဲ့အချိန်ကို တွဲကြည့်ပါ။' },
];

export function studyNotesForQuestion(question, language = 'my') {
  const text = [...(Array.isArray(question.prompt) ? question.prompt : [question.prompt]), question.explanation || ''].join(' ');
  return awsQuestionStudyNotes.map((note, index) => language === 'en' ? {
    ...note, title: awsPlainEnglishQuestionNotes[index][0], text: awsPlainEnglishQuestionNotes[index][1],
  } : note).filter(note => note.pattern.test(text)).slice(0, 2);
}
