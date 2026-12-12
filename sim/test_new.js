// 新しい札の動作確認
const E = require(require('path').join(__dirname, '../engine.js'));
const { DEFS, newGame, playTurn, addCard, offerCards, endPick, poolFor } = E;
const NEW = ['r11','r13','b20','b21','b25','b3','b4','b9','b2','b6','b5','b26','b27','b28','y8','y9','p14','p16','p18','p19','k13','k14','k15','k16','k18','k19','k21','w11','w13','w14','w15','p20'];
let bad = 0;
const seenTags = {};
for (const id of NEW.concat(['p8c'])) {
  for (let seed = 1; seed <= 40; seed++) {
    const st = newGame(seed);
    st.deck = [];
    const mates = { y8: ['y0','y0','y1'], y9: ['y0','y0','y2'], p14: ['p1','p1b','p9'], p16: ['p1','p5','p0'], k15: ['x1','x1'], k16: ['x1','x1','k14'], k18: ['x1','x1'], k19: ['k14','k13','x1','x1','x1'], k21: ['k0','k1','r6','k7'], r13: ['r6','r4','k7'], w11: ['w2','w2'], w14: ['r0','b0','y0','p0','k0'], b21: ['b0','b0','b20'], b25: ['b21','b23'], b3: ['b21','r0'], b4: ['b21','b0','b0'], b9: ['b21','b0'], b2: ['b21'], b6: ['x1','x1','b21'], b5: ['b0','b21','b27','b2'], b26: ['b21','r0','y0'], b27: ['b21','b22'], b28: ['b21','x1','x1'], k19: ['k14','k13','x1','x1','x1','k14'], r11: ['r0','r0'], w13: ['r0','b0'], p8c: ['p2','p6','p13','p12','p1'], p20: ['p1d','p1d','p1d','p1','k15','p14'] }[id] || ['r0','b0'];
    for (const m of mates) addCard(st, m);
    for (let k = 0; k < 3; k++) addCard(st, id);
    for (let t = 0; t < 12; t++) {
      st.demon.hp = 1e12; st.demon.maxHp = 1e12; st.stageTurn = 0;
      let res;
      try { res = playTurn(st); } catch (e) { console.log('ERROR', id, seed, e.stack.split('\n').slice(0,3).join(' / ')); bad++; break; }
      if (!Number.isFinite(res.total)) { console.log('NaN', id, seed); bad++; break; }
      for (const b of res.board) if (b) for (const tg of b.tags) (seenTags[id] ||= new Set()).add(tg);
      for (const l of res.log) (seenTags[id] ||= new Set()).add(l.replace(/[0-9]+/g, '#').slice(0, 30));
      if (id === 'p18') { if (!(st.freeReroll > 0)) { console.log('p18 freeReroll missing', seed); bad++; } endPick(st); }
      if (id === 'p19' && st.exNext > 0) { const o = offerCards(st); if (!o.some(x => DEFS[x].rar === 'ex')) { console.log('p19 no ex', o); bad++; } endPick(st); }
    }
  }
}
console.log('errors:', bad);
for (const k of ['b21','b5','b26','b27','b28','b25','b6','b3']) console.log(k, [...(seenTags[k]||[])].slice(0, 14).join(' | '));
// v1の候補に出る札
const pool = poolFor(() => true);
console.log('pool size', pool.length, 'new in pool', NEW.filter(id => pool.some(d => d.id === id)).length);
