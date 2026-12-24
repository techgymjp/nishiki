import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../js/config.js';
import { makeRound, makeRng, isChampion, fryTrait, field, clues, points, autumnTub, sumiField, traitsOf, TRAITS } from '../js/blueprint.js';

const rounds = Array.from({ length: 400 }, (_, i) => makeRound(i * 7919 + 1));
const sankeRounds = Array.from({ length: 300 }, (_, i) => makeRound(i * 104729 + 3, { sanke: true }));

test('毎回12匹で、名魚は決めた数だけいる', () => {
  for (const r of rounds) {
    assert.equal(r.length, CONFIG.fryCount);
    assert.equal(r.filter(isChampion).length, CONFIG.champions);
  }
});

test('同じ種からは同じ12匹ができる', () => {
  assert.deepEqual(makeRound(42), makeRound(42));
});

// 稚魚の姿に出ている値だけを、見誤り sigma つきで読んで上位3匹を選ぶ
function hitRate(keys, sigma, list = rounds) {
  const rng = makeRng(5);
  const gauss = () => Math.sqrt(-2 * Math.log(rng() + 1e-9)) * Math.cos(6.2832 * rng());
  let hits = 0;
  for (const r of list) {
    hits += r
      .map((bp) => ({ bp, s: Math.min(1, ...(keys || traitsOf(bp)).map((k) => fryTrait(bp, k) + sigma * gauss())) }))
      .sort((a, b) => b.s - a.s).slice(0, CONFIG.keepMax)
      .filter((x) => isChampion(x.bp)).length;
  }
  return hits / (list.length * CONFIG.champions);
}

test('見る力が上がるほど的中率が上がる（運だけにならない）', () => {
  const luck = CONFIG.keepMax / CONFIG.fryCount;
  const one = TRAITS.map((k) => hitRate([k], 0.1));
  const novice = hitRate(TRAITS, 0.3), expert = hitRate(TRAITS, 0.1), perfect = hitRate(TRAITS, 0);
  console.log({ luck, one, novice, expert, perfect });
  for (const o of one) assert.ok(o > luck + 0.03 && o < 0.65, '1か所だけ見ても少し有利、でも足りない');
  assert.ok(novice > luck + 0.15);
  assert.ok(expert > novice + 0.1);
  assert.equal(perfect, 1);
});

// 真上から見える範囲で、体を前・中・後に分けた赤の割合
function redByThird(bp, lo = -0.4, hi = 0.4) {
  return [0.08, 0.37, 0.66].map((from) => {
    let n = 0, red = 0;
    for (let u = from; u < from + 0.28; u += 0.02)
      for (let v = lo; v <= hi; v += 0.05) { n++; if (field(bp, u, v) > 0) red++; }
    return red / n;
  });
}

test('配置の欠点は、描かれる模様そのものに出ている', () => {
  for (const bp of rounds.flat()) {
    const [f, m, r] = redByThird(bp);
    if (!bp.layoutFault) assert.ok(Math.min(f, m, r) > 0.08, `整った模様が途切れた ${[f, m, r]}`);
    if (bp.layoutFault === 'front') assert.ok(r < 0.03 && f > 0.2);
    if (bp.layoutFault === 'rear') assert.ok(f < 0.03 && r > 0.2);
    if (bp.layoutFault === 'few') assert.ok(f + m + r < 0.45);
  }
});

test('答え合わせの丸は必ずあり、赤と境目の丸は模様の上に乗る', () => {
  for (const bp of rounds.flat()) {
    const c = clues(bp);
    assert.equal(c.length, isChampion(bp) ? 3 : bp.faults.length);
    for (const p of c) {
      assert.ok(p.text);
      if (p.key === 'red') assert.ok(field(bp, p.u, p.v) > 0);
      if (p.key === 'edge') assert.ok(Math.abs(field(bp, p.u, p.v)) < 0.03);
    }
  }
});

test('秋の桶は、何を残していても12匹・名魚3匹になる', () => {
  rounds.slice(0, 100).forEach((r, i) => {
    const pool = makeRound(i + 5000, { nearMisses: 6 }), c = r.filter(isChampion), x = r.filter((b) => !isChampion(b));
    for (const own of [[c[0]], [x[0]], [...c], [c[0], x[0]], [c[0], c[1], x[0]], x.slice(0, 3)]) {
      const tub = autumnTub(own, pool);
      assert.equal(tub.length, CONFIG.fryCount);
      assert.equal(new Set(tub).size, CONFIG.fryCount);
      assert.equal(tub.filter(isChampion).length, CONFIG.champions);
    }
  });
});

test('品評会で、欠点のある鯉が名魚に勝つことはない', () => {
  const all = [...rounds, ...sankeRounds].flat();
  const worst = Math.min(...all.filter(isChampion).map(points)), best = Math.max(...all.filter((b) => !isChampion(b)).map(points));
  assert.ok(worst > best, `${worst} > ${best}`);
});


test('三色の池：名魚は3匹で、黒を見落とすと当てにくくなる', () => {
  for (const r of sankeRounds) assert.equal(r.filter(isChampion).length, CONFIG.champions);
  const share = sankeRounds.flat().filter((b) => b.variety === 'sanke').length / sankeRounds.flat().length;
  assert.ok(share > 0.4 && share < 0.7);
  const blind = hitRate(TRAITS, 0.1, sankeRounds), seeing = hitRate(null, 0.1, sankeRounds);
  console.log({ blind, seeing });
  assert.ok(seeing > 0.95 && blind < seeing - 0.08);
  // 見誤りのない人でも、黒を見なければ取りこぼす。黒も見れば必ず当たる
  const sharp = hitRate(TRAITS, 0, sankeRounds);
  assert.ok(sharp > 0.5 && sharp < 0.8, `黒を見ない的中率 ${sharp}`);
  assert.equal(hitRate(null, 0, sankeRounds), 1);
});

test('大正三色：影は体に必ず出て、頭には出ない。欠点なら細かく散る', () => {
  for (const bp of sankeRounds.slice(0, 60).flat().filter((b) => b.variety === 'sanke')) {
    let n = 0;
    for (let u = 0; u < 1; u += 0.01) for (let v = -0.4; v <= 0.4; v += 0.04) {
      if (sumiField(bp, u, v) > 0) { n++; assert.ok(u >= 0.2); }
    }
    assert.ok(n > 5, `影が見えない ${n}`);
    const c = clues(bp).find((q) => q.key === 'sumi');
    if (isChampion(bp) || bp.faults.includes('sumi')) assert.ok(c && sumiField(bp, c.u, c.v) > -0.03);
  }
});

test('答え合わせの丸どうしは重ならない', () => {
  for (const bp of [...rounds.slice(0, 80), ...sankeRounds.slice(0, 80)].flat()) {
    const c = clues(bp);
    for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) {
      const d = Math.hypot(c[i].u - c[j].u, (c[i].v - c[j].v) * 0.4);
      assert.ok(d > 0.08, `${c[i].key} と ${c[j].key} が近い ${d.toFixed(2)}`);
    }
  }
});
