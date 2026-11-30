// グリッドグリモワール：ボットで自動プレイしてバランスを見る
// 使い方: node sim.js [engine.jsのパス] [回数] [超越者の倍率] [ひび割れの倍率]
const path = require('path');
const file = path.resolve(process.argv[2] || path.join(__dirname, '../engine.js'));
const N = +(process.argv[3] || 1000);
const E = require(file);
if (E.setMul && process.argv[4]) E.setMul(+process.argv[4], +(process.argv[5] || 3));
const { DEFS, newGame, playTurn, nextDemon, addCard, offerCards, offerRelics, endPick, colorOf } = E;
const RW = { ex: 4, nm: 4, r: 3, c: 2, ruin: 1.5 };

// type: 色1文字（その色を集める）/ 'P-alc'（紫の錬金結社寄り）/ 'any'（強そうな札）
function bot(type, seed) {
  const st = newGame(seed);
  let guard = 0, stoneSeen = 0, maxTurn = 0;
  while (!st.over && guard++ < 400) {
    const res = playTurn(st);
    if (res.board.some(b => b && b.c.def === 'p8c')) stoneSeen++;
    maxTurn = Math.max(maxTurn, res.total);
    if (res.lost) break;
    const offers = offerCards(st);
    let best = null, bs = 0;
    for (const id of offers) {
      const d = DEFS[id];
      let sc = RW[d.rar] || 1;
      if (type === 'any') sc += 0;
      else if (type === 'P-alc') sc *= d.color === 'P' ? (d.fac === '錬金結社' ? 3 : 1.5) : 0.3;
      else sc *= d.color === type ? 3 : d.color === 'W' || d.color === 'N' ? 0.6 : 0.2;
      if (sc > bs) { bs = sc; best = id; }
    }
    if (best && (bs >= 1.5 || st.deck.length < 20)) addCard(st, best);
    endPick(st);
    if (res.killed) { const r = offerRelics(st); if (r.length) st.relics.push(r[0]); nextDemon(st); }
  }
  return { stage: st.stage, stone: stoneSeen, maxTurn };
}
const types = (process.env.TYPES || 'R,B,Y,P,K,W,P-alc,any').split(',');
const out = {};
for (const t of types) {
  let s = 0, s2 = [], stone = 0, big = 0;
  for (let i = 0; i < N; i++) { const r = bot(t, 1000 + i * 7919); s += r.stage; s2.push(r.stage); stone += r.stone > 0; big = Math.max(big, r.stage); }
  s2.sort((a, b) => a - b);
  out[t] = { 平均: +(s / N).toFixed(2), 中央: s2[N >> 1], 上位10: s2[Math.floor(N * 0.9)], 最高: big, 超越者が出たラン: +(stone / N * 100).toFixed(1) + '%' };
}
console.log(path.basename(file), process.argv[4] ? `超越者×${process.argv[4]} ひび割れ×${process.argv[5] || 3}` : '');
console.table(out);
