"""Build the bundled N4 grammar catalog from visually reviewed 練習A pages.

Offline build: the source PDF is hashed, never uploaded. Japanese example
sentences follow reviewed paths through the printed substitution tables.
Myanmar meanings, explanations and form notes are authored study additions.
"""
from pathlib import Path
import hashlib
import json
import re

ROOT = Path(__file__).resolve().parents[1]
STARTS = [2,10,18,26,34,44,52,60,68,76,88,96,104,112,120,130,138,146,154,162,172,180,188,196,204]
TOPICS = [
    ('説明・依頼','ရှင်းပြခြင်းနှင့် အကူအညီတောင်းခြင်း'),
    ('可能・対比','လုပ်နိုင်စွမ်းနှင့် နှိုင်းယှဉ်ခြင်း'),
    ('習慣・理由','အလေ့အထနှင့် အကြောင်းရင်းများ'),
    ('状態・完了','အခြေအနေနှင့် ပြီးစီးမှု'),
    ('準備・結果','ကြိုတင်ပြင်ဆင်မှုနှင့် ရလဒ်'),
    ('意向・予定','ရည်ရွယ်ချက်နှင့် အစီအစဉ်'),
    ('助言・推量','အကြံပေးခြင်းနှင့် ခန့်မှန်းခြင်း'),
    ('命令・伝言','အမိန့်နှင့် စကားပါးခြင်း'),
    ('順序・方法','လုပ်ဆောင်မှုအစီအစဉ်နှင့် နည်းလမ်း'),
    ('条件・助言','အခြေအနေနှင့် အကြံဉာဏ်'),
    ('目的・変化','ရည်ရွယ်ချက်နှင့် ပြောင်းလဲမှု'),
    ('受身','ခံရပုံစံ'),
    ('動詞の名詞化','ကြိယာကို နာမ်သဘောပြောင်းခြင်း'),
    ('原因・理由','အကြောင်းရင်း ရှင်းပြခြင်း'),
    ('疑問・試行','ဝါကျတွင်းမေးခွန်းနှင့် စမ်းလုပ်ခြင်း'),
    ('授受・敬語','ပေးကမ်းမှုနှင့် လေးစားစကား'),
    ('目的・用途','ရည်ရွယ်ချက်နှင့် အသုံးဝင်မှု'),
    ('様子・移動','ပုံသဏ္ဌာန်နှင့် သွားလာမှု'),
    ('程度・変化','အတိုင်းအတာနှင့် ပြောင်းလဲစေခြင်း'),
    ('場合・逆接','အခြေအနေနှင့် မျှော်လင့်ချက်ဆန့်ကျင်မှု'),
    ('段階・確信','လုပ်ဆောင်မှုအဆင့်နှင့် ယုံကြည်ချက်'),
    ('伝聞・判断','ကြားသိသတင်းနှင့် သုံးသပ်ချက်'),
    ('使役・許可','ခိုင်းစေခြင်းနှင့် ခွင့်ပြုခြင်း'),
    ('尊敬語','လေးစားသုံးစကား'),
    ('謙譲語','နှိမ့်ချသုံးစကား'),
]
BOOK = next((ROOT/'source').glob('N4 Minna No Nihongo*.pdf'))
out = {'chapters': [], 'cards': []}
for lesson, (start, (ja, my)) in enumerate(zip(STARTS, TOPICS), 26):
    out['chapters'].append({
        'id': f'n4-minna-grammar-{lesson}', 'number': lesson,
        'title': f'第{lesson}課 · {ja}', 'titleJapanese': f'第{lesson}課 · {ja}',
        'titleMyanmar': f'သင်ခန်းစာ {lesson} · {my}',
        'studyTab': 'Grammar', 'groupTitle': 'みんなの日本語 II · 練習A',
    })

