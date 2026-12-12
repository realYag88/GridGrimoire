// ===== 試作エンジン =====
const COLS = 4, ROWS = 5, CELLS = COLS * ROWS, STAGE_TURNS = 5;
const COLOR = {
  R: { n: '赤', g: '火' }, B: { n: '青', g: '水' }, Y: { n: '黄', g: '雷' },
  P: { n: '紫', g: '魔' }, K: { n: '黒', g: '死' }, W: { n: '白', g: '聖' },
  N: { n: '無色', g: '探' }, X: { n: 'お邪魔', g: '呪' }
};
// rar: base=効果なし c=コモン r=レア ruin=遺跡 evo=変化先 tok=一時 x=お邪魔 ex=禁忌 nm=ネームド（将） pot=蒸気釜
const DEFS = {
  r0: { name: '炎トカゲ', color: 'R', rar: 'base', atk: 5, text: '効果なし' },
  r_ruin: { name: '火山の祭壇', color: 'R', rar: 'ruin', atk: 2, text: '出るたびに赤のコモンを1枚山札に加える' },
  r1: { name: 'フレイムドッグ', color: 'R', rar: 'c', atk: 4, text: '出るたびに隣の赤の攻撃力を永続+1' },
  r2: { name: '溶岩スライム', color: 'R', rar: 'c', atk: 3, text: '隣に赤が2枚以上なら攻撃力×2' },
  r3: { name: '焚き火の精', color: 'R', rar: 'c', atk: 2, text: '出るたびに50%で除去アイテムを得る。得たときは30%で自壊する' },
  r4: { name: 'フレイムドラゴン', color: 'R', rar: 'r', atk: 8, text: '隣の札を1枚燃やして破壊（赤以外を優先、いなければ一番弱い赤）。破壊した札の攻撃力をそのまま自分に永続加算' },
  r5: { name: '火の巨人', color: 'R', rar: 'r', atk: 5, text: '出るたびに盤面のすべての赤の攻撃力を永続+1。盤面に赤が8枚以上なら、赤すべての攻撃力×1.5' },

  r8: { name: '焼却炉', color: 'R', rar: 'c', atk: 3, text: '隣の呪いを燃やして破壊し、1つにつき隣の赤の攻撃力を永続+3' },
  r9: { name: '不死鳥', color: 'R', rar: 'r', atk: 6, text: '破壊されると、攻撃力が永続×2になって山札に戻る（灰から蘇る）' },
  r6: { name: '隕石', color: 'R', rar: 'r', atk: 25, text: '盤面の1枚を破壊する（お邪魔・弱い札を優先）。自壊' },
  r11: { name: '炎の騎兵', color: 'R', rar: 'c', atk: 3, text: '出るたびに、隣の赤の攻撃力を永続+2' },
  r13: { name: '灰の卵', color: 'R', rar: 'c', atk: 1, text: '破壊されると不死鳥に変化する' },
  r10: { name: '炎帝イグナス', color: 'R', rar: 'ex', atk: 5, text: '出るたびに盤面の赤1枚につき永続+2。盤面に赤が8枚以上なら、さらに永続×1.3', ver: 2 },
  r12: { name: '灰竜ヴァルカン', color: 'R', rar: 'ex', atk: 6, text: '隣の札を1枚燃やして破壊（赤以外・弱い札を優先）。破壊されると、このターン燃えた札の攻撃力の合計を永続で得て山札に戻る', ver: 2 },
  r7: { name: '蒼炎の騎士', color: 'R', rar: 'ex', atk: 1, text: '隣に赤が2枚以上いれば攻撃力が永続×1.5。1枚以下だと1に戻る。赤の札に破壊されない' },

  b29: { name: '小エビ', color: 'B', rar: 'base', atk: 5, text: '獲物', ver: 2 },
  b0: { name: 'タイニーフィッシュ', color: 'B', rar: 'c', atk: 2, text: '獲物。盤面に3回出ても食べられなかったら、小魚に育つ（永続の攻撃力は引き継ぐ）', ver: 2 },
  b_ruin: { name: '沈んだ神殿', color: 'B', rar: 'ruin', atk: 2, text: '出るたびに青のコモンを1枚山札に加える' },
  b20: { name: '小魚の群れ', color: 'B', rar: 'c', atk: 2, text: '獲物。盤面の小魚の群れ1枚につき+2' },
  b21: { name: '小魚', color: 'B', rar: 'c', kw: ['捕食'], atk: 3, text: '隣の獲物を1匹食べる。2匹食べると大魚に変化する' },
  b22: { name: '大魚', color: 'B', rar: 'evo', kw: ['捕食'], atk: 10, text: '隣の獲物を1匹食べる。3匹食べると深海ザメに変化する' },
  b23: { name: '深海ザメ', color: 'B', rar: 'evo', kw: ['捕食'], atk: 25, text: '隣の獲物を2匹まで食べる。4匹食べるとリヴァイアサンに変化する' },
  b24: { name: 'リヴァイアサン', color: 'B', rar: 'evo', kw: ['捕食'], atk: 60, text: '隣の獲物を3匹まで食べ、その攻撃力を2倍で永続で得る' },
  b5: { name: '深海の主', color: 'B', rar: 'ex', kw: ['捕食'], atk: 5, text: '周り8マスの獲物をすべて食べる。このターン盤面で食べられた獲物1匹につき（ほかの捕食者が食べた分も数える）、攻撃力が永続×1.2' },
  b26: { name: '満ち潮', color: 'B', rar: 'c', atk: 3, text: '隣の効果なしの札（各色の初期札）をすべて、このターンだけ獲物にする（山札には元の札のまま残る）' },
  b27: { name: '繁殖地', color: 'B', rar: 'c', atk: 2, text: '獲物。3回まで食べられる（1回食べられるごとに攻撃力4を渡す）' },
  b28: { name: '引き潮', color: 'B', rar: 'r', atk: 3, text: '盤面の呪いの札をすべて、プランクトンに変える' },
  b2: { name: 'シズルフェアリー', color: 'B', rar: 'c', atk: 3, text: '隣の空白マスすべてに、しずくを置く' },
  b6: { name: '浄めの泉', color: 'B', rar: 'c', atk: 3, text: '隣の呪いの札を、プランクトンに変える' },
  b25: { name: '潮の大渦', color: 'B', rar: 'r', atk: 3, text: '盤面の空白マスすべてに、プランクトンを置く' },
  b9: { name: 'コバンザメ', color: 'B', rar: 'c', atk: 3, text: '隣に捕食者がいれば消滅し、その捕食者の攻撃力に自分の攻撃力を永続で足す' },
  b4: { name: '海の巫女', color: 'B', rar: 'r', atk: 4, text: '盤面の捕食者すべてが、このターン1匹多く食べる' },
  b3: { name: '大海蛇', color: 'B', rar: 'ex', atk: 6, text: '出るたびに盤面の獲物すべての攻撃力を永続+3。盤面の獲物1匹につき+4' },
  b10: { name: '回遊魚', color: 'B', rar: 'c', atk: 4, text: '次のカード選択の候補に、必ずレアが1枚入る' },
  b_pl: { name: 'プランクトン', color: 'B', rar: 'tok', atk: 3, text: '獲物' },
  b_tok: { name: 'しずく', color: 'B', rar: 'tok', atk: 2, text: '獲物' },

  y0: { name: '帯電コウモリ', color: 'Y', rar: 'base', atk: 5, text: '効果なし（黄は連鎖する）' },
  y_ruin: { name: '雷の塔', color: 'Y', rar: 'ruin', atk: 2, text: '出るたびに黄のコモンを1枚山札に加える' },
  y1: { name: '電気ウナギ', color: 'Y', rar: 'c', atk: 3, text: '連鎖。隣の青も連鎖に含める' },
  y2: { name: '火花虫', color: 'Y', rar: 'c', atk: 2, text: '連鎖に含まれる黄1枚につき+2' },
  y3: { name: '雷獣', color: 'Y', rar: 'r', atk: 5, text: '自分のいる連鎖の倍率を1段階上げる' },
  y4: { name: '雷雲', color: 'Y', rar: 'r', atk: 4, text: '盤面にいる間、連鎖が斜めにもつながる' },

  y8: { name: '稲妻の鷹', color: 'Y', rar: 'c', atk: 3, text: '同じ列（縦）の黄すべてと連鎖する（隣でなくてもよい）' },
  y9: { name: '落雷', color: 'Y', rar: 'c', atk: 4, text: '周り8マスの黄を自分の連鎖につなげる。自壊' },

  y_cond: { name: '伝導体', color: 'Y', rar: 'base', noPool: true, atk: 0, text: '放電中の黄。攻撃力0で連鎖をつなぐだけ。盤面に2回出ると元の札に戻る' },
  y6: { name: '避雷針', color: 'Y', rar: 'c', atk: 3, text: '隣の呪いを吸い取って消し、1つにつき自分のいる連鎖の黄すべての攻撃力を永続+1。隣の放電中の札をすぐ元に戻す' },
  y7: { name: '雷王ヴォルグ', color: 'Y', rar: 'ex', atk: 5, text: '自分のいる連鎖の倍率を2段階上げる。自分は過負荷にならない', ver: 2 },
  y10: { name: '機関長ギアハルト', color: 'Y', rar: 'ex', atk: 5, text: '出るたびに、盤面の蒸気釜すべての圧力+1。このターンの放出は×2', ver: 2 },
  y11: { name: '蒸気機関', color: 'Y', rar: 'c', atk: 4, text: '積む圧力に記録する攻撃力が2倍', ver: 2 },
  y12: { name: '歯車職人', color: 'Y', rar: 'c', atk: 2, text: '空白マスに歯車を2枚置く（蒸気釜の隣を優先）', ver: 2 },
  y_gear: { name: '歯車', color: 'Y', rar: 'tok', atk: 1, text: '蒸気釜の隣にあると、その釜の圧力+1', ver: 2 },
  y13: { name: '蒸気戦車', color: 'Y', rar: 'r', atk: 60, text: '盤面の蒸気釜の圧力が3未満のターンは攻撃力0', ver: 2 },
  y14: { name: '発電機', color: 'Y', rar: 'c', atk: 2, text: '盤面の伝導体1枚につき、一番近い蒸気釜の圧力+1（雷鳴軍とのつなぎ）', ver: 2 },
  y15: { name: '飛行船', color: 'Y', rar: 'r', atk: 5, text: '同じ行にある蒸気釜の圧力+1', ver: 2 },
  y_pot: { name: '蒸気釜', color: 'Y', rar: 'pot', noPool: true, atk: 0, text: '機械が出ると、その攻撃力を記録した圧力が1つ積まれる（機械の隣の釜、なければ新しい釜）。ターンをまたいで盤面に残り、破壊されない。圧力5つで放出し、記録の合計×5を加算して消える。盤面に2つまで', ver: 2 },
  y5: { name: '雷神', color: 'Y', rar: 'ex', atk: 1, text: '自分のいる連鎖の黄の枚数をnとして、攻撃力が2のn乗（連鎖倍率は別に掛かる）' },

  p0: { name: '魔法キノコ', color: 'P', rar: 'base', atk: 5, text: '効果なし' },
  p_ruin: { name: '錬金術師の工房', color: 'P', rar: 'ruin', atk: 2, text: '出るたびに紫のコモンを1枚山札に加える' },
  p1: { name: '泥人形', color: 'P', rar: 'c', atk: 2, text: '出るたびに30%で鉄人形に変化する。失敗するたびに確率+10%' },
  p1b: { name: '鉄人形', color: 'P', rar: 'evo', atk: 7, text: '出るたびに20%で金人形に変化する。失敗するたびに確率+10%' },
  p1c: { name: '金人形', color: 'P', rar: 'evo', atk: 20, text: '出るたびに15%で魂の人形に変化する。失敗するたびに確率+10%' },
  p1d: { name: '魂の人形', color: 'P', rar: 'evo', atk: 50, text: '盤面の人形1体につき自分の攻撃力+5。出るたびに30%で水晶の人形に変化する（変化するたびに永続+10、引き継ぐ）' },
  p1e: { name: '水晶の人形', color: 'P', rar: 'evo', atk: 40, text: '隣の札すべての攻撃力をこのターン×1.5。出るたびに30%で獣の人形に変化する（変化するたびに永続+10、引き継ぐ）' },
  p1f: { name: '獣の人形', color: 'P', rar: 'evo', atk: 60, text: '隣の泥・鉄・金の人形のうち一番弱い1体を食べて破壊し、その攻撃力を自分に永続加算。出るたびに30%で魂の人形に変化する（変化するたびに永続+10、引き継ぐ）' },
  p2: { name: 'キメラの卵', color: 'P', rar: 'c', atk: 1, text: '50%でランダムな色のレアに変化する。失敗すると自壊する' },
  p3: { name: '占い師', color: 'P', rar: 'c', atk: 2, text: '出るたびに25%で再抽選アイテムを得る。隣の紫の変化確率+10%。盤面に出たターンは、カード選択でレア・禁忌が1.5倍出やすくなる' },
  p4: { name: '魔女', color: 'P', rar: 'r', atk: 4, text: '隣の紫の変化確率+20%' },
  p5: { name: '賢者', color: 'P', rar: 'r', atk: 3, text: '出るたびに隣の紫を1段階強い札に変化させる（キノコ→泥→鉄→金→魂。魂・水晶・獣の人形は次の形態へ）' },

  p9: { name: '人形使い', color: 'P', rar: 'r', atk: 3, text: '盤面の人形1体につき、すべての人形の攻撃力+3。さらに出るたびに、盤面の人形すべての攻撃力を人形の数だけ永続で増やす' },
  p10: { name: '傀儡師', color: 'P', rar: 'ex', atk: 1, text: '盤面の人形の数をnとして、すべての人形の攻撃力×n' },
  p11: { name: '土くれ職人', color: 'P', rar: 'c', atk: 2, text: '出るたびに泥人形を1枚山札に加える' },
  p12: { name: '錬成釜', color: 'P', rar: 'c', atk: 3, text: '隣の呪いの札をすべて泥人形に変化させる。自壊' },
  p13: { name: '毒薬師', color: 'P', rar: 'r', atk: 1, text: '悪魔の残りHPの4%を加算' },
  p6: { name: '生贄の儀式', color: 'P', rar: 'r', atk: 0, text: '隣のランダムな1枚を破壊し、その攻撃力の2倍だけ自分の攻撃力が永続で増える' },
  p7: { name: '溶解液', color: 'P', rar: 'c', atk: 3, text: '隣のお邪魔・遺跡をすべて破壊する。自壊' },
  p8: { name: '賢者の石', color: 'P', rar: 'ex', atk: 2, text: '出るたびに攻撃力が永続×2。30%で自壊する。自壊・破壊されると、ひび割れた賢者の石に変化する（攻撃力は引き継ぐ）' },
  p8b: { name: 'ひび割れた賢者の石', color: 'P', rar: 'ex', noPool: true, atk: 5, text: '出るたびに攻撃力が永続×3。25%で自壊する。自壊・破壊されると、超越者に変化する（攻撃力は引き継ぐ）' },
  p8c: { name: '超越者', color: 'P', rar: 'ex', noPool: true, atk: 10, text: '錬金結社アルケミスの切り札。出るたびに、盤面の錬金結社アルケミスの札すべて（自分を含む）の攻撃力を永続×1.5。10%で自壊する' },
  p15: { name: '至高の錬金術師ヘルメス', color: 'P', rar: 'ex', atk: 4, text: 'このターン盤面で起きた変化1回につき永続+3', ver: 2 },
  p17: { name: '星詠みの魔女エリン', color: 'P', rar: 'ex', atk: 3, text: '盤面に出たターンは、次のカード選択の候補+1、レア・禁忌が2倍出やすくなる', ver: 2 },
  p14: { name: '操り糸', color: 'P', rar: 'c', atk: 2, text: '隣の人形を2体、空白マスに複製する（複製はターンの終わりに消滅）。自壊' },
  p16: { name: 'ホムンクルス', color: 'P', rar: 'c', atk: 2, text: '盤面で変化が起きるたびに、自分の攻撃力が永続+2。段階が上がる変化（人形・賢者の石）なら永続+5' },
  p18: { name: '水晶教室の見習い', color: 'P', rar: 'c', atk: 2, text: '出るたびに、次のカード選択の再抽選+1（アイテムを使わずに引き直せる）' },
  p19: { name: '凶星', color: 'P', rar: 'r', atk: 1, text: '次のカード選択に禁忌が必ず1枚入る。自壊' },
  p20: { name: '糸切りのファントッチ', color: 'P', rar: 'ex', atk: 3, text: '山札にミゼリコルドがいなければ、空きマスにミゼリコルドを出す（空きマスがなければ、隣で一番弱い人形をミゼリコルドに変化させる）。盤面の人形すべての変化確率+10%', ver: 2 },
  p20b: { name: 'ミゼリコルド', color: 'P', rar: 'evo', noPool: true, atk: 10, text: '隣で一番強い魂の人形を破壊し、その攻撃力を足してから永続×1.3。破壊した魂の人形は泥人形として山札に戻る。5体仕留めたターンの終わりに自壊する', ver: 2 },

  k0: { name: '骸骨', color: 'K', rar: 'base', atk: 5, text: '効果なし' },
  k_ruin: { name: '古い墓地', color: 'K', rar: 'ruin', atk: 2, text: '出るたびに黒のコモンを1枚山札に加える' },
  k1: { name: 'ゾンビ', color: 'K', rar: 'c', atk: 3, text: 'このランで破壊されたカード1枚につき+1' },
  k2: { name: '腐肉の塊', color: 'K', rar: 'c', atk: 1, text: '骸骨を2枚山札に加える。自壊' },
  k3: { name: '墓荒らし', color: 'K', rar: 'c', atk: 2, text: '出るたびに50%で除去アイテムを得る。得たときは30%で自壊する' },
  k4: { name: '屍喰いガラス', color: 'K', rar: 'r', atk: 2, text: '隣のカードが破壊されるたびに永続+3' },
  k5: { name: '死霊術師', color: 'K', rar: 'r', atk: 4, text: '破壊された札で一番強いものを、空白マスに復活させる（ターンの終わりに消滅）' },

  k6: { name: '処刑人', color: 'K', rar: 'c', atk: 3, text: '隣で一番攻撃力の低い札を破壊（お邪魔優先）。破壊したら自分が永続+1' },
  k7: { name: '死神', color: 'K', rar: 'r', atk: 4, text: '隣の札をすべて破壊し、破壊した札の攻撃力を合計してこのターン加算' },
  k9: { name: '黒山羊の儀式', color: 'K', rar: 'r', atk: 3, text: '盤面にいる間、白ヤギが破壊されるたびに黒ヤギ（攻撃力8）を山札に加える' },
  k_goat: { name: '黒ヤギ', color: 'K', rar: 'evo', atk: 8, text: '出るたびに、盤面のヤギすべての攻撃力を永続+2（黒山羊の儀式から生まれる。十字架を持っていると、破壊されたときに数が溜まる）' },
  k_baph: { name: 'バフォメット', color: 'K', rar: 'ex', noPool: true, atk: 1, text: '十字架の数が5以上のとき、破壊されたヤギが変わる（永続の攻撃力を引き継ぐ）。攻撃力は2の（十字架の数）乗（最大で2の24乗）。盤面に出たら攻撃して自壊する。破壊・自壊しても十字架は増えない。自壊・破壊されると、25%で仔ヤギとして山札に戻る' },
  k10: { name: '九尾の狐', color: 'K', rar: 'r', atk: 4, text: '隣の呪いの札を、化け子狐に変化させる' },
  k_kit: { name: '化け子狐', color: 'K', rar: 'evo', noPool: true, atk: 2, text: '盤面の呪い（化け子狐を除く）1つにつき1つ溜まり、自分が永続+3、九尾の狐が永続+5。5つ溜まると消滅する' },
  k11: { name: '外法師', color: 'K', rar: 'r', atk: 1, text: '悪魔の最大HPの1%を加算' },
  k13: { name: '丑の刻参り', color: 'K', rar: 'c', atk: 2, text: '出るたびに、自分以外のランダムな2枚を呪いの札に置き換える（ターンの終わりに消滅。元の札は山札に残る）' },
  k14: { name: '呪符', color: 'K', rar: 'c', atk: 1, text: '山札に呪いの札を2枚加える。盤面にいる間、呪いの札は攻撃力1として数える。自壊' },
  k15: { name: '藁人形', color: 'K', rar: 'c', atk: 2, text: '隣の呪い（藁人形を除く）をすべて吸い取って破壊し、1つにつき永続+3。吸い取った呪いは最大5つまで溜まり、溜めた数だけ呪いを多く数える' },
  k16: { name: '怨霊', color: 'K', rar: 'c', atk: 2, text: '盤面の呪い1つにつき+4' },
  k18: { name: '呪詛返しの鏡', color: 'K', rar: 'r', atk: 1, text: '盤面の呪いをすべて破壊し、1つにつき悪魔の最大HPの3%を加算する。自壊' },
  k19: { name: '祟り神', color: 'K', rar: 'ex', atk: 10, text: '盤面に呪いが5つ以上あるターンは、攻撃力が永続×1.3' },
  k21: { name: '墓守の犬', color: 'K', rar: 'c', atk: 3, text: '隣の冥府の札が破壊されるとき、1度だけ代わりに自分が破壊される' },
  k12: { name: '祟り巫女アミダレ', color: 'K', rar: 'ex', atk: 3, text: '出るたびに隣の空白マス2つに呪いの札を置く。盤面の呪い1つにつき、このターン黒すべての攻撃力×1.2', ver: 2 },
  k17: { name: '縛りの注連縄', color: 'K', rar: 'c', atk: 2, text: '隣の空白マス1つに、呪いの札を置く（ターンの終わりに消える）', ver: 2 },
  k20: { name: '冥王モルグ', color: 'K', rar: 'ex', atk: 5, text: 'このターン盤面で破壊された札1枚につき永続+5。さらに破壊された札1枚につき、このターンだけ空白マスに骸骨を出す。破壊されるとき、隣の骸骨が身代わりになる', ver: 2 },
  k22: { name: '黒山羊の司祭エド', color: 'K', rar: 'ex', atk: 10, text: '出るたびに、盤面のヤギ3匹につき十字架+1。ヤギ1匹につき、攻撃力が永続×1.1', ver: 2 },
  k8: { name: '屍の王', color: 'K', rar: 'ex', atk: 1, text: 'このランで破壊された札の累計1枚につき+2。このターン盤面で破壊された札があれば攻撃力×2' },

  w0: { name: '白ヤギ', color: 'W', rar: 'base', atk: 5, text: '効果なし（十字架を持っていると、破壊されたときに数が溜まる）' },
  w_ruin: { name: '白い聖堂', color: 'W', rar: 'ruin', atk: 2, text: '出るたびに白のコモンを1枚山札に加える' },
  w1: { name: '浄化の精', color: 'W', rar: 'c', atk: 2, text: '隣のお邪魔カードを永続的に白ヤギに変える' },
  w2: { name: '守りの天使', color: 'W', rar: 'c', atk: 3, text: '隣のカードは破壊されない' },
  w3: { name: '鏡の精', color: 'W', rar: 'r', atk: 0, text: '隣で一番攻撃力が高いカードの攻撃力をコピー' },
  w4: { name: 'ユニコーン', color: 'W', rar: 'r', atk: 4, text: '隣接の判定で、どの色としても数える' },

  w6: { name: '牧羊犬', color: 'W', rar: 'c', atk: 3, text: '出るたびに、盤面のヤギ1匹につき自分の攻撃力が永続+1' },
  w7: { name: '贖罪の祭壇', color: 'W', rar: 'r', atk: 2, text: '盤面の札が破壊されるとき、代わりに白ヤギが破壊される（遺跡・お邪魔狙いの破壊と紫の変化は除く）' },
  w8: { name: '巡礼者', color: 'W', rar: 'c', atk: 2, text: '出るたびに25%で聖水アイテムを得る。出るたびに20%で堕ちて黒ヤギに変化する' },
  w9: { name: '裁きの光', color: 'W', rar: 'r', atk: 2, text: '盤面のヤギ1匹につき、悪魔の最大HPの1%を加算' },
  w11: { name: '聖騎士', color: 'W', rar: 'c', atk: 3, text: '破壊から守られている札1枚につき+5' },
  w13: { name: 'グリフォン', color: 'W', rar: 'c', atk: 3, text: '出るたびに、隣の白以外の札の攻撃力を永続+2' },
  w14: { name: '妖精の輪', color: 'W', rar: 'r', atk: 2, text: '盤面の色の種類が5以上なら、このターン盤面の札すべての攻撃力+5' },
  w15: { name: '仔ヤギ', color: 'W', rar: 'c', atk: 2, text: '盤面に2回出ると白ヤギに育つ（永続の攻撃力は引き継ぐ）' },
  w10: { name: '聖女アリア', color: 'W', rar: 'ex', atk: 4, text: 'このターン、盤面の白は破壊されない。守られている札1枚につき、このターン白すべての攻撃力+2', ver: 2 },
  w12: { name: '白鹿の王ヌーベルド', color: 'W', rar: 'ex', atk: 10, text: '盤面の色の種類1つにつき、攻撃力が永続×1.1', ver: 2 },
  w5: { name: '虹の聖杯', color: 'W', rar: 'ex', atk: 1, text: '上下左右の隣の色の種類に応じて、攻撃力が永続で増える（2色で×1.3、3色で×1.6、4色で×2）' },

  n1: { name: '探検家', color: 'N', rar: 'c', atk: 2, text: '隣の遺跡を破壊し、その色のレアを1枚山札に加える' },
  n2: { name: '発掘家', color: 'N', rar: 'c', atk: 2, text: '隣の遺跡を破壊し、アイテムを1つ得る' },
  n3: { name: '掃除屋', color: 'N', rar: 'c', atk: 2, text: '隣の効果なし札を1枚破壊' },

  x1: { name: '呪いの札', color: 'X', rar: 'x', atk: 0, text: 'お邪魔カード。攻撃力0。出たら消滅する' }
};
for (const k in DEFS) DEFS[k].id = k;

