// 1匹ごとの設計図。稚魚の姿も大人の姿も、ここで決めた値だけから作る。
import { CONFIG } from './config.js';

export const TRAITS = ['body', 'red', 'edge', 'layout'];
// 大正三色は、黒（墨）のまとまりも見る
export const traitsOf = (bp) => (bp.variety === 'sanke' ? [...TRAITS, 'sumi'] : TRAITS);

export function makeRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const between = (rng, [a, b]) => a + (b - a) * rng();
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

function shuffle(rng, list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// 模様の配置。u: 口先0→尾の付け根1、v: 背の中央0→腹±1（真上から見えるのは±0.5まで）
function makePatches(rng, layoutFault) {
  const side = rng() < 0.5 ? -1 : 1;
  const patch = (u, v, ru, rv) => ({ u, v, ru, rv });
  if (layoutFault === 'few') {
    return [patch(lerp(0.4, 0.66, rng()), side * 0.12, 0.062, 0.2)];
  }
  if (layoutFault === 'front' || layoutFault === 'rear') {
    const at = layoutFault === 'front' ? [0.13, 0.33] : [0.65, 0.86];
    return at.map((u, i) => patch(u, side * (i ? -0.08 : 0.08), 0.11, 0.42));
  }
  if (layoutFault === 'side') {
    return [0.16, 0.42, 0.7].map((u) =>
      patch(u + (rng() - 0.5) * 0.05, side * 0.4, 0.1, 0.25));
  }
  // 整った配置：頭から尾の手前まで、ほぼ等間隔の段模様
  const n = 3 + Math.floor(rng() * 2);
  const step = 0.7 / (n - 1);
  return Array.from({ length: n }, (_, i) => patch(
    0.13 + step * i + (rng() - 0.5) * 0.035,
    side * (i % 2 ? -1 : 1) * lerp(0.03, 0.13, rng()),
    step * lerp(0.31, 0.38, rng()),
    lerp(0.34, 0.46, rng()) * (i === 0 ? 0.75 : 1),
  ));
}

// 大正三色の黒。頭には出さず、肩から尾へ置く。良い子は数個にまとまり、惜しい子は細かく散る
function makeSumi(rng, good) {
  const side = rng() < 0.5 ? -1 : 1, n = good ? 4 : 20;
  return Array.from({ length: n }, (_, i) => (good
    ? { u: 0.32 + 0.17 * i + (rng() - 0.5) * 0.05, v: side * (i % 2 ? -1 : 1) * lerp(0.1, 0.25, rng()), ru: lerp(0.036, 0.055, rng()), rv: lerp(0.12, 0.18, rng()) }
    : { u: lerp(0.26, 0.92, rng()), v: lerp(-0.4, 0.4, rng()), ru: lerp(0.014, 0.022, rng()), rv: lerp(0.04, 0.06, rng()) }));
}

// 黒の散り方だけが惜しい子。ほかは名魚と並ぶ
export const isSpeckled = (bp) => bp.faults.length === 1 && bp.faults[0] === 'sumi';

function makeBlueprint(rng, faults, variety = 'kohaku') {
  const range = !faults.length ? CONFIG.championRange : isSpeckled({ faults }) ? CONFIG.speckledRange : CONFIG.okRange;
  const bp = { seed: Math.floor(rng() * 1e9), variety, faults, layoutFault: null };
  for (const k of traitsOf(bp)) {
    bp[k] = between(rng, faults.includes(k) ? CONFIG.faultRange : range);
  }
  if (faults.includes('layout')) {
    bp.layoutFault = ['front', 'rear', 'side', 'few'][Math.floor(rng() * 4)];
  }
  bp.bendSide = rng() < 0.5 ? -1 : 1;
  bp.bendAt = lerp(0.36, 0.52, rng());      // 背が曲がる位置（全長比）
  bp.patches = makePatches(rng, bp.layoutFault);
  if (variety === 'sanke') bp.sumiPatches = makeSumi(rng, !faults.includes('sumi'));
  return bp;
}

export const isChampion = (bp) => traitsOf(bp).every((k) => bp[k] >= CONFIG.championFloor);

// 模様は悪いほうに引っぱられる。欠点のある鯉が名魚を上回らないようにするため
const pattern = (bp) => {
  const l = bp.variety === 'sanke' ? [bp.edge, bp.layout, bp.sumi] : [bp.edge, bp.layout];
  return 0.7 * Math.min(...l) + 0.3 * Math.max(...l);
};

// 品評会の3つの基準
export function scores(bp) {
  const pt = (x) => Math.round(40 + 60 * x);
  return { s_body: pt(bp.body), s_color: pt(bp.red), s_pattern: pt(pattern(bp)) };
}
export const points = (bp) => Object.values(scores(bp)).reduce((a, b) => a + b, 0);
export const total = (bp) => bp.body + bp.red + pattern(bp);

// 2回目の桶。残した中の名魚と合わせて、いつも champions 匹になるよう新しい鯉を足す
export function autumnTub(own, pool) {
  const champs = pool.filter(isChampion), others = pool.filter((b) => !isChampion(b));
  const rest = [...others.filter(isSpeckled), ...others.filter((b) => !isSpeckled(b))]; // 黒だけ惜しい子は、秋にも必ず入れる
  const add = CONFIG.champions - own.filter(isChampion).length;
  return [...own, ...champs.slice(0, add), ...rest.slice(0, CONFIG.fryCount - own.length - add)];
}

export function makeRound(seed, { count = CONFIG.fryCount, champions = CONFIG.champions, nearMisses = CONFIG.nearMisses, sanke = false } = {}) {
  const rng = makeRng(seed);
  // 欠点が特定の1種類に偏ると、1か所だけ見れば当たってしまう。順に配って散らす。
  const decks = { kohaku: [], sanke: [] };
  const draw = (variety) => {
    const deck = decks[variety];
    if (!deck.length) deck.push(...shuffle(rng, traitsOf({ variety })));
    return deck.pop();
  };
  const plans = [];
  for (let i = 0; i < count; i++) {
    const speckled = sanke && i >= champions && i < champions + Math.min(CONFIG.speckled, nearMisses);
    const variety = sanke && (rng() < CONFIG.sankeRate || speckled) ? 'sanke' : 'kohaku';
    let faults = [];
    if (i >= champions) faults = [speckled ? 'sumi' : draw(variety)];
    if (i >= champions + nearMisses) {
      let b = draw(variety);
      while (b === faults[0]) b = draw(variety);
      faults.push(b);
    }
    plans.push({ faults, variety });
  }
  return shuffle(rng, plans).map((p) => makeBlueprint(rng, p.faults, p.variety));
}

// 稚魚の姿に出る素質。clue が小さいほど全員が平均に近づき、見分けにくい。
export const fryTrait = (bp, k) => clamp(0.6 + (bp[k] - 0.6) * CONFIG.clue, 0, 1);

// ---- 模様の場 ----
function hash(x, y, s) {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function noise(x, y, s) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const f = (t) => t * t * (3 - 2 * t);
  const fx = f(x - xi), fy = f(y - yi);
  return lerp(
    lerp(hash(xi, yi, s), hash(xi + 1, yi, s), fx),
    lerp(hash(xi, yi + 1, s), hash(xi + 1, yi + 1, s), fx), fy) - 0.5;
}

export const V_SCALE = 0.4; // vの1が、uでいうといくつの長さか

// 模様の境目までの距離（正なら赤の内側）。稚魚と大人は同じ場を読み、境目のぼかし方だけが違う。
export function field(bp, u, v) {
  if (Math.abs(v) > 0.8) return (0.72 - Math.abs(v)) * V_SCALE; // 腹は必ず白
  const s = bp.seed & 0xffff;
  const wu = u + noise(u * 9, v * 4, s) * 0.075 + noise(u * 24, v * 10, s + 7) * 0.022;
  const wv = v + noise(u * 8, v * 4, s + 3) * 0.17 + noise(u * 22, v * 10, s + 9) * 0.05;
  let best = -1;
  for (const p of bp.patches) {
    const q = Math.hypot((wu - p.u) / p.ru, (wv - p.v) / p.rv);
    best = Math.max(best, (1 - q) * Math.min(p.ru, p.rv * V_SCALE));
  }
  // 口先と腹には赤を入れない
  return Math.min(best, (u - 0.035) * 0.9, (0.72 - Math.abs(v)) * V_SCALE);
}

// 大正三色の黒の境目までの距離。稚魚の影も大人の墨も、同じ場を読む
export function sumiField(bp, u, v) {
  if (!bp.sumiPatches || Math.abs(v) > 0.6 || u < 0.2) return -0.2;
  const s = bp.seed & 0xffff;
  const wu = u + noise(u * 26, v * 11, s + 21) * 0.03, wv = v + noise(u * 24, v * 11, s + 23) * 0.09;
  let best = -0.2;
  for (const p of bp.sumiPatches) {
    best = Math.max(best, (1 - Math.hypot((wu - p.u) / p.ru, (wv - p.v) / p.rv)) * Math.min(p.ru, p.rv * V_SCALE));
  }
  return best;
}

// ---- 答え合わせの丸 ----
// 手がかりの場所と言葉。場所は模様の場から実際に探すので、丸は必ずその特徴の上に乗る。
export function clues(bp, only) {
  const good = isChampion(bp);
  const keys = only || (good
    ? [...traitsOf(bp)].sort((a, b) => (b === 'sumi') - (a === 'sumi') || bp[b] - bp[a]).slice(0, 3)
    : bp.faults);
  const used = [];
  const farthest = (cands) => {
    let best = cands[0], bd = -1;
    for (const c of cands) {
      const d = Math.min(1, ...used.map((o) => Math.hypot(o.u - c.u, (o.v - c.v) * V_SCALE)));
      if (d > bd) { bd = d; best = c; }
    }
    used.push(best);
    return best;
  };
  const ink = [];
  const inside = [], border = [], blank = [];
  for (let u = 0.08; u < 0.95; u += 0.015) {
    for (let v = -0.36; v <= 0.361; v += 0.06) {
      const d = field(bp, u, v);
      if (d > 0.03 && Math.abs(v) < 0.25) inside.push({ u, v });
      if (Math.abs(d) < 0.008 && Math.abs(v) < 0.31 && u < 0.86) border.push({ u, v });
      if (bp.sumiPatches && Math.abs(v) < 0.31 && sumiField(bp, u, v) > 0.004) ink.push({ u, v });
      if (d < -0.05) blank.push({ u, v });
    }
  }
  const spine = bp.bendAt / 0.8;
  // 背の曲がりの丸と重なるときは、同じ余白の中で前後にずらす
  const apart = (c) => (!bp.faults.includes('body') || Math.abs(c.u - spine) > 0.2 ? c
    : { u: clamp(spine + (c.u < spine ? -0.22 : 0.22), 0.1, 0.9), v: c.v });
  const spots = {
    body: good ? [{ u: 0.92, v: 0 }] : [{ u: spine, v: 0 }],
    red: inside.length ? inside : bp.patches,
    edge: border.length ? border : bp.patches,
    sumi: ink.length ? ink : bp.sumiPatches,
    layout: good ? bp.patches
      : blank.length ? [apart(bp.layoutFault === 'few' ? { u: bp.patches[0].u > 0.53 ? 0.24 : 0.8, v: 0 } : centre(blank))] : bp.patches,
  };
  // 場所が1つに決まるものから先に置く
  return [...keys].sort((a, b) => spots[a].length - spots[b].length).map((k) => {
    const at = farthest(spots[k]);
    return {
      key: k, u: at.u, v: at.v,
      text: good ? `g_${k}` : `b_${k === 'layout' ? bp.layoutFault : k}`, // i18n.js の見出し
    };
  });
}
function centre(list) {
  const m = { u: 0, v: 0 };
  for (const p of list) { m.u += p.u / list.length; m.v += p.v / list.length; }
  return m;
}