seen = set()
for line in (ROOT/'source/n4-grammar.tsv').read_text(encoding='utf8').splitlines():
    if not line or line.startswith('#'):
        continue
    fields = line.split('|')
    assert len(fields) == 7, line
    lesson, number, term, meaning, explanation, japanese, myanmar = fields
    lesson, number = int(lesson), int(number)
    assert 26 <= lesson <= 50 and number > 0
    assert (lesson, number) not in seen
    seen.add((lesson, number))
    assert all(re.search(r'[\u1000-\u109f]', text) for text in [meaning, explanation, myanmar])
    page = STARTS[lesson-26]+2
    japanese_parts = re.findall(r'[^。]+。?', japanese)
    myanmar_parts = re.findall(r'[^။]+။?', myanmar)
    examples = [{'japanese':japanese,'myanmar':myanmar}]
    if len(japanese_parts) == len(myanmar_parts) and len(japanese_parts) > 1:
        examples = [{'japanese':ja.strip(),'myanmar':my.strip()} for ja,my in zip(japanese_parts,myanmar_parts)]
    ident = f'n4-minna-grammar-{lesson}-a-{number}'
    out['cards'].append({
        'id': ident, '_id': ident, 'chapterId': f'n4-minna-grammar-{lesson}',
        'studyTab': 'Grammar', 'sourceLevel': 'n4', 'layout': 'wide', 'generated': True,
        'term': term, 'meaning': meaning, 'grammarExplanation': explanation,
        'examples': examples,
        'sourceReferences': [{'book': BOOK.name, 'lesson': lesson, 'section': '練習A',
                              'number': number, 'page': page, 'pdfPage': page+23}],
    })

# Each sequence follows the source tables; no conjugator guesses irregular verbs.
def table(title, rule, rows, columns=None):
    parsed = [row.split('/') for row in rows.split(';')]
    columns = columns or ['グループ', 'ます形', title]
    assert all(len(row) == len(columns) for row in parsed), title
    return {'title': title, 'ruleMyanmar': rule, 'columns': columns, 'rows': parsed}

FORMS = {
    (27,1): table('可能形', 'I: う တန်း→え တန်း＋る။ II: る→られる။ III: 来る→来られる၊ する→できる။',
        'I/うたいます/うたえます;I/ひきます/ひけます;I/およぎます/およげます;I/なおします/なおせます;I/もちます/もてます;I/あそびます/あそべます;I/よみます/よめます;I/はしります/はしれます;II/しらべます/しらべられます;II/おぼえます/おぼえられます;II/おります/おりられます;III/きます/こられます;III/します/できます'),
    (31,1): table('意向形', 'I: う တန်း→お တန်း＋う။ II: る→よう။ III: 来る→来よう၊ する→しよう။',
        'I/かいます/かおう;I/あるきます/あるこう;I/いそぎます/いそごう;I/なおします/なおそう;I/まちます/まとう;I/あそびます/あそぼう;I/やすみます/やすもう;I/のります/のろう;II/かえます/かえよう;II/おぼえます/おぼえよう;II/みます/みよう;III/きます/こよう;III/します/しよう;III/きゅうけいします/きゅうけいしよう'),
    (33,1): table('命令形・禁止形', 'အမိန့်: I う→え၊ II る→ろ၊ III 来い／しろ။ တားမြစ်: 辞書形＋な။',
        'I/いいます/いえ/いうな;I/かきます/かけ/かくな;I/およぎます/およげ/およぐな;I/だします/だせ/だすな;I/たちます/たて/たつな;I/あそびます/あそべ/あそぶな;I/のみます/のめ/のむな;I/すわります/すわれ/すわるな;II/やめます/やめろ/やめるな;II/でます/でろ/でるな;II/みます/みろ/みるな;II/おります/おりろ/おりるな;III/きます/こい/くるな;III/します/しろ/するな',
        ['グループ','ます形','命令形','禁止形']),
    (35,1): table('条件形', 'I: う→え＋ば။ II: る→れば။ III: 来れば／すれば။ い形: い→ければ။ な形・N: なら။',
        'I/あいます/あえば;I/ききます/きけば;I/いそぎます/いそげば;I/だします/だせば;I/まちます/まてば;I/よびます/よべば;I/のみます/のめば;I/ふれます/ふれば;II/はれます/はれれば;II/みます/みれば;III/きます/くれば;III/します/すれば;い形/たかい/たかければ;い形/いい/よければ;な形/きれい/きれいなら;な形/まじめ/まじめなら;名詞/あめ/あめなら;名詞/むりょう/むりょうなら',
        ['グループ','元の形','条件形']),
    (37,1): table('受身形', 'I: う→あ＋れる၊ う နောက်ဆုံးဆို われる။ II: る→られる။ III: 来られる／される။',
        'I/いいます/いわれます;I/かきます/かかれます;I/おします/おされます;I/まちます/またれます;I/よびます/よばれます;I/ふみます/ふまれます;I/とります/とられます;II/ほめます/ほめられます;II/しらべます/しらべられます;II/みます/みられます;III/きます/こられます;III/します/されます'),
    (48,1): table('使役形', 'I: う→あ＋せる၊ う နောက်ဆုံးဆို わせる။ II: る→させる။ III: 来させる／させる။',
        'I/てつだいます/てつだわせます;I/かきます/かかせます;I/いそぎます/いそがせます;I/なおします/なおさせます;I/もちます/もたせます;I/はこびます/はこばせます;I/のみます/のませます;I/つくります/つくらせます;II/たべます/たべさせます;II/しらべます/しらべさせます;II/います/いさせます;III/きます/こさせます;III/します/させます'),
    (49,1): table('尊敬形', '受身形 နှင့် ပုံစံတူသော်လည်း အခြားသူ၏လုပ်ဆောင်ချက်ကို လေးစားခြင်းဖြစ်သည်။ မိမိအတွက် မသုံးပါနှင့်။',
        'I/あいます/あわれます;I/ききます/きかれます;I/いそぎます/いそがれます;I/はなします/はなされます;I/まちます/またれます;I/よびます/よばれます;I/よみます/よまれます;I/かえります/かえられます;II/かけます/かけられます;II/でます/でられます;II/おきます/おきられます;II/おります/おりられます;III/きます/こられます;III/します/されます'),
    (49,4): table('特別な尊敬語', 'လေးစားရသူ၏ လုပ်ဆောင်ချက်ကို ဖော်ပြသည်။ いらっしゃいます၊ おっしゃいます၊ なさいます၊ くださいます ၏ ます ပုံကို သတိပြုပါ။',
        'いきます・きます・います/いらっしゃいます;たべます・のみます/めしあがります;いいます/おっしゃいます;しっています/ごぞんじです;みます/ごらんになります;します/なさいます;くれます/くださいます',
        ['普通の言い方','尊敬語']),
    (50,3): table('特別な謙譲語', 'မိမိ သို့မဟုတ် မိမိဘက်၏ လုပ်ဆောင်ချက်ကို နှိမ့်ချပြောသည်။ သိရှိမှုအတွက် 存じております／存じません ဟု ခွဲသုံးသည်။',
        'いきます・きます/まいります;います/おります;たべます・のみます・もらいます/いただきます;いいます/もうします;します/いたします;しっています/ぞんじております;しりません/ぞんじません;みます/はいけんします;ききます・（うちへ）いきます/うかがいます;あいます/おめにかかります',
        ['普通の言い方','謙譲語']),
}
for card in out['cards']:
    ref = card['sourceReferences'][0]
    form = FORMS.get((ref['lesson'], ref['number']))
    if form:
        card['formTables'] = [form]