// 版：v1で遊べる札。v2の札（ネームド・蒸機工房など）はカードリストのシートにだけあり、ここに足すときは ver: 2 を付ける
// GAME_VERSION を 2 にすると、ver: 2 の札もカード選択・遺跡・探検家・キメラの卵に出るようになる
const GAME_VERSION = 2;
// 陣営（カードリストのシートと同じ）
const FACTION = {
  炎帝軍: ['r0', 'r_ruin', 'r1', 'r2', 'r5', 'r7', 'r11', 'r10'],
  灰燼竜団: ['r3', 'r8', 'r4', 'r9', 'r6', 'r13', 'r12'],
  潮の祭司団: ['b_ruin', 'b2', 'b6', 'b25', 'b3', 'b4', 'b_tok', 'b_pl', 'b26', 'b28'],
  海淵軍: ['b29', 'b0', 'b20', 'b21', 'b22', 'b23', 'b24', 'b5', 'b9', 'b10', 'b27'],
  雷鳴軍: ['y0', 'y1', 'y2', 'y3', 'y4', 'y5', 'y_cond', 'y8', 'y9', 'y7'],
  蒸機工房: ['y_ruin', 'y6', 'y10', 'y11', 'y12', 'y_gear', 'y13', 'y14', 'y15', 'y_pot'],
  パペイティア: ['p0', 'p1', 'p1b', 'p1c', 'p1d', 'p1e', 'p1f', 'p5', 'p9', 'p10', 'p11', 'p14', 'p20', 'p20b'],
  錬金結社アルケミス: ['p_ruin', 'p2', 'p12', 'p7', 'p13', 'p6', 'p8', 'p8b', 'p8c', 'p16', 'p15'],
  星詠みの魔女: ['p3', 'p4', 'p18', 'p19', 'p17'],
  冥府: ['k0', 'k_ruin', 'k1', 'k2', 'k3', 'k4', 'k5', 'k6', 'k7', 'k8', 'k21', 'k20'],
  丑三つ衆: ['k10', 'k_kit', 'k11', 'k13', 'k14', 'k15', 'k16', 'k18', 'k19', 'k12', 'k17'],
  山羊教団: ['k9', 'k_goat', 'k_baph', 'w0', 'w6', 'w9', 'w15', 'k22'],
  翼盾の騎士団: ['w_ruin', 'w1', 'w2', 'w7', 'w8', 'w11', 'w10'],
  幻獣の森: ['w3', 'w4', 'w5', 'w13', 'w14', 'w12'],
  共通: ['n1', 'n2', 'n3']
};
for (const f in FACTION) for (const id of FACTION[f]) DEFS[id].fac = f;
// タグ：「人形1体につき」などの効果が参照するまとまり。札を足すときは、ここに入れれば効果が乗る
const TAGS = {
  人形: ['p1', 'p1b', 'p1c', 'p1d', 'p1e', 'p1f', 'k15', 'p20b'],
  獲物: ['b29', 'b0', 'b20', 'b27', 'b_pl', 'b_tok'],
  機械: ['y11', 'y13', 'y15'],
  ヤギ: ['w0', 'w15', 'k_goat', 'k_baph'],
  呪い: ['x1', 'k_kit', 'k15'],
};
for (const k in DEFS) DEFS[k].tags = [];
for (const t in TAGS) for (const id of TAGS[t]) DEFS[id].tags.push(t);
const hasTag = (c, t) => DEFS[c.def].tags.includes(t);
for (const k in DEFS) { if (!DEFS[k].ver) DEFS[k].ver = 1; if (!DEFS[k].fac) DEFS[k].fac = ''; }
// 自壊する札（効果のあと自分を破壊する。破壊の数に数える）
const SELF_DESTRUCT = ['r6', 'p7', 'p12', 'p14', 'k14', 'k18', 'y9', 'p19', 'b10', 'k2'];
for (const k of SELF_DESTRUCT) DEFS[k].sd = true;
// 札の能力の言葉（効果文の先頭に赤で出す）：捕食・自壊・消滅・連鎖。効果文からは取り除く
for (const k in DEFS) {
  const d = DEFS[k], kw = d.kw ? d.kw.slice() : [];
  let t = d.text;
  if (d.color === 'Y' && k !== 'y_cond' && k !== 'y_pot') { kw.unshift('連鎖'); t = t.replace(/^連鎖。/, '').replace('（黄は連鎖する）', ''); }
  if (d.sd) { kw.push('自壊'); t = t.replace(/。自壊$/, ''); }
  if (d.rar === 'tok' || k === 'x1') { kw.push('消滅'); t = t.replace(/。?(ターンの終わりに|出たら)消滅する$/, ''); }
  if (t === '効果なし' && kw.length) t = '';
  d.kw = kw; d.text = t;
}

