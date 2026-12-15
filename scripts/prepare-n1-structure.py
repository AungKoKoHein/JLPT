import json
from pathlib import Path
kr=[(12,16),(18,22),(28,32),(34,38),(44,48),(50,54),(60,64),(66,70),(76,80),(82,86),(92,96),(98,102),(108,112),(114,118),(128,129),(130,134),(138,141),(142,145),(152,155),(156,160),(164,165),(166,169),(176,180),(182,185),(188,190),(192,195),(202,202),(204,205),(206,207),(214,219)]
kt=['行為−1','行為−2','人間関係','人・性','状態−1','状態−2','自然−1','自然−2','仕事','教育','文化−1','文化−2','体','司法・行政','付き合い','仕事・役所','時間・数学・形状・接続詞','文化−3','着物','犯罪・戦争','建物','生活','行為・感情・思考','海・山','人・様子','体','地名','言葉で覚える','身分','難読編']
vt=['外見・性格・様子','感情・気持ち','動作・態度','人と人','体調・健康・治療','意見・考え','意志・態度','読む・書く・聞く・話す','文化・芸術','スポーツ','衣食住','評価','ものの様子・変化','国と社会①','国と社会②','経済・産業','商品・サービス','仕事・ビジネス','教育・研究・科学','職業・身分・立場','事件・犯罪・裁判','事故・安全','自然','色・形・場所','時間','副詞①―時期・頻度','副詞②―様子','副詞③―強調・程度','形容詞①―い形容詞','形容詞②―な形容詞','動詞①','動詞②','する動詞①','する動詞②','する動詞③','複合動詞','いろいろな意味を持つ言葉①','いろいろな意味を持つ言葉②','名詞①','名詞②','類義語①―動詞','類義語②―形容詞・副詞','類義語③―名詞','対義語①―動詞','対義語②―形容詞','対義語③―名詞','カタカナ語①','カタカナ語②','擬音語・擬態語①','擬音語・擬態語②','似ている・混ざっている','自動詞・他動詞','漢語と和語①','漢語と和語②','熟語・慣用句①','熟語・慣用句②','慣用句①','慣用句②','慣用句③','慣用句④','基本漢字①','基本漢字②','基本漢字③','基本漢字④','基本漢字⑤','知ってる？']
vs=list(range(16,32,2))+list(range(34,50,2))+list(range(52,68,2))+list(range(70,86,2))+list(range(88,104,2))+list(range(106,122,2))+list(range(124,140,2))+list(range(142,162,2))
assert len(vt)==len(vs)==66
meta={'kanji':[{'number':i+1,'title':t,'first':a,'last':b} for i,(t,(a,b)) in enumerate(zip(kt,kr))],'vocab':[{'number':i+1,'title':t,'first':a,'last':a+1} for i,(t,a) in enumerate(zip(vt,vs))]}
Path('source/n1-book-structure.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
pages=[{'book':book,'page':printed+(-8 if book=='kanji' and printed>=214 else -6 if book=='kanji' and printed>=128 else offset),'printedPage':printed,'chapter':ch['number'],'image':f'public/n1-books/{book}-{printed+(-8 if book=='kanji' and printed>=214 else -6 if book=='kanji' and printed>=128 else offset):03}.jpg'} for book,offset in [('kanji',-4),('vocab',1)] for ch in meta[book] for printed in range(ch['first'],ch['last']+1)]
Path('.tmp-python/n1/pages.json').write_text(json.dumps(pages),encoding='utf-8')
print(len(pages),'lesson pages selected')