# The appendix is useful alongside later grammar, so keep it one click away
# in its own chapter rather than flattening a wide scanned table on phones.
ref_id = 'n4-minna-grammar-forms'
out['chapters'].append({'id':ref_id,'number':'形','title':'動詞の形 · まとめ',
    'titleJapanese':'動詞の形 · まとめ','titleMyanmar':'ကြိယာပုံစံ အကျဉ်းချုပ်',
    'studyTab':'Grammar','groupTitle':'動詞のフォーム'})
base_rows = [
    ('I','かきます','かく','かかない','かいた','かいて'),
    ('I','いきます','いく','いかない','いった','いって'),
    ('I','いそぎます','いそぐ','いそがない','いそいだ','いそいで'),
    ('I','やすみます','やすむ','やすまない','やすんだ','やすんで'),
    ('I','よびます','よぶ','よばない','よんだ','よんで'),
    ('I','しにます','しぬ','しなない','しんだ','しんで'),
    ('I','つくります','つくる','つくらない','つくった','つくって'),
    ('I','つかいます','つかう','つかわない','つかった','つかって'),
    ('I','もちます','もつ','もたない','もった','もって'),
    ('I','なおします','なおす','なおさない','なおした','なおして'),
    ('II','たべます','たべる','たべない','たべた','たべて'),
    ('II','みます','みる','みない','みた','みて'),
    ('III','します','する','しない','した','して'),
    ('III','きます','くる','こない','きた','きて'),
]
base_forms = [
    ('ます形','ယဉ်ကျေးသော ပစ္စုပ္ပန်ပုံစံ',1,'ယဉ်ကျေးစွာ ပြောဆိုသည့်အခါ သုံးသည်။ အုပ်စုသတ်မှတ်ချက်ကို သတိပြုပါ။ 帰ります သည် အုပ်စု I ဖြစ်သော်လည်း 変えます သည် အုပ်စု II ဖြစ်သည်။'),
    ('辞書形','မူရင်းကြိယာပုံစံ',2,'အဘိဓာန်တွင် ရှာတွေ့ရသည့် ပုံစံဖြစ်သည်။ အုပ်စု I သည် う တန်းအသံဖြင့် ဆုံးသည်။ အုပ်စု II သည် る ဖြင့် ဆုံးသော်လည်း る ဖြင့်ဆုံးတိုင်း အုပ်စု II မဟုတ်ပါ။'),
    ('ない形','အငြင်းပုံစံ',3,'I: う→あ＋ない၊ နောက်ဆုံး う ဆို わない။ II: る→ない။ III: しない／こない။ ある ၏ အငြင်းမှာ ない ဖြစ်သည်။'),
    ('た形','ပြီးခဲ့သည့် အတည်ပုံစံ',4,'て形 ၏ て→た၊ で→だ ပြောင်းပါ။ 行く→行った သည် အထူးပုံစံဖြစ်သည်။'),
    ('て形','ဆက်စပ်ပုံစံ',5,'I: う・つ・る→って၊ む・ぶ・ぬ→んで၊ く→いて၊ ぐ→いで၊ す→して။ 行く→行って။ II: る→て။ III: して／きて။'),
]
for index,(name,meaning,col,rule) in enumerate(base_forms,1):
    rows=';'.join('/'.join([r[0],r[1] if col!=1 else r[2],r[col]]) for r in base_rows)
    form=table(name,rule,rows,['グループ','辞書形' if col==1 else 'ます形',name])
    ident=f'{ref_id}-{index}'
    out['cards'].append({'id':ident,'_id':ident,'chapterId':ref_id,'studyTab':'Grammar',
        'sourceLevel':'n4','layout':'wide','generated':True,'term':name,'meaning':meaning,
        'grammarExplanation':rule,'formTables':[form], 'examples':[],
        'sourceReferences':[{'book':BOOK.name,'section':'動詞のフォーム','page':222,'pdfPage':245}]})