const RELICS = [
  { id: 'emR', name: '火の紋章', text: '赤の札は出るたびに永続+1' },
  { id: 'emB', name: '水の紋章', text: '青の札は出るたびに永続+1' },
  { id: 'emY', name: '雷の紋章', text: '黄の札は出るたびに永続+1' },
  { id: 'emP', name: '魔の紋章', text: '紫の札は出るたびに永続+1' },
  { id: 'emK', name: '死の紋章', text: '黒の札は出るたびに永続+1' },
  { id: 'emW', name: '聖の紋章', text: '白の札は出るたびに永続+1' },
  { id: 'glass', name: '予備の砂時計', text: '悪魔ごとの制限ターン+1' },
  { id: 'map', name: '宝の地図', once: true, text: '選んだときに、除去・再抽選・聖水を1つずつ得る（レリックとしては残らない）' },
  { id: 'coil', name: '連鎖のコイル', text: '黄の連鎖倍率を1段階上げる' },
  { id: 'pot', name: '錬金の釜', text: '紫の変化確率+15%' },
  { id: 'key', name: '墓守の鍵', text: '黒が数える破壊の累計が2倍' },
  { id: 'eye', name: '千里眼', text: 'カードの選択肢が4枚になる' },
  { id: 'bell', name: '浄化の鈴', text: 'お邪魔カードの攻撃力が3になる' },
  { id: 'chart', name: '遺跡の地図', text: '遺跡が加えるカードが50%でレアになる。カード選択でレア・禁忌が1.5倍出やすくなる' },
  { id: 'compass', name: '星詠みの羅針盤', text: 'カード選択でレア・禁忌が2倍出やすくなる' },
  { id: 'fang', name: '悪魔の牙', text: '攻撃力10以上の札は×1.5' },
  { id: 'scale', name: '選別の天秤', text: 'カード選択で、カードを加える代わりに山札から1枚除去できる（アイテムは使わない）' },
  { id: 'cross', name: '十字架', text: '所持してからヤギ（バフォメットを除く）が破壊されると数が溜まる。数が5以上になってから破壊されたヤギは、バフォメットとして山札に戻る' },
  { id: 'curse', name: '呪い返し', text: '呪いの札が出るたびに、悪魔の最大HPの1%のダメージ' }
];

const DEMON_NAMES = ['インプ', 'グレムリン', 'インキュバス', 'ガーゴイル', 'リリス', 'マモン', 'ベリアル', 'アスモデウス', 'ベルゼブブ', 'ルシファー'];
function demonFor(stage) { // stage: 0始まり
  const hp = Math.round(110 * Math.pow(1.75, stage) / 10) * 10;
  const junk = stage === 0 ? 0 : Math.min(3, Math.ceil(stage / 2));
  return { name: DEMON_NAMES[stage % DEMON_NAMES.length] + (stage >= DEMON_NAMES.length ? '・真' : ''), hp, maxHp: hp, junk };
}

// 連鎖倍率（頭打ちなし）：2枚×1.5、3枚×2、4枚×3、5枚×4、6枚×5、7枚×6、8枚×8、以降+2ずつ
const LADDER = [1, 1.5, 2, 3, 4, 5, 6];
const ladder = step => step < LADDER.length ? LADDER[step] : 8 + 2 * (step - LADDER.length);
const OVERLOAD_FROM = 8, OVERLOAD_RATE = 0.02, DISCHARGE = 2; // 8枚以上の連鎖は、黄1枚ごとに（枚数−7）×2%で放電中（伝導体）になり、盤面に2回出ると元に戻る

function makeRng(seed) {
  if (seed == null) return Math.random;
  let s = seed % 2147483647; if (s <= 0) s += 2147483646;
  return () => (s = s * 16807 % 2147483647) / 2147483647;
}
const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
function shuffle(rng, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

let UID = 1;
function inst(def) { return { uid: UID++, def, color: null, perm: 0, fails: 0 }; }
function colorOf(c) { return c.color || DEFS[c.def].color; }
// 元が黄の札は、青に変えられても黄として連鎖する
function isYellow(c) { return colorOf(c) === 'Y' || DEFS[c.def].color === 'Y'; }
function isColor(c, col) { return colorOf(c) === col || (c.def === 'w4' && col !== 'X' && col !== 'N'); }

function neighbors(i, diag) {
  const c = i % COLS, r = Math.floor(i / COLS), out = [];
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
    if (!dr && !dc) continue; if (!diag && dr && dc) continue;
    const nr = r + dr, nc = c + dc;
    if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS) out.push(nr * COLS + nc);
  }
  return out;
}

function newGame(seed) {
  const rng = makeRng(seed);
  const bases = ['r0', GAME_VERSION >= 2 ? 'b29' : 'b0', 'y0', 'p0', 'k0', 'w0'];
  const deck = []; for (let i = 0; i < 5; i++) deck.push(inst(pick(rng, bases)));
  const st = { rng, deck, items: { remove: 0, reroll: 0, holy: 0 }, relics: [], grave: [], destroyed: 0, pots: [], sin: 0, baphBorn: false, stage: 0, turn: 0, stageTurn: 0, totalDamage: 0, dmgBy: {}, best: { dmg: 0, stage: 1 }, demon: demonFor(0), over: false };
  return st;
}
const has = (st, id) => st.relics.includes(id);
const stageTurns = st => STAGE_TURNS + (has(st, 'glass') ? 1 : 0);

// st を渡すと、BANした札を外す
function poolFor(filter, st) { const ban = new Set((st && st.banned) || []); return Object.values(DEFS).filter(d => ['c', 'r', 'ruin', 'ex', 'nm'].includes(d.rar) && !d.noPool && d.ver <= GAME_VERSION && !ban.has(d.id) && filter(d)); }
// 賢者の石：壊れると次の段階に変わる（超越者は壊れると消える）
const STONE = { p8: 'p8b', p8b: 'p8c' };
let TRANSCEND_MUL = 1.5, CRACKED_MUL = 3; // 超越者が錬金結社に掛ける倍率・ひび割れた賢者の石の倍率（ボットで調整）
const CYCLE = { p1d: 'p1e', p1e: 'p1f', p1f: 'p1d' }; // 人形の最終形は3形態を循環する
const SIN_GOAL = 5; // 十字架：この数以降に破壊されたヤギがバフォメットになる
const fl1 = x => Math.floor(x * 10 + 1e-9) / 10; // 倍率の端数は小数第2位を切り捨て
const BAPH_CAP = 2 ** 24; // バフォメットの攻撃力の上限
const REBIRTH = 0.25; // バフォメットが仔ヤギに転生する確率
const STRAW_MAX = 5; // 藁人形が溜められる呪いの数
const KIT_MAX = 5; // 化け子狐が消滅するまでに溜める数
function weightedPick(rng, list, rareMul = 1) {
  const w = d => d.rar === 'c' ? 3 : d.rar === 'ruin' ? 2 : d.rar === 'ex' || d.rar === 'nm' ? 0.7 * rareMul : rareMul;
  let t = list.reduce((s, d) => s + w(d), 0), x = rng() * t;
  for (const d of list) { x -= w(d); if (x <= 0) return d.id; }
  return list[list.length - 1].id;
}
// レア・禁忌の出やすさ：星詠みの羅針盤×2、遺跡の地図×1.5、そのターンに出た占い師1枚につき×1.5
function rareMulOf(st) { return (has(st, 'compass') ? 2 : 1) * (has(st, 'chart') ? 1.5 : 1) * 1.5 ** (st.seers || 0) * (st.erin ? 2 : 1); }
function offerCards(st) {
  const n = (has(st, 'eye') ? 4 : 3) + (st.erin ? 1 : 0), out = [], all = poolFor(() => true, st), mul = rareMulOf(st);
  // 回遊魚：必ずレアを1枚入れる
  if (st.rareNext > 0) { const rp = all.filter(d => d.rar === 'r'); if (rp.length) out.push(pick(st.rng, rp).id); }
  // 凶星：必ず禁忌を1枚入れる
  if (st.exNext > 0) { const xp = all.filter(d => d.rar === 'ex' && !out.includes(d.id)); if (xp.length) out.push(pick(st.rng, xp).id); }
  while (out.length < n) { const id = weightedPick(st.rng, all, mul); if (!out.includes(id)) out.push(id); }
  return shuffle(st.rng, out);
}
// カード選択が終わったら、そのターン限りの効果を消す
function endPick(st) { st.seers = 0; st.erin = false; if (st.rareNext > 0) st.rareNext--; if (st.exNext > 0) st.exNext--; st.freeReroll = 0; }
function offerRelics(st) {
  const left = shuffle(st.rng, RELICS.filter(r => !st.relics.includes(r.id) && !(st.usedRelics || []).includes(r.id)));
  return left.slice(0, 3).map(r => r.id);
}
const ITEM_NAME = { remove: '除去', reroll: '再抽選', holy: '聖水' };
const randomItem = rng => ['remove', 'reroll', 'holy'][Math.floor(rng() * 3)];
function gainItem(st, kind, log, why) { st.items[kind] = (st.items[kind] || 0) + 1; log.push(`${why}：${ITEM_NAME[kind]}アイテムを獲得`); }
function useHoly(st) {
  if (!(st.items.holy > 0)) return 0;
  let n = 0; for (const c of st.deck) if (c.def === 'x1') { c.def = 'w0'; c.color = null; n++; }
  st.items.holy--; return n;
}

