import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../js/config.js';
import { makeRound, makeRng, isChampion, fryTrait, field, clues, points, autumnTub, TRAITS } from '../js/blueprint.js';

const rounds = Array.from({ length: 400 }, (_, i) => makeRound(i * 7919 + 1));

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
function hitRate(keys, sigma) {
  const rng = makeRng(5);
  const gauss = () => Math.sqrt(-2 * Math.log(rng() + 1e-9)) * Math.cos(6.2832 * rng());
  let hits = 0;
  for (const r of rounds) {
    hits += r
      .map((bp) => ({ bp, s: Math.min(1, ...keys.map((k) => fryTrait(bp, k) + sigma * gauss())) }))
      .sort((a, b) => b.s - a.s).slice(0, CONFIG.keepMax)
      .filter((x) => isChampion(x.bp)).length;
  }
  return hits / (rounds.length * CONFIG.champions);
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
  const all = rounds.flat();
  const worst = Math.min(...all.filter(isChampion).map(points)), best = Math.max(...all.filter((b) => !isChampion(b)).map(points));
  assert.ok(worst > best, `${worst} > ${best}`);
});
