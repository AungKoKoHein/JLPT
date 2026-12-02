import { hideReadings } from './studyText.js';
import sourceTitles from './chapterMyanmarTitles.json' with { type: 'json' };

const titles = {
  '生活':'နေ့စဉ်ဘဝ','家':'အိမ်','料理':'ချက်ပြုတ်ခြင်း','病院':'ဆေးရုံ','スポーツ':'အားကစား',
  '感情':'စိတ်ခံစားမှု','結婚':'လက်ထပ်ခြင်း','カレンダー':'ပြက္ခဒိန်','復習':'ပြန်လည်လေ့လာခြင်း',
  '室内':'အခန်းအတွင်း','植物':'အပင်များ','建築':'အဆောက်အအုံနှင့် ဆောက်လုပ်ရေး','作る':'ပြုလုပ်ခြင်း',
  '食材':'ချက်ပြုတ်ရန် ပါဝင်ပစ္စည်းများ','単位':'ယူနစ်နှင့် အတိုင်းအတာ','体':'ခန္ဓာကိုယ်','呼吸':'အသက်ရှူခြင်း',
  '検査':'စစ်ဆေးခြင်း','けが':'ဒဏ်ရာ','救急':'အရေးပေါ်ကုသရေး','勝負':'အနိုင်အရှုံး','大会':'ပြိုင်ပွဲကြီး',
  '記録':'မှတ်တမ်း','野球':'ဘေ့စ်ဘော','恋愛':'ချစ်ခြင်းမေတ္တာ','悩み':'စိုးရိမ်ပူပန်မှု','気持ちの表れ':'စိတ်ခံစားချက် ဖော်ပြခြင်း',
  '独身':'အိမ်ထောင်မရှိသူ','婚約':'စေ့စပ်ခြင်း','結婚式':'မင်္ဂလာဆောင်','幸せ':'ပျော်ရွှင်ချမ်းသာမှု',
  '関係':'လူမှုဆက်ဆံရေး','学校':'ကျောင်း','受験':'ဝင်ခွင့်စာမေးပွဲ','授業':'သင်ခန်းစာ','地球':'ကမ္ဘာ',
  '旅行':'ခရီးသွားခြင်း','交通':'ယာဉ်အသွားအလာ','仕事':'အလုပ်','会議':'အစည်းအဝေး','会社':'ကုမ္ပဏီ',
  '産業':'စက်မှုလုပ်ငန်း','法律':'ဥပဒေ','コラム':'ဖြည့်စွက်မှတ်စု','文法':'သဒ္ဒါ',
};

export function chapterMyanmar(chapter) {
  if (chapter.titleMyanmar) return chapter.titleMyanmar;
  const title=hideReadings(String(chapter.title||'')).split(' / ')[0].trim();
  if(sourceTitles[title])return sourceTitles[title];
  if (/\p{Script=Myanmar}/u.test(title)) return '';
  const lesson=title.match(/^第\s*([\d.]+)\s*課$/u);
  if (lesson) return `သင်ခန်းစာ ${lesson[1]}`;
  if (/^\d+(?:[.l]\d+)*$/u.test(title)) return `သင်ခန်းစာ ${title}`;
  const parts=title.match(/^(.*?)(\d+)?$/u);
  const translated=titles[parts?.[1]?.trim()];
  return translated ? `${translated}${parts?.[2] ? ` ${parts[2]}` : ''}` : '';
}

export const withChapterMyanmar = chapter => ({...chapter,titleMyanmar:chapterMyanmar(chapter)});
export function kanjiChapterTitle(chapter, showMyanmar=true) {
  const title=String(chapter.title||'').split(' / ').filter(part=>showMyanmar||!/\p{Script=Myanmar}/u.test(part)).join(' / ');
  const translated=showMyanmar ? chapterMyanmar(chapter) : '';
  return [title,translated&&!title.includes(translated)?translated:''].filter(Boolean).join(' / ');
}