ident=f'{ref_id}-6'
out['cards'].append({'id':ident,'_id':ident,'chapterId':ref_id,'studyTab':'Grammar',
    'sourceLevel':'n4','layout':'wide','generated':True,'term':'普通形','meaning':'ရိုးရိုးပုံစံ လေးမျိုး',
    'grammarExplanation':'ပစ္စုပ္ပန်အတည်၊ ပစ္စုပ္ပန်အငြင်း၊ အတိတ်အတည်၊ အတိတ်အငြင်းတို့ ပါဝင်သည်။ な形容詞နှင့် နာမ်တွင် だ သုံးပြီး い形容詞နောက်တွင် だ မထည့်ပါနှင့်။',
    'examples':[], 'formTables':[table('普通形','အချိန်နှင့် အတည်/အငြင်းကို ခွဲ၍ ကြည့်ပါ။',
        '書く/書かない/書いた/書かなかった;食べる/食べない/食べた/食べなかった;する/しない/した/しなかった;来る/来ない/来た/来なかった;高い/高くない/高かった/高くなかった;静かだ/静かではない/静かだった/静かではなかった;学生だ/学生ではない/学生だった/学生ではなかった',
        ['現在・肯定','現在・否定','過去・肯定','過去・否定'])],
    'sourceReferences':[{'book':BOOK.name,'section':'動詞のフォーム','page':223,'pdfPage':246}]})

expected=[6,6,5,4,5,6,3,6,4,6,4,6,5,3,3,7,3,3,5,2,3,2,6,6,5]
assert all(sum(1 for item in seen if item[0]==n)==expected[n-26] for n in range(26,51))
report={'sourceFile':BOOK.name,'sourceSha256':hashlib.sha256(BOOK.read_bytes()).hexdigest(),
    'pdfPages':333,'lessons':list(range(26,51)),'lessonChapters':25,'referenceChapters':1,
    'practiceAGroups':len(seen),'cards':len(out['cards']),
    'formTables':sum(len(c.get('formTables',[])) for c in out['cards']),
    'examples':sum(len(c['examples']) for c in out['cards']),
    'review':'All 25 練習A pages and printed verb-form appendix pages 222–223 visually inspected.',
    'notes':['Native grammar patterns and representative completed substitution sentences are transcribed from the source.',
             'Myanmar explanations and translations are authored additions.',
             'This import covers 練習A and verb forms; it does not claim to include 練習B, 練習C, 問題 or the answer-key appendix.',
             'No remote database changes or deployment.']}
for path,data in [('src/n4GrammarCatalog.json',out),('docs/n4-grammar-import-report.json',report)]:
    (ROOT/path).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf8',newline='\n')
print(json.dumps(report,ensure_ascii=True,indent=2))