// 1ターン処理。盤面と演出用の情報を返す
// 青の合体先
const MERGE_MAP = {}; // 合体はなくした（青は捕食で育つ）
// 捕食者：1ターンに食べる数・次の札・変化に必要な数
const PRED = { b5: { cap: 99, diag: true }, b24: { cap: 3, mul: 2 }, b23: { cap: 2, next: 'b24', need: 4 }, b22: { cap: 1, next: 'b23', need: 3 }, b21: { cap: 1, next: 'b22', need: 2 } };
const PRED_ORDER = ['b24', 'b23', 'b22', 'b21', 'b5']; // 深海の主は最後に食べる
const STACK_MAX = 5; // 1つの束に重なるのは最大5枚（5枚そろうと合体する）
function playTurn(st) {
  const rng = st.rng, log = [];
  st.turn++; st.stageTurn++;
  for (let i = 0; i < st.demon.junk; i++) st.deck.push(inst('x1'));
  if (st.demon.junk) log.push(`${st.demon.name}が呪いの札を${st.demon.junk}枚混ぜた`);

  // 配置
  // 青は同じ名前どうしで1マスに重なる（コバンザメはどの青の束にも重なる）。重なってマスが空いた分は続けて引く
  const order = shuffle(rng, st.deck.slice());
  // 蒸気釜：ターンをまたいで同じマスに残る
  st.pots = st.pots || [];
  const potCellsAtStart = new Set(st.pots.map(p => p.cell));
  const free = shuffle(rng, [...Array(CELLS).keys()].filter(i => !potCellsAtStart.has(i)));
  const board = Array.from({ length: CELLS }, () => null);
  for (const p of st.pots) board[p.cell] = { c: p.c, dead: false, token: true, pot: true, add: 0, mul: 1, val: 0, tags: [] };
  const stackKey = b => { const k = b.stack.find(x => x.def !== 'b9'); return k ? k.def : null; };
  const canStack = c => false; // 重なる仕組みはなくした
  for (const c of order) {
    if (!free.length) break;
    let home = -1;
    if (canStack(c)) {
      const cand = board.map((b, i) => b && b.stack && b.stack.length < STACK_MAX && b.stack.every(canStack) ? i : -1).filter(i => i >= 0);
      if (c.def === 'b9') { if (cand.length) home = cand.sort((a, b) => board[b].stack.length - board[a].stack.length)[0]; }
      else home = cand.find(i => stackKey(board[i]) === c.def) ?? cand.find(i => stackKey(board[i]) === null) ?? -1;
    }
    if (home >= 0) { const b = board[home]; b.stack.push(c); if (b.c.def === 'b9' && c.def !== 'b9') b.c = c; }
    else board[free.pop()] = { c, stack: [c], dead: false, token: false, add: 0, mul: 1, val: 0, tags: [] };
    if (c.orig && c.disc > 0) c.disc--;
  }
  // 束の中身（重なっていない札は1枚）
  const cardsOf = b => b.stack || [b.c];
  const countIn = (b, def) => cardsOf(b).filter(x => x.def === def).length;
  const live = i => board[i] && !board[i].dead;
  const empties = () => board.map((b, i) => b ? -1 : i).filter(i => i >= 0);
  const D = i => DEFS[board[i].c.def];
  // 演出用の出来事（起きた順）。t: spawn/trans/hatch/up/color/kill/fail/rebirth/vanish
  const fx = [], snapC = c => ({ def: c.def, color: c.color, perm: c.perm, press: c.press ? c.press.slice() : undefined, stored: c.stored, kills: c.kills });

  // A0: 丑の刻参り：自分以外のランダムな2枚を、このターンだけ呪いの札に置き換える（元の札は山札に残る）
  for (let i = 0; i < CELLS; i++) {
    if (!live(i) || board[i].token || board[i].c.def !== 'k13') continue;
    for (let n = 0; n < 2; n++) {
      const t = board.map((b, j) => j).filter(j => j !== i && live(j) && !board[j].token && board[j].c.def !== 'x1' && board[j].c.def !== 'k13' && !(board[j].stack && board[j].stack.length > 1));
      if (!t.length) break;
      const j = pick(rng, t), from = snapC(board[j].c);
      board[j] = { c: inst('x1'), dead: false, token: true, cursed: true, add: 0, mul: 1, val: 0, tags: ['丑の刻参り'] };
      fx.push({ t: 'trans', cell: j, src: i, from, to: snapC(board[j].c) });
      log.push(`丑の刻参り：${DEFS[from.def].name}が呪いの札に変わった`);
    }
  }

  // A: 一時カード
  for (let i = 0; i < CELLS; i++) {
    if (!live(i) || board[i].token) continue;
    const fill = (cells, def, tag) => { for (const j of cells) { board[j] = { c: inst(def), dead: false, token: true, add: 0, mul: 1, val: 0, tags: [tag] }; fx.push({ t: 'spawn', cell: j, src: i, to: snapC(board[j].c) }); } return cells.length; };
    if (board[i].c.def === 'b2') { const n = fill(neighbors(i).filter(j => !board[j]), 'b_tok', 'しずく'); if (n) log.push(`${DEFS.b2.name}がしずくを${n}つ置いた`); }
    if (board[i].c.def === 'k12') { // 祟り巫女アミダレ：隣の空白マス2つに呪いの札を置く
      const e = shuffle(rng, neighbors(i).filter(j => !board[j])).slice(0, 2);
      for (const j of e) { board[j] = { c: inst('x1'), dead: false, token: true, cursed: true, add: 0, mul: 1, val: 0, tags: ['アミダレ'] }; fx.push({ t: 'spawn', cell: j, src: i, to: snapC(board[j].c) }); }
      if (e.length) log.push(`祟り巫女アミダレが呪いの札を${e.length}枚置いた`);
    }
    if (board[i].c.def === 'k17') { // 縛りの注連縄：隣の空白マス1つに呪いの札を置く
      const e = neighbors(i).filter(j => !board[j]);
      if (e.length) { const j = pick(rng, e); board[j] = { c: inst('x1'), dead: false, token: true, cursed: true, add: 0, mul: 1, val: 0, tags: ['注連縄'] }; fx.push({ t: 'spawn', cell: j, src: i, to: snapC(board[j].c) }); log.push('縛りの注連縄が呪いの札を置いた'); }
    }
    if (board[i].c.def === 'y12') { // 歯車職人：空白マスに歯車を2枚（蒸気釜の隣を優先）
      const nearPot = j => neighbors(j).some(k => board[k] && board[k].pot);
      const e = shuffle(rng, empties()).sort((a, b) => nearPot(b) - nearPot(a)).slice(0, 2);
      const n = fill(e, 'y_gear', '歯車'); if (n) log.push(`歯車職人が歯車を${n}枚置いた`);
    }
    if (board[i].c.def === 'b25') { const n = fill(empties(), 'b_pl', 'プランクトン'); if (n) log.push(`潮の大渦がプランクトンを${n}匹呼んだ`); }
    if (board[i].c.def === 'p14') { // 操り糸：隣で一番強い人形を、このターンだけ空白マスに複製する
      const dl = neighbors(i).filter(j => live(j) && !board[j].token && hasTag(board[j].c, '人形')).sort((a, b) => (DEFS[board[b].c.def].atk + board[b].c.perm) - (DEFS[board[a].c.def].atk + board[a].c.perm));
      for (const k of dl.slice(0, 2)) {
        const e = empties(); if (!e.length) break;
        const src = board[k].c, j = pick(rng, e), copy = Object.assign(inst(src.def), { perm: src.perm, stored: src.stored });
        board[j] = { c: copy, dead: false, token: true, add: 0, mul: 1, val: 0, tags: ['複製'] };
        fx.push({ t: 'spawn', cell: j, src: i, to: snapC(copy) });
        log.push(`操り糸が${DEFS[src.def].name}を複製した`); board[i].used = true;
      }
    }
    if (board[i].c.def === 'k5' && st.grave.length) {
      const e = empties();
      if (e.length) {
        const best = st.grave.slice().sort((a, b) => (DEFS[b.def].atk + b.perm) - (DEFS[a.def].atk + a.perm))[0];
        const j = pick(rng, e); const copy = Object.assign(inst(best.def), { perm: best.perm, color: best.color });
        board[j] = { c: copy, dead: false, token: true, add: 0, mul: 1, val: 0, tags: ['復活'] };
        fx.push({ t: 'spawn', rev: true, cell: j, src: i, to: snapC(copy) });
        log.push(`死霊術師が${DEFS[best.def].name}を復活させた`);
      }
    }
  }

  // A2: 蒸機工房（蒸気釜と圧力）
  const potIdx = () => board.map((b, j) => b && b.pot && !b.dead ? j : -1).filter(j => j >= 0);
  const dist = (a, b) => Math.abs(a % COLS - b % COLS) + Math.abs(Math.floor(a / COLS) - Math.floor(b / COLS));
  const nearestPot = i => potIdx().sort((a, b) => dist(i, a) - dist(i, b))[0];
  const press = (j, v, src, why) => { const from = snapC(board[j].c); board[j].c.press.push(v); board[j].tags.push('圧力+1'); fx.push({ t: 'trans', cell: j, src, from, to: snapC(board[j].c) }); if (why) log.push(why); };
  const makePot = i => { // 機械の隣の空白マス → ほかの空白マス → 機械以外の札と入れ替え（入れ替えた札は山札に残る）
    if (potIdx().length >= 2) return undefined;
    const busy = j => board[j] && (board[j].pot || hasTag(board[j].c, '機械'));
    let j = shuffle(rng, neighbors(i).filter(k => !board[k]))[0] ?? pick(rng, empties());
    if (j === undefined) { const t = shuffle(rng, board.map((b, k) => k).filter(k => k !== i && board[k] && !busy(k))).sort((a, b) => dist(i, a) - dist(i, b)); j = t[0]; }
    if (j === undefined) return undefined;
    const pc = inst('y_pot'); pc.press = [];
    board[j] = { c: pc, dead: false, token: true, pot: true, add: 0, mul: 1, val: 0, tags: ['出現'] };
    st.pots.push({ cell: j, c: pc }); fx.push({ t: 'spawn', cell: j, src: i, to: snapC(pc) }); log.push('蒸気釜が現れた');
    return j;
  };
  for (let i = 0; i < CELLS; i++) { // 機械：攻撃力を記録した圧力を積む
    if (!live(i) || board[i].pot || !hasTag(board[i].c, '機械')) continue;
    let j = neighbors(i).find(k => board[k] && board[k].pot);
    if (j === undefined) j = makePot(i) ?? nearestPot(i);
    if (j === undefined) continue;
    const v = (DEFS[board[i].c.def].atk + board[i].c.perm) * (board[i].c.def === 'y11' ? 2 : 1);
    press(j, v, i, `${DEFS[board[i].c.def].name}が圧力を積んだ（記録${v}）`);
  }
  const conds = board.filter((b, j) => live(j) && b.c.def === 'y_cond').length;
  for (let i = 0; i < CELLS; i++) {
    if (!live(i) || board[i].pot) continue; const d = board[i].c.def;
    if (d === 'y_gear') for (const j of neighbors(i)) if (board[j] && board[j].pot) press(j, 0, i);
    if (d === 'y14' && conds) { const j = nearestPot(i); if (j !== undefined) { for (let n = 0; n < conds; n++) press(j, 0, i); log.push(`発電機：伝導体${conds}枚で圧力+${conds}`); } }
    if (d === 'y15') for (const j of potIdx()) if (Math.floor(j / COLS) === Math.floor(i / COLS)) press(j, 0, i, '飛行船：同じ行の蒸気釜の圧力+1');
    if (d === 'y10') { const ps = potIdx(); for (const j of ps) press(j, 0, i); if (ps.length) log.push('機関長ギアハルト：蒸気釜すべての圧力+1'); }
  }
  const gearX2 = board.some((b, j) => live(j) && b.c.def === 'y10');

  // 破壊・変化の共通処理
  let turnKills = 0, baphNow = 0, transCount = 0, upCount = 0; const transformed = [];
  const removeFromDeck = c => { const k = st.deck.indexOf(c); if (k >= 0) st.deck.splice(k, 1); };
  const ravens = j => { for (const k of neighbors(j)) if (live(k) && board[k].c.def === 'k4') { board[k].c.perm += 3; board[k].tags.push('+3'); } };
  const UP = { p0: 'p1', p1: 'p1b', p1b: 'p1c', p1c: 'p1d' };
  // 紫の変化：元の札を破壊し、新しい札に置き換える
  const transform = (j, to, why, src) => {
    const old = board[j].c, nw = inst(to);
    if (CYCLE[old.def]) { nw.perm = old.perm + 10; board[j].tags.push('永続+10'); } // 最終形どうしの変化は永続加算を引き継ぐ
    if (STONE[old.def]) nw.perm = Math.max(0, DEFS[old.def].atk + old.perm - DEFS[to].atk); // 賢者の石は攻撃力をそのまま引き継ぐ
    fx.push({ t: why === '孵化' || to === 'p8c' ? 'hatch' : 'trans', cell: j, src: src ?? j, from: snapC(old), to: snapC(nw) });
    if (!board[j].token) { removeFromDeck(old); st.deck.push(nw); transformed.push(old); }
    if (UP[old.def] === to || STONE[old.def] === to) upCount++; // 段階が上がる変化（人形・賢者の石）
    board[j].c = nw; board[j].tags.push('変化'); turnKills++; transCount++; ravens(j);
    log.push(`${why}：${DEFS[old.def].name}を破壊して${DEFS[to].name}に置き換えた`);
  };

  // 放電中の札を元の札に戻す
  const recharge = (j, src) => {
    const c = board[j].c, from = snapC(c);
    c.def = c.orig; delete c.orig; delete c.disc;
    fx.push({ t: 'trans', post: src == null, cell: j, src: src ?? j, from, to: snapC(c) });
    board[j].tags.push('充電'); log.push(`${DEFS[c.def].name}が元に戻った`);
  };

  // B: 変化
  const evoBonus = i => neighbors(i).filter(j => live(j) && board[j].c.def === 'p4').length * 0.2 + neighbors(i).filter(j => live(j) && board[j].c.def === 'p3').length * 0.1 + (has(st, 'pot') ? 0.15 : 0);
  const done = new Set();
  for (let i = 0; i < CELLS; i++) {
    if (!live(i)) continue; const c = board[i].c;
    if (c.def === 'w1') for (const j of neighbors(i)) if (live(j) && board[j].c.def === 'x1') {
      const from = snapC(board[j].c); board[j].c.def = 'w0'; board[j].c.color = null; fx.push({ t: 'trans', cell: j, src: i, from, to: snapC(board[j].c) }); board[j].tags.push('浄化'); log.push('浄化の精が呪いの札を白ヤギに変えた');
    }
    if (c.def === 'k10') for (const j of neighbors(i)) if (live(j) && board[j].c.def === 'x1') { // 九尾の狐：隣の呪いの札を化け子狐に変える（破壊ではない）
      const from = snapC(board[j].c);
      if (board[j].token) { const nw = inst('k_kit'); st.deck.push(nw); board[j] = { c: nw, dead: false, token: false, add: 0, mul: 1, val: 0, tags: [] }; } // 丑の刻参り・注連縄の呪い：新しく山札に加える
      else { board[j].c.def = 'k_kit'; board[j].c.color = null; board[j].c.perm = 0; } // 山札の呪いの札：そのまま化け子狐になる
      fx.push({ t: 'trans', cell: j, src: i, from, to: snapC(board[j].c) }); board[j].tags.push('化け'); log.push('九尾の狐が呪いの札を化け子狐に変えた');
    }
    if (c.def === 'b6') for (const j of neighbors(i)) if (live(j) && board[j].c.def === 'x1') {
      const from = snapC(board[j].c); removeFromDeck(board[j].c); /* 呪いの札は山札から消える */ board[j] = { c: inst('b_pl'), dead: false, token: true, add: 0, mul: 1, val: 0, tags: ['浄化'] };
      fx.push({ t: 'trans', cell: j, src: i, from, to: snapC(board[j].c) }); log.push('浄めの泉が呪いの札をプランクトンに変えた');
    }
    if (c.def === 'b28') for (let j = 0; j < CELLS; j++) if (live(j) && board[j].c.def === 'x1') { // 引き潮
      const from = snapC(board[j].c); removeFromDeck(board[j].c); /* 呪いの札は山札から消える */ board[j] = { c: inst('b_pl'), dead: false, token: true, add: 0, mul: 1, val: 0, tags: ['引き潮'] };
      fx.push({ t: 'trans', cell: j, src: i, from, to: snapC(board[j].c) }); log.push('引き潮が呪いの札をプランクトンに変えた');
    }
    if (c.def === 'b26') for (const j of neighbors(i)) if (live(j) && DEFS[board[j].c.def].rar === 'base' && !hasTag(board[j].c, '獲物') && !board[j].prey) { // 満ち潮
      board[j].prey = true; board[j].tags.push('獲物'); fx.push({ t: 'up', cell: j, src: i }); log.push(`満ち潮が${DEFS[board[j].c.def].name}を獲物にした`);
    }
    const CONV = {};
    // 避雷針：隣の放電中の札をすぐ元に戻す
    if (c.def === 'y6') for (const j of neighbors(i)) if (live(j) && board[j].c.orig) recharge(j, i);
    if (CONV[c.def]) for (const j of neighbors(i)) if (live(j) && board[j].c.def === 'x1') {
      const from = snapC(board[j].c); board[j].c.def = CONV[c.def]; board[j].c.color = null; fx.push({ t: 'trans', cell: j, src: i, from, to: snapC(board[j].c) }); board[j].tags.push('浄化'); log.push(`${DEFS[c.def].name}が呪いの札を${DEFS[CONV[c.def]].name}に変えた`);
    }
    if (c.def === 'p20' && !board[i].token && !st.deck.some(x => x.def === 'p20b')) { // 糸切りのファントッチ：ミゼリコルドを出す（山札に1体まで）
      const e = empties();
      if (e.length) {
        const j = pick(rng, e), nw = inst('p20b'); st.deck.push(nw);
        board[j] = { c: nw, dead: false, token: false, add: 0, mul: 1, val: 0, tags: ['出現'] };
        fx.push({ t: 'spawn', keep: true, cell: j, src: i, to: snapC(nw) });
        log.push('糸切りのファントッチがミゼリコルドを放った');
      } else {
        const dl = neighbors(i).filter(j => live(j) && hasTag(board[j].c, '人形')).sort((a, b) => (DEFS[board[a].c.def].atk + board[a].c.perm) - (DEFS[board[b].c.def].atk + board[b].c.perm));
        if (dl.length) {
          const j = dl[0], tok = board[j].token;
          transform(j, 'p20b', '糸切りのファントッチ', i); board[j].c.perm = 0; done.add(j);
          if (tok) { st.deck.push(board[j].c); board[j].token = false; } // 複製から作ったミゼリコルドも山札に入れる
        } else log.push('糸切りのファントッチ：空きマスも隣の人形もなく不発');
      }
    }
    if (c.def === 'p12') for (const j of neighbors(i)) if (live(j) && board[j].c.def === 'x1') { transform(j, 'p1', '錬成釜', i); board[i].used = true; }
    if (c.def === 'p5') for (const j of neighbors(i)) if (live(j) && (UP[board[j].c.def] || CYCLE[board[j].c.def]) && !board[j].token) {
      transform(j, UP[board[j].c.def] || CYCLE[board[j].c.def], '賢者', i); done.add(j);
    }
  }
  for (let i = 0; i < CELLS; i++) {
    if (!live(i) || done.has(i)) continue; const c = board[i].c;
    if ((c.def === 'p1' || c.def === 'p1b' || c.def === 'p1c' || CYCLE[c.def]) && !board[i].token) {
      const p = ({ p1: 0.3, p1b: 0.2, p1c: 0.15 })[c.def] ?? 0.3;
      const fant = 0.1 * board.filter((o, k) => live(k) && o.c.def === 'p20').length; // 糸切りのファントッチ：人形の変化確率+10%
      if (rng() < p + 0.1 * c.fails + evoBonus(i) + fant) transform(i, UP[c.def] || CYCLE[c.def], '変化');
      else c.fails++;
    } else if (c.def === 'p8' || c.def === 'p8b' || c.def === 'p8c') {
      const self = { p8: 0.3, p8b: 0.25, p8c: 0.1 }[c.def] + (STONE[c.def] ? evoBonus(i) : 0);
      if (rng() < self) {
        if (STONE[c.def]) transform(i, STONE[c.def], c.def === 'p8' ? '賢者の石にひびが入った' : '石の中から次元が開いた');
        else { board[i].dead = true; turnKills++; board[i].tags.push('自壊'); fx.push({ t: 'kill', cell: i, src: i }); log.push('超越者は次元の向こうへ消えた'); }
      } else {
        const a = DEFS[c.def].atk;
        if (c.def === 'p8c') { // 超越者：錬金結社の札すべて（自分を含む）を永続×1.5
          board.forEach((o, j) => { if (live(j) && !o.token && DEFS[o.c.def].fac === '錬金結社アルケミス') { const b2 = DEFS[o.c.def].atk; o.c.perm = Math.round((b2 + o.c.perm) * TRANSCEND_MUL) - b2; o.tags.push('永続×' + TRANSCEND_MUL); } });
          fx.push({ t: 'up', cell: i, src: i });
        } else {
          const m = c.def === 'p8' ? 2 : CRACKED_MUL;
          c.perm = Math.round((a + c.perm) * m) - a; board[i].tags.push('永続×' + m); fx.push({ t: 'up', cell: i, src: i });
        }
        log.push(`${DEFS[c.def].name}が輝いた（攻撃力${a + c.perm}）`);
      }
    } else if (c.def === 'p2') {
      if (rng() < 0.5 + evoBonus(i)) {
        transform(i, pick(rng, poolFor(d => d.rar === 'r', st)).id, '孵化');
      } else { board[i].dead = true; turnKills++; board[i].tags.push('自壊'); fx.push({ t: 'fail', cell: i, src: i }); log.push('キメラの卵は孵らず自壊した'); }
    } else if (c.def === 'b3') { // 大海蛇：盤面の獲物すべてを永続+3。自分は獲物1匹につき+4（捕食の前に数える）
      const t = board.map((_, j) => j).filter(j => live(j) && (hasTag(board[j].c, '獲物') || board[j].prey));
      for (const j of t) { board[j].c.perm += 3; board[j].tags.push('永続+3'); fx.push({ t: 'up', cell: j, src: i }); }
      board[i].preyCnt = t.length;
      if (t.length) log.push(`大海蛇が獲物${t.length}匹を育てた`);
    }
  }

  // コバンザメ：隣に捕食者がいれば消滅し、その捕食者の攻撃力に自分の攻撃力を永続で足す（一番上位の捕食者へ）
  for (let i = 0; i < CELLS; i++) {
    if (!live(i) || board[i].c.def !== 'b9') continue;
    const host = neighbors(i).filter(j => live(j) && PRED[board[j].c.def]).sort((x, y) => PRED_ORDER.indexOf(board[x].c.def) - PRED_ORDER.indexOf(board[y].c.def))[0];
    if (host === undefined) continue;
    const me = board[i].c, g = DEFS.b9.atk + me.perm;
    if (!board[i].token) removeFromDeck(me);
    board[i].dead = true; board[i].tags.push('消滅'); fx.push({ t: 'vanish', cell: i, src: i });
    if (!board[host].token) board[host].c.perm += g; board[host].tags.push('永続+' + g); fx.push({ t: 'up', cell: host, src: i });
    log.push(`コバンザメが${DEFS[board[host].c.def].name}にくっついて消滅した（永続+${g}）`);
  }
  // B2: 捕食（上位の捕食者から先に食べる。食べられた獲物は破壊の数に数えない）
  const isPrey = j => live(j) && (hasTag(board[j].c, '獲物') || board[j].prey);
  const mikos = board.filter((b, k) => live(k) && b.c.def === 'b4').length;
  const ate = {}; let eatenTotal = 0;
  const preyAtk = j => board[j].c.def === 'b27' ? 4 : DEFS[board[j].c.def].atk + board[j].c.perm;
  for (const pd of PRED_ORDER) for (let i = 0; i < CELLS; i++) {
    if (!live(i) || board[i].c.def !== pd) continue;
    const P = PRED[pd], c = board[i].c, a = DEFS[pd].atk;
    const cand = neighbors(i, P.diag).filter(isPrey).sort((x, y) => preyAtk(y) - preyAtk(x));
    let n = 0;
    for (const j of cand.slice(0, P.cap + mikos)) {
      const g = preyAtk(j) * (P.mul || 1);
      if (board[j].c.def === 'b27') { board[j].bites = (board[j].bites ?? 3) - 1; board[j].tags.push('食べられた'); fx.push({ t: 'chip', cell: j, src: i }); }
      if (board[j].c.def !== 'b27' || board[j].bites <= 0) { board[j].dead = true; board[j].eaten = true; board[j].tags.push('捕食された'); fx.push({ t: 'kill', cell: j, src: i }); }
      c.perm += g; eatenTotal++;
      if (!board[i].token) c.eat = (c.eat || 0) + 1;
      n++;
    }
    if (pd === 'b5' && eatenTotal) { const m = fl1(1.2 ** eatenTotal); c.perm = Math.round((a + c.perm) * m) - a; board[i].tags.push(`永続×${m}`); }
    if (n || pd === 'b5' && eatenTotal) { board[i].tags.push(`捕食${n}`); log.push(`${DEFS[pd].name}が獲物を${n}匹食べた（攻撃力${a + c.perm}）`); ate[i] = n; }
  }

  // C: 破壊
  const angelAt = new Set(); for (let i = 0; i < CELLS; i++) if (live(i) && board[i].c.def === 'w2') neighbors(i).forEach(j => angelAt.add(j));
  // 聖女アリア：このターン盤面の白は破壊されない
  if (board.some((b, i) => live(i) && b.c.def === 'w10')) for (let i = 0; i < CELLS; i++) if (live(i) && isColor(board[i].c, 'W')) angelAt.add(i);
  const potSafe = new Set(board.map((b, i) => b && b.pot ? i : -1).filter(i => i >= 0)); // 蒸気釜は破壊されない
  potSafe.forEach(i => angelAt.add(i));
  let burnSum = 0; // 灰竜ヴァルカン：このターン燃えた札の攻撃力の合計
  const onBoard = def => board.some((b, k) => live(k) && b.c.def === def);
  let cur = -1; // 今処理している札（破壊の原因）
  let lastAtk = 0; // 直前に破壊した札の攻撃力
  const usedDog = new Set();
  const redSafe = j => board[j].c.def === 'r7' && cur >= 0 && board[cur] && isColor(board[cur].c, 'R'); // 蒼炎の騎士は赤の札に破壊されない
  const kill = (j, why, noSub) => {
    if (redSafe(j)) { lastAtk = 0; return j; }
    // 墓守の犬：隣の冥府の札の身代わりになる（1度だけ）
    if (DEFS[board[j].c.def].fac === '冥府' && board[j].c.def !== 'k21' && !board[j].token) {
      const dog = neighbors(j).find(k => live(k) && board[k].c.def === 'k21' && !usedDog.has(k) && !angelAt.has(k));
      if (dog !== undefined) { usedDog.add(dog); log.push(`墓守の犬が${DEFS[board[j].c.def].name}の身代わりになった`); j = dog; }
    }
    // 冥王モルグ：隣の骸骨が身代わりになる
    if (board[j].c.def === 'k20') {
      const sk = neighbors(j).find(k => live(k) && board[k].c.def === 'k0' && !angelAt.has(k));
      if (sk !== undefined) { log.push('骸骨が冥王モルグの身代わりになった'); j = sk; }
    }
    if (!noSub && board[j].c.def !== 'w0' && onBoard('w7')) {
      const g = board.findIndex((b, k) => k !== j && live(k) && b.c.def === 'w0');
      if (g >= 0) { log.push(`贖罪の祭壇：白ヤギが${DEFS[board[j].c.def].name}の身代わりになった`); j = g; }
    }
    const bj = board[j];
    if (STONE[bj.c.def] && !(bj.stack && bj.stack.length > 1)) { // 賢者の石は壊されると次の段階に変わる
      lastAtk = DEFS[bj.c.def].atk + bj.c.perm; transform(j, STONE[bj.c.def], `${why}が${DEFS[bj.c.def].name}を砕いた`, cur); return j;
    }
    let victim = bj.c;
    if (bj.stack && bj.stack.length > 1) { // 束は1枚だけ壊れる
      victim = bj.stack.pop(); turnKills++; bj.tags.push('1枚破壊'); fx.push({ t: 'chip', cell: j, src: cur });
      if (victim.def === 'r9') { const a = DEFS.r9.atk; st.grave.push(Object.assign({}, victim)); victim.perm = (a + victim.perm) * 2 - a; }
      else if (victim.def === 'r13') { removeFromDeck(victim); st.grave.push(victim); st.deck.push(inst('r9')); log.push('灰の卵から不死鳥が生まれた'); }
      else if (victim.def !== 'k_baph') { removeFromDeck(victim); st.grave.push(victim); }
      st.destroyed++;
    } else { bj.dead = true; turnKills++; bj.tags.push('破壊'); fx.push({ t: 'kill', cell: j, src: cur }); }
    lastAtk = DEFS[victim.def].atk + victim.perm;
    log.push(`${why}が${DEFS[victim.def].name}を破壊`);
    ravens(j);
    const dd = victim.def;
    if (hasTag(victim, 'ヤギ') && dd !== 'k_baph' && !board[j].token) { // 十字架：バフォメットの破壊では増えない
      if (dd === 'w0' && onBoard('k9')) { st.deck.push(inst('k_goat')); log.push('黒山羊の儀式：黒ヤギが生まれた'); }
      if (has(st, 'cross')) {
        st.sin++; board[j].tags.push('十字架+1');
        if (st.sin >= SIN_GOAL) { const nb = inst('k_baph'); nb.perm = victim.perm; st.deck.push(nb); baphNow++; log.push(`十字架：${DEFS[dd].name}がバフォメットとして山札に戻った`); }
      }
    }
    return j;
  };
  for (let i = 0; i < CELLS; i++) {
    if (!live(i)) continue; const c = board[i].c; cur = i;
    if (c.def === 'r4') {
      const nb = neighbors(i).filter(j => live(j) && !angelAt.has(j) && !redSafe(j));
      const byWeak = (a, b) => (board[b].c.def === 'x1') - (board[a].c.def === 'x1') || (DEFS[board[a].c.def].atk + board[a].c.perm) - (DEFS[board[b].c.def].atk + board[b].c.perm);
      const others = nb.filter(j => !isColor(board[j].c, 'R')).sort(byWeak), reds = nb.filter(j => isColor(board[j].c, 'R')).sort(byWeak);
      const tgt = others[0] ?? reds[0];
      if (tgt !== undefined) { kill(tgt, DEFS.r4.name); burnSum += lastAtk; const g = Math.max(1, lastAtk); c.perm += g; board[i].tags.push('永続+' + g); }
    }
    if (c.def === 'r12') { // 灰竜ヴァルカン：隣の札を1枚燃やす（お邪魔→赤以外の弱い札→弱い赤）
      const nb = neighbors(i).filter(j => live(j) && !angelAt.has(j) && !redSafe(j));
      const byWeak = (a, b) => (board[b].c.def === 'x1') - (board[a].c.def === 'x1') || (DEFS[board[a].c.def].atk + board[a].c.perm) - (DEFS[board[b].c.def].atk + board[b].c.perm);
      const tgt = nb.filter(j => !isColor(board[j].c, 'R')).sort(byWeak)[0] ?? nb.filter(j => isColor(board[j].c, 'R')).sort(byWeak)[0];
      if (tgt !== undefined) { kill(tgt, DEFS.r12.name); burnSum += lastAtk; }
    }
    const prot = j => live(j) && !angelAt.has(j) && j !== i;
    const atkOf = j => DEFS[board[j].c.def].atk + board[j].c.perm;
    if (c.def === 'k6') {
      const t = neighbors(i).filter(prot).sort((a, b) => (board[b].c.def === 'x1') - (board[a].c.def === 'x1') || atkOf(a) - atkOf(b));
      if (t.length) { kill(t[0], '処刑人'); c.perm += 1; }
    }
    if (c.def === 'k7') {
      const t = neighbors(i).filter(prot);
      t.forEach(j => { if (live(j)) { kill(j, '死神'); board[i].add += lastAtk; } });
    }
    if (c.def === 'r8') for (const j of neighbors(i)) if (live(j) && hasTag(board[j].c, '呪い') && !angelAt.has(j)) {
      kill(j, '焼却炉', true); burnSum += lastAtk;
      for (const k of neighbors(i)) if (live(k) && !board[k].token && isColor(board[k].c, 'R')) { board[k].c.perm += 3; board[k].tags.push('永続+3'); }
    }
    if (c.def === 'y6') for (const j of neighbors(i)) if (live(j) && hasTag(board[j].c, '呪い') && !angelAt.has(j)) { kill(j, '避雷針', true); log[log.length - 1] = '避雷針が呪いの札を吸い取った'; board[i].absorb = (board[i].absorb || 0) + 1; }
    if (c.def === 'k15') { // 藁人形：隣の呪いの札をすべて吸い取る（最大5枚分まで溜まる）
      let n = 0;
      for (const j of neighbors(i)) {
        if ((c.stored || 0) >= STRAW_MAX) break;
        if (!live(j) || !hasTag(board[j].c, '呪い') || board[j].c.def === 'k15' || angelAt.has(j)) continue;
        kill(j, '藁人形', true); log[log.length - 1] = '藁人形が呪いの札を吸い取った'; c.stored = (c.stored || 0) + 1; c.perm += 3; n++;
      }
      if (n) board[i].tags.push('永続+' + 3 * n, '呪い' + c.stored);
    }
    if (c.def === 'k18') {
      let n = 0; for (let j = 0; j < CELLS; j++) if (live(j) && hasTag(board[j].c, '呪い') && !angelAt.has(j)) { kill(j, '呪詛返しの鏡', true); n++; }
      if (n) { board[i].add += Math.ceil(st.demon.maxHp * 0.03 * n); board[i].tags.push(`呪詛返し${n}枚`); board[i].used = true; }
    }
    if (c.def === 'p20b') { // ミゼリコルド：隣で一番強い魂の人形を仕留める
      const t = neighbors(i).filter(j => prot(j) && board[j].c.def === 'p1d').sort((a, b) => atkOf(b) - atkOf(a));
      if (t.length) {
        const j = t[0], tok = board[j].token;
        kill(j, 'ミゼリコルド', true);
        const a = DEFS.p20b.atk; c.perm = Math.round((a + c.perm + lastAtk) * 1.3) - a; c.kills = (c.kills || 0) + 1;
        board[i].tags.push(`仕留めた${c.kills}体目`, '永続×1.3');
        fx.push({ t: 'up', cell: i, src: i });
        if (!tok) { st.deck.push(inst('p1')); log.push('仕留められた魂の人形は泥人形として山札に戻った'); }
        log.push(`ミゼリコルドが魂の人形を仕留めた（${c.kills}体目・攻撃力${a + c.perm}）`);
      }
    }
    if (c.def === 'p1f') { // 獣の人形：隣の泥・鉄・金の人形だけを食べる
      const t = neighbors(i).filter(j => prot(j) && ['p1', 'p1b', 'p1c'].includes(board[j].c.def)).sort((a, b) => atkOf(a) - atkOf(b));
      if (t.length) { kill(t[0], '獣の人形', true); c.perm += lastAtk; }
    }
    if (c.def === 'r6') { // 隕石：お邪魔、次に攻撃力の低い札を狙う
      const t = board.map((_, j) => j).filter(j => prot(j) && !redSafe(j)).sort((a, b) => (board[b].c.def === 'x1') - (board[a].c.def === 'x1') || atkOf(a) - atkOf(b));
      if (t.length) kill(t[0], '隕石');
      board[i].used = true;
    }
    if (c.def === 'p6') {
      const t = neighbors(i).filter(j => prot(j) && board[j].c.def !== 'x1');
      if (t.length) { kill(pick(rng, t), '生贄の儀式'); const g = lastAtk * 2; c.perm += g; board[i].tags.push('永続+' + g); }
    }
    if (c.def === 'p7') {
      const t = neighbors(i).filter(j => prot(j) && (board[j].c.def === 'x1' || DEFS[board[j].c.def].rar === 'ruin'));
      for (const j of t) if (live(j)) { kill(j, '溶解液', true); board[i].used = true; }
    }
    if (c.def === 'n3') {
      const t = neighbors(i).filter(j => prot(j) && DEFS[board[j].c.def].rar === 'base');
      if (t.length) kill(pick(rng, t), '掃除屋', true);
    }
    if (c.def === 'n1' || c.def === 'n2') {
      const t = neighbors(i).filter(j => live(j) && !angelAt.has(j) && DEFS[board[j].c.def].rar === 'ruin');
      if (t.length) {
        const j = t[0], col = DEFS[board[j].c.def].color; kill(j, DEFS[c.def].name, true);
        if (c.def === 'n1') { const rp = poolFor(d => d.rar === 'r' && d.color === col, st), r = pick(rng, rp.length ? rp : poolFor(d => d.rar === 'r' && d.color === col)); st.deck.push(inst(r.id)); log.push(`探検家が${r.name}を見つけた`); }
        else gainItem(st, randomItem(rng), log, '発掘家');
      }
    }
  }

  // C2: 冥王モルグ：破壊された札1枚につき、このターンだけ空白マスに骸骨を出す
  for (let i = 0; i < CELLS; i++) if (live(i) && board[i].c.def === 'k20' && turnKills) {
    let n = 0;
    for (const j of shuffle(rng, empties()).slice(0, turnKills)) { board[j] = { c: inst('k0'), dead: false, token: true, add: 0, mul: 1, val: 0, tags: ['冥王'] }; fx.push({ t: 'spawn', rev: true, cell: j, src: i, to: snapC(board[j].c) }); n++; }
    if (n) log.push(`冥王モルグが骸骨を${n}体呼び出した`);
  }

  // D: 得点
  // 盤面の青すべて（束の中の札も1枚ずつ）
  const deadNow = turnKills;
  const reds = board.filter((b, i) => live(i) && colorOf(b.c) === 'R').length;
  let giantDone = false;
  const school = board.filter((b, i) => live(i) && b.c.def === 'b20').length;
  const dolls = board.map((b, i) => i).filter(i => live(i) && hasTag(board[i].c, '人形'));
  // 盤面の呪いの数：呪いの札＋藁人形に溜まった呪い＋化け子狐
  // 呪いの数：呪いタグの札1枚につき1つ。藁人形は1＋溜めた数
  const curses = board.reduce((n, b, i) => n + (live(i) && hasTag(b.c, '呪い') ? (b.c.def === 'k15' ? 1 + Math.min(STRAW_MAX, b.c.stored || 0) : 1) : 0), 0);
  const realCurses = curses - board.filter((b, i) => live(i) && b.c.def === 'k_kit').length; // 化け子狐が溜める数（化け子狐を除く）
  const kinds = new Set(board.filter((b, i) => live(i) && !b.pot && b.c.def !== 'x1').map(b => colorOf(b.c))).size;
  const guarded = board.filter((b, i) => live(i) && !b.pot && angelAt.has(i)).length;
  let amidare = false, aria = false;
  const dbl = (b, why) => { const a = DEFS[b.c.def].atk; b.c.perm = (a + b.c.perm) * 2 - a; b.tags.push('永続×2'); log.push(`${DEFS[b.c.def].name}${why}（攻撃力${a + b.c.perm}）`); };
  for (let i = 0; i < CELLS; i++) {
    if (!live(i)) continue; const b = board[i];
    if (b.c.def === 'r7') {
      const reds = neighbors(i).filter(j => live(j) && isColor(board[j].c, 'R')).length;
      if (reds >= 2) {
        const a = DEFS.r7.atk, now = a + b.c.perm, next = Math.max(now + 1, Math.round(now * 1.5));
        b.c.perm = next - a; b.tags.push('永続×1.5'); log.push(`${DEFS.r7.name}が燃え上がった（攻撃力${next}）`);
      } else if (b.c.perm) { b.c.perm = 0; b.tags.push('リセット'); log.push(DEFS.r7.name + 'の火が消えた（攻撃力1）'); }
    }
    if (b.c.def === 'w5') { // 虹の聖杯：上下左右の隣の色の種類で永続の倍率（2色×1.3・3色×1.6・4色×2）
      const nb = neighbors(i).filter(j => live(j) && board[j].c.def !== 'x1');
      const set = new Set(nb.filter(j => board[j].c.def !== 'w4').map(j => colorOf(board[j].c)));
      const kinds = set.size + nb.filter(j => board[j].c.def === 'w4').length; // ユニコーンは、まだない色1つとして数える
      const m = { 2: 1.3, 3: 1.6 }[kinds] || (kinds >= 4 ? 2 : 0);
      if (m) {
        const a = DEFS.w5.atk, now = a + b.c.perm, next = Math.max(now + 1, Math.round(now * m));
        b.c.perm = next - a; b.tags.push(`${Math.min(kinds, 4)}色・永続×${m}`); log.push(`虹の聖杯が${Math.min(kinds, 4)}色に輝いた（攻撃力${next}）`);
      }
    }
    if (b.c.def === 'k_goat' && !b.token) board.forEach((o, j) => { if (live(j) && !o.token && hasTag(o.c, 'ヤギ')) { o.c.perm += 2; o.tags.push('永続+2'); } });
    if (b.c.def === 'k_baph') b.add += Math.min(2 ** Math.max(0, st.sin), BAPH_CAP) - 1;
    if (b.c.def === 'p1d') b.add += 5 * dolls.length;
    if (b.c.def === 'r5' && !giantDone && reds >= 8) { giantDone = true; board.forEach((o, j) => { if (live(j) && colorOf(o.c) === 'R') { o.mul *= 1.5; o.tags.push('業火×1.5'); } }); }
    if (b.c.def === 'p1e') neighbors(i).forEach(j => { if (live(j)) { board[j].mul *= 1.5; board[j].tags.push('水晶×1.5'); } });
    if ((b.c.def === 'p9' || b.c.def === 'p10') && dolls.length) for (const j of dolls) {
      if (b.c.def === 'p9') board[j].add += 3 * dolls.length; else board[j].mul *= dolls.length;
    }
    if (b.c.def === 'p9' && dolls.length) for (const j of dolls) if (!board[j].token) { board[j].c.perm += dolls.length; board[j].tags.push('永続+' + dolls.length); }
    if (b.c.def === 'k8') { b.add += 2 * st.destroyed * (has(st, 'key') ? 2 : 1); if (deadNow) { b.mul *= 2; b.tags.push('屍×2'); } }
    if (b.c.def === 'k16') b.add += 4 * curses;
    if (b.c.def === 'b20') b.add += 2 * school;
    if (b.c.def === 'k19' && curses >= 5 && !b.token) { const a = DEFS.k19.atk; b.c.perm = Math.round((a + b.c.perm) * 1.3) - a; b.tags.push('永続×1.3'); log.push(`祟り神が荒ぶった（攻撃力${a + b.c.perm}）`); }
    if (b.c.def === 'w11') b.add += 5 * guarded;
    if (b.c.def === 'r10' && !b.token) { const a = DEFS.r10.atk; b.c.perm += 2 * reds; if (reds >= 8) { b.c.perm = Math.round((a + b.c.perm) * 1.3) - a; b.tags.push('永続×1.3'); } b.tags.push('永続+' + 2 * reds); log.push(`炎帝イグナスが燃え盛った（攻撃力${a + b.c.perm}）`); }
    if (b.c.def === 'p15' && transCount && !b.token) { b.c.perm += 3 * transCount; b.tags.push(`変化${transCount}回・永続+${3 * transCount}`); }
    if (b.c.def === 'k20' && deadNow && !b.token) { b.c.perm += 5 * deadNow; b.tags.push('永続+' + 5 * deadNow); }
    if (b.c.def === 'b3' && b.preyCnt) b.add += 4 * b.preyCnt;
    if (b.c.def === 'w10' && guarded && !aria) { aria = true; board.forEach((o, j) => { if (live(j) && isColor(o.c, 'W')) { o.add += 2 * guarded; o.tags.push('聖女+' + 2 * guarded); } }); }
    if (b.c.def === 'w12' && kinds && !b.token) { const a = DEFS.w12.atk, m = fl1(1.1 ** kinds); b.c.perm = Math.round((a + b.c.perm) * m) - a; b.tags.push(`${kinds}色 永続×${m}`); }
    if (b.c.def === 'k22' && !b.token) { const g = board.filter((o, j) => live(j) && hasTag(o.c, 'ヤギ')).length; if (g) { const a = DEFS.k22.atk, m = fl1(1.1 ** g); b.c.perm = Math.round((a + b.c.perm) * m) - a; b.tags.push(`ヤギ${g}匹 永続×${m}`); } }
    if (b.c.def === 'k12' && curses && !amidare) { amidare = true; const m = fl1(1.2 ** curses); board.forEach((o, j) => { if (live(j) && isColor(o.c, 'K')) { o.mul *= m; o.tags.push(`祟り×${m}`); } }); }
    if (b.c.def === 'w14' && kinds >= 5) board.forEach((o, j) => { if (live(j) && o.c.def !== 'x1') { o.add += 5; o.tags.push('妖精の輪+5'); } });
  }
  const destroyedCount = st.destroyed * (has(st, 'key') ? 2 : 1);
  const grow = (b, n) => { if (!b.token && n) for (const x of cardsOf(b)) x.perm += n; };
  const goatsNow = board.filter((b, i) => live(i) && hasTag(b.c, 'ヤギ')).length;
  for (let i = 0; i < CELLS; i++) {
    if (!live(i)) continue; const b = board[i], c = b.c, col = colorOf(c);
    if (c.def === 'r1') neighbors(i).forEach(j => { if (live(j) && isColor(board[j].c, 'R')) grow(board[j], 1); });
    if (c.def === 'r11') neighbors(i).forEach(j => { if (live(j) && isColor(board[j].c, 'R')) grow(board[j], 2); });
    if (c.def === 'w13') neighbors(i).forEach(j => { if (live(j) && board[j].c.def !== 'x1' && !isColor(board[j].c, 'W')) grow(board[j], 2); });
    if (c.def === 'p16' && transCount) { const g = 2 * (transCount - upCount) + 5 * upCount; grow(b, g); b.tags.push('永続+' + g); }
    if (c.def === 'r5') board.forEach((o, j) => { if (live(j) && colorOf(o.c) === 'R') grow(o, 1); });
    if (c.def === 'w6') grow(b, goatsNow);
    if (c.def === 'k_kit' && !b.token) { // 化け子狐：盤面の呪い（化け子狐を除く）1つにつき溜まり、自分と九尾の狐が育つ
      const n = Math.min(KIT_MAX - (c.stored || 0), realCurses);
      if (n > 0) {
        c.stored = (c.stored || 0) + n; grow(b, 3 * n); b.tags.push('永続+' + 3 * n, '溜め' + c.stored);
        board.forEach((o, j) => { if (live(j) && o.c.def === 'k10' && !o.token) { grow(o, 5 * n); o.tags.push('永続+' + 5 * n); fx.push({ t: 'up', cell: j, src: i }); } });
        log.push(`化け子狐が呪いを${n}つ溜めた（${c.stored} / ${KIT_MAX}）`);
      }
    }
    if (c.def === 'k1') b.add += destroyedCount;
    if (has(st, 'em' + col)) grow(b, 1);
    if (c.def === 'k11') b.add += Math.ceil(st.demon.maxHp * 0.01);
    if (c.def === 'p13') b.add += Math.ceil(st.demon.hp * 0.04);
    if (c.def === 'w9') b.add += Math.ceil(st.demon.maxHp * 0.01 * goatsNow);
    if (c.def === 'r2' && neighbors(i).filter(j => live(j) && isColor(board[j].c, 'R')).length >= 2) b.mul *= 2;
  }
  // 連鎖
  const diag = board.some((b, i) => live(i) && b.c.def === 'y4');
  const seen = new Set(); const chains = [], overload = [];
  const isNode = i => live(i) && !board[i].pot && (isYellow(board[i].c) || board[i].c.def === 'w4');
  const col = i => i % COLS;
  const hawkAt = i => live(i) && board[i].c.def === 'y8';
  // つながる先：ふつうは上下左右（雷雲で斜めも）。落雷は周り8マス。稲妻の鷹は同じ列の黄すべてとつながる
  const links = x => {
    const out = new Set(neighbors(x, diag || board[x].c.def === 'y9'));
    for (const j of neighbors(x, true)) if (live(j) && board[j].c.def === 'y9') out.add(j);
    for (let j = col(x); j < CELLS; j += COLS) if (j !== x && (hawkAt(x) || hawkAt(j)) && live(j) && isYellow(board[j].c)) out.add(j);
    return out;
  };
  for (let i = 0; i < CELLS; i++) {
    if (!isNode(i) || seen.has(i)) continue;
    const g = [], q = [i]; seen.add(i);
    while (q.length) { const x = q.pop(); g.push(x); for (const j of links(x)) if (isNode(j) && !seen.has(j)) { seen.add(j); q.push(j); } }
    if (!g.some(x => isYellow(board[x].c))) continue;
    for (const x of g.slice()) if (board[x].c.def === 'y1') for (const j of neighbors(x)) if (live(j) && colorOf(board[j].c) === 'B' && !g.includes(j)) g.push(j);
    chains.push(g);
  }
  for (const g of chains) {
    const yel = g.filter(x => isYellow(board[x].c)).length;
    const step = g.length - 1 + g.filter(x => board[x].c.def === 'y3').length + 2 * g.filter(x => board[x].c.def === 'y7').length + (has(st, 'coil') ? 1 : 0);
    const m = ladder(step);
    const charge = g.reduce((s2, x) => s2 + (board[x].absorb || 0), 0); // 避雷針が吸い取った呪いの数
    if (charge) for (const x of g) if (isYellow(board[x].c) && !board[x].token) { board[x].c.perm += charge; board[x].tags.push('永続+' + charge); }
    if (g.length >= OVERLOAD_FROM) for (const x of g) if (isYellow(board[x].c) && board[x].c.def !== 'y_cond' && board[x].c.def !== 'y7' && rng() < (g.length - OVERLOAD_FROM + 1) * OVERLOAD_RATE) overload.push(x);
    for (const x of g) { board[x].mul *= m; if (m > 1) board[x].tags.push('連鎖×' + m); if (board[x].c.def === 'y2') board[x].add += yel * 2; if (board[x].c.def === 'y5') board[x].add += 2 ** yel - 1; }
  }
  const charm = onBoard('k14');
  const maxPress = Math.max(0, ...board.filter(b => b && b.pot).map(b => b.c.press.length));
  for (let i = 0; i < CELLS; i++) {
    if (!live(i)) continue; const b = board[i];
    if (b.pot) { // 蒸気釜：圧力5つで放出
      if (b.c.press.length >= 5) { const sum = b.c.press.reduce((s2, v) => s2 + v, 0); b.val = sum * 5 * (gearX2 ? 2 : 1); b.released = true; b.tags.push(`放出（記録${sum}×5${gearX2 ? '×2' : ''}）`); log.push(`蒸気釜が放出した（${b.val}）`); }
      else b.val = 0;
      continue;
    }
    if (b.c.def === 'y13' && maxPress < 3) { b.val = 0; b.tags.push('圧力不足'); continue; }
    if (b.c.def === 'x1') { b.val = (has(st, 'bell') ? 3 : charm ? 1 : 0) + (has(st, 'curse') ? Math.ceil(st.demon.maxHp * 0.01) : 0); continue; }
    if (b.c.def === 'w3') continue;
    if (b.c.def === 'y_cond') { b.val = 0; continue; }
    b.base = cardsOf(b).reduce((n, x) => n + (x.def === 'y_cond' ? 0 : DEFS[x.def].atk + x.perm), 0);
    b.mul = fl1(b.mul);
    b.val = Math.max(0, Math.round((b.base + b.add) * b.mul));
    if (has(st, 'fang') && b.val >= 10) b.val = Math.round(b.val * 1.5);
  }
  for (let i = 0; i < CELLS; i++) if (live(i) && board[i].c.def === 'w3') {
    board[i].val = Math.max(0, ...neighbors(i).filter(j => live(j) && board[j].c.def !== 'w3').map(j => board[j].val));
  }
  const total = board.reduce((s, b, i) => s + (live(i) ? b.val : 0), 0);
  // 結果画面用：札ごとの与ダメージの累計と、1ターンの最高ダメージ
  st.dmgBy = st.dmgBy || {};
  for (let i = 0; i < CELLS; i++) if (live(i) && board[i].val > 0) { const k = board[i].c.def; st.dmgBy[k] = (st.dmgBy[k] || 0) + board[i].val; }
  if (!st.best || total > st.best.dmg) st.best = { dmg: total, stage: st.stage + 1 };

  // E: 後処理
  st.seers = board.reduce((n, b, i) => n + (live(i) ? countIn(b, 'p3') : 0), 0); // 占い師：このターンのカード選択でレアが出やすい
  for (const old of transformed) { st.grave.push(old); st.destroyed++; }
  for (let i = 0; i < CELLS; i++) {
    const b = board[i]; if (!b) continue; const c = b.c;
    if (b.dead) {
      if (b.token) continue;
      if (b.eaten) { removeFromDeck(c); continue; } // 食べられた獲物は山札から消滅（破壊の数に数えない）
      st.destroyed++;
      if (c.def === 'r9') { // 不死鳥：山札に残ったまま攻撃力2倍
        st.grave.push(Object.assign({}, c));
        const a = DEFS.r9.atk; c.perm = (a + c.perm) * 2 - a; b.tags.push('復活'); fx.push({ t: 'rebirth', post: true, cell: i, src: i });
        log.push(`不死鳥が灰から蘇った（攻撃力${a + c.perm}）`);
      } else if (c.def === 'r12') { // 灰竜ヴァルカン：このターン燃えた札の攻撃力を永続で得て山札に戻る
        st.grave.push(Object.assign({}, c)); c.perm += burnSum; b.tags.push('復活'); fx.push({ t: 'rebirth', post: true, cell: i, src: i });
        log.push(`灰竜ヴァルカンが灰から蘇った（永続+${burnSum}）`);
      } else if (c.def === 'r13') { // 灰の卵：破壊されると不死鳥に変わる
        removeFromDeck(c); st.grave.push(c); const nw = inst('r9'); nw.perm = 0; st.deck.push(nw);
        b.tags.push('孵化'); fx.push({ t: 'rebirth', post: true, cell: i, src: i }); log.push('灰の卵から不死鳥が生まれた');
      } else if (c.def === 'k_baph') { // バフォメット：破壊されたら山札から消える（十字架は増えない）
        removeFromDeck(c); st.grave.push(c); log.push('バフォメットは消えた');
        if (rng() < REBIRTH) { st.deck.push(inst('w15')); log.push('バフォメットが仔ヤギに転生した'); }
      } else { removeFromDeck(c); st.grave.push(c); }
      continue;
    }
    if (b.token) continue;
    const d = DEFS[c.def];
    if (d.rar === 'ruin') {
      const rare = has(st, 'chart') && rng() < 0.5;
      const pool = poolFor(x => x.color === d.color && x.rar === (rare ? 'r' : 'c'), st);
      const add = pick(rng, pool.length ? pool : poolFor(x => x.color === d.color && x.rar === (rare ? 'r' : 'c')));
      st.deck.push(inst(add.id)); log.push(`${d.name}が${add.name}を山札に加えた`);
    }
    if (b.stack ? b.stack.some(x => x.def === 'b10') : c.def === 'b10') { // 回遊魚：自壊して次のカード選択にレアを呼ぶ
      for (const x of cardsOf(b).filter(x => x.def === 'b10')) { removeFromDeck(x); st.grave.push(x); st.destroyed++; st.rareNext = (st.rareNext || 0) + 1; if (b.stack) b.stack.splice(b.stack.indexOf(x), 1); }
      if (!b.stack || !b.stack.length) { b.tags.push('自壊'); fx.push({ t: 'kill', post: true, cell: i, src: i }); }
      else { if (!b.stack.includes(b.c)) b.c = b.stack[0]; fx.push({ t: 'chip', post: true, cell: i, src: i }); }
      log.push('回遊魚が自壊した：次のカード選択にレアが入る');
      if (!b.stack || !b.stack.length) continue;
    }
    if (c.def === 'k2') { removeFromDeck(c); st.grave.push(c); st.destroyed++; st.deck.push(inst('k0'), inst('k0')); b.tags.push('自壊'); fx.push({ t: 'kill', post: true, cell: i, src: i }); log.push('腐肉の塊が自壊して骸骨2枚になった'); }
    if (c.def === 'p20b' && (c.kills || 0) >= 5) { // ミゼリコルド：5体仕留めたら、攻撃のあと自壊する
      removeFromDeck(c); st.grave.push(c); st.destroyed++; b.tags.push('自壊'); fx.push({ t: 'kill', post: true, cell: i, src: i });
      log.push('ミゼリコルドは5体を仕留め、役目を終えて自壊した'); continue;
    }
    if (c.def === 'p11') { st.deck.push(inst('p1')); log.push('土くれ職人が泥人形を作った'); }
    if (c.def === 'k14') { st.deck.push(inst('x1'), inst('x1')); log.push('呪符：山札に呪いの札を2枚加えた'); b.used = true; }
    if (c.def === 'p18') { st.freeReroll = (st.freeReroll || 0) + 1; log.push(DEFS.p18.name + '：次のカード選択の再抽選+1'); }
    if (c.def === 'y9' || c.def === 'p19') { // 落雷・凶星：自壊する
      removeFromDeck(c); st.grave.push(c); st.destroyed++; b.tags.push('自壊'); fx.push({ t: 'kill', post: true, cell: i, src: i });
      if (c.def === 'p19') { st.exNext = (st.exNext || 0) + 1; log.push('凶星が自壊した：次のカード選択に禁忌が入る'); } else log.push('落雷は自壊した');
      continue;
    }
    if (c.def === 'b0') { // タイニーフィッシュ：3回出ても食べられなかったら小魚に育つ
      c.seen = (c.seen || 0) + 1;
      if (c.seen >= 3) { const from = snapC(c); c.def = 'b21'; delete c.seen; fx.push({ t: 'trans', post: true, cell: i, src: i, from, to: snapC(c) }); b.tags.push('成長'); log.push('タイニーフィッシュが小魚に育った'); continue; }
    }
    if (c.def === 'p17') st.erin = true; // 星詠みの魔女エリン：次のカード選択に効く
    if (c.def === 'k22') { const g = board.filter((o, j) => live(j) && hasTag(o.c, 'ヤギ')).length, n = Math.floor(g / 3); if (n) { st.sin += n; b.tags.push('十字架+' + n); log.push(`黒山羊の司祭エド：ヤギ${g}匹で十字架+${n}`); } }
    if (c.def === 'k_baph') { // バフォメット：攻撃したら自壊して山札から消える（十字架は増えない）
      removeFromDeck(c); st.grave.push(c); st.destroyed++; b.tags.push('自壊'); fx.push({ t: 'kill', post: true, cell: i, src: i });
      log.push('バフォメットは役目を終えて消えた');
      if (rng() < REBIRTH) { st.deck.push(inst('w15')); log.push('バフォメットが仔ヤギに転生した'); }
      continue;
    }
    if (c.def === 'w15') { // 仔ヤギ：2回出ると白ヤギに育つ
      c.seen = (c.seen || 0) + 1;
      if (c.seen >= 2) { const from = snapC(c); c.def = 'w0'; delete c.seen; fx.push({ t: 'trans', post: true, cell: i, src: i, from, to: snapC(c) }); b.tags.push('成長'); log.push('仔ヤギが白ヤギに育った'); continue; }
    }
    if ((c.def === 'r3' || c.def === 'k3') && rng() < 0.5) {
      gainItem(st, 'remove', log, d.name);
      if (rng() < 0.3) { removeFromDeck(c); st.grave.push(c); st.destroyed++; b.tags.push('自壊'); fx.push({ t: 'kill', post: true, cell: i, src: i }); log.push(`${d.name}は役目を終えて消えた`); continue; }
    }
    if (c.def === 'p3' && rng() < 0.25) gainItem(st, 'reroll', log, '占い師');
    if (c.def === 'w8') {
      if (rng() < 0.25) gainItem(st, 'holy', log, '巡礼者');
      if (rng() < 0.2) { // 巡礼者が堕ちて黒ヤギになる（変化なので破壊数に数える）
        const from = snapC(c), nw = inst('k_goat'); removeFromDeck(c); st.deck.push(nw); st.grave.push(c); st.destroyed++;
        b.c = nw; fx.push({ t: 'trans', post: true, cell: i, src: i, from, to: snapC(nw) }); b.tags.push('堕落'); log.push('巡礼者が堕ちて黒ヤギになった');
        continue;
      }
    }
    if (DEFS[c.def].sd && b.used && !(b.stack && b.stack.length > 1)) { // 自壊：効果が出た札は山札から消える（破壊の数に数える）
      removeFromDeck(c); st.grave.push(c); st.destroyed++; b.tags.push('自壊'); fx.push({ t: 'kill', post: true, cell: i, src: i });
      log.push(`${DEFS[c.def].name}は自壊した`); continue;
    }
    if (c.def === 'x1') { removeFromDeck(c); b.tags.push('消滅'); fx.push({ t: 'vanish', post: true, cell: i, src: i }); }
    if (c.def === 'k_kit' && (c.stored || 0) >= KIT_MAX) { removeFromDeck(c); b.tags.push('消滅'); fx.push({ t: 'vanish', post: true, cell: i, src: i }); log.push('化け子狐は呪いを溜めきって消えた'); }
  }

  // 成長：捕食者が決まった数を食べたら、次の札に変化する（攻撃力は引き継ぐ。変化なので破壊の数に数える）
  for (let i = 0; i < CELLS; i++) {
    const b = board[i]; if (!live(i) || b.token) continue;
    const c = b.c, P = PRED[c.def]; if (!P || !P.next || (c.eat || 0) < P.need) continue;
    const from = snapC(c), nw = inst(P.next);
    nw.perm = Math.max(0, DEFS[c.def].atk + c.perm - DEFS[P.next].atk);
    removeFromDeck(c); st.deck.push(nw); st.grave.push(c); st.destroyed++;
    b.c = nw; b.stack = [nw]; b.tags.push('成長'); fx.push({ t: 'hatch', post: true, cell: i, src: i, from, to: snapC(nw) });
    log.push(`${DEFS[from.def].name}が${DEFS[nw.def].name}に変化した`);
  }
  // 放電中のまま2回出た札は元に戻る
  for (let i = 0; i < CELLS; i++) { const b = board[i]; if (b && !b.dead && !b.token && b.c.orig && !(b.c.disc > 0)) recharge(i); }
  // 過負荷：放電中（伝導体）になる。元の札と永続の攻撃力は残る
  for (const x of overload) {
    const b = board[x], c = b.c; if (b.dead || b.token) continue;
    const from = snapC(c); c.orig = c.def; c.def = 'y_cond'; c.disc = DISCHARGE;
    fx.push({ t: 'trans', post: true, cell: x, src: x, from, to: snapC(c) });
    b.tags.push('過負荷'); log.push(`${DEFS[c.orig].name}が過負荷で放電した`);
  }
  // 放出した蒸気釜は消える
  for (const p of st.pots.slice()) { const b = board[p.cell]; if (b && b.released) { st.pots.splice(st.pots.indexOf(p), 1); b.tags.push('消滅'); fx.push({ t: 'vanish', post: true, cell: p.cell, src: p.cell }); } }
  const baph = baphNow > 0 && !st.baphBorn;
  if (baphNow) st.baphBorn = true;
  st.demon.hp = Math.max(0, st.demon.hp - total);
  st.totalDamage += total;
  const killed = st.demon.hp <= 0;
  const lost = !killed && st.stageTurn >= stageTurns(st);
  if (lost) st.over = true;
  return { board, total, log, killed, lost, baph, fx };
}
// レリックを選ぶ。宝の地図は使い切り（アイテムを得てレリック欄には残らない）
function takeRelic(st, id) {
  const r = RELICS.find(x => x.id === id);
  if (r && r.once) {
    st.usedRelics = (st.usedRelics || []).concat(id);
    if (id === 'map') for (const k of ['remove', 'reroll', 'holy']) st.items[k] = (st.items[k] || 0) + 1;
  } else st.relics.push(id);
}
function nextDemon(st) { st.stage++; st.stageTurn = 0; st.demon = demonFor(st.stage); st.banUsed = false; }
// BAN：悪魔1体につき1回。BANした札は候補・遺跡・探検家・キメラの卵から外れる
function banCard(st, id) { if (st.banUsed) return false; st.banned = (st.banned || []).concat(id); st.banUsed = true; return true; }
// 選別の天秤：カード選択の代わりに山札から1枚除去する（アイテムは使わない）
function purgeCard(st, uid) { const k = st.deck.findIndex(c => c.uid === uid); if (k < 0) return false; st.deck.splice(k, 1); return true; }
function addCard(st, id) { st.deck.push(inst(id)); }
function removeCard(st, uid) { const k = st.deck.findIndex(c => c.uid === uid); if (k >= 0 && st.items.remove > 0) { st.deck.splice(k, 1); st.items.remove--; return true; } return false; }

if (typeof module !== 'undefined' && module.exports) module.exports = { PRED, takeRelic, GAME_VERSION, setMul: (t, c) => { TRANSCEND_MUL = t; CRACKED_MUL = c; }, poolFor, endPick, rareMulOf, banCard, purgeCard, isYellow, SIN_GOAL, useHoly, DEFS, RELICS, newGame, playTurn, nextDemon, addCard, offerCards, offerRelics, removeCard, colorOf, demonFor, stageTurns };
