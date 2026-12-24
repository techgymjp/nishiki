// 音はすべてここで合成する。開始ボタンを押せるようにする前に、全部を作り終えておく。
const RATE = 22050;
// 弦をはじく音（輪にした雑音を、ならしながら回す）。len が1周の長さで、高さが決まる
export const STRINGS = { koto50: 150, koto62: 75, koto74: 37 };
const pluck = (len, damp) => (t, n, s) => {
  if (!s.r) {
    const raw = Float32Array.from({ length: len }, () => Math.random() * 2 - 1), pick = Math.floor(len / 7);
    s.r = raw.map((v, i) => { const f = (k) => (raw[k % len] + raw[(k + 1) % len]) / 2; return f(i) - 0.8 * f(i + pick); });
    const m = s.r.reduce((a, v) => a + v, 0) / len; s.r = s.r.map((v) => v - m); s.i = 0;
  }
  const j = (s.i + 1) % len, y = s.r[s.i];
  s.r[s.i] = damp * 0.5 * (y + s.r[j]); s.i = j;
  return 0.62 * y * Math.min(1, t * 900) * Math.min(1, (2.6 - t) * 5);
};

// 笙：440Hzなど6つの音に、倍音を3つずつ重ねる。sin を毎回計算せず、前の2つの値から次を出す
const SHO = [440, 493.75, 587.25, 659.25, 880, 987.75];
function sho(t, s) {
  if (!s.o) {
    s.o = SHO.flatMap((f, i) => [1, 2, 3, 4].map((h) => {
      const w = (2 * Math.PI * f * h) / RATE, g = 0.055 / (h * h * 0.8 + 0.6);
      return { i, k: 2 * Math.cos(w), a: g * Math.sin(i * h - w), b: g * Math.sin(i * h - 2 * w) };
    }));
    s.sum = new Float64Array(SHO.length);
  }
  s.sum.fill(0);
  for (const o of s.o) { const y = o.k * o.a - o.b; o.b = o.a; o.a = y; s.sum[o.i] += y; }
  let out = 0;
  for (let i = 0; i < SHO.length; i++) out += s.sum[i] * (0.8 + 0.2 * Math.sin((2 * Math.PI * t / 4) * (1 + (i % 3)) + i));
  return out;
}
// 小鳥：[鳴く時刻, 高さ, 上がり下がり]
const CHIRPS = [[0.6, 2900, 500], [0.86, 3300, -700], [3.4, 2500, 900], [3.62, 3100, -500], [3.84, 3100, -500], [6.3, 2900, 500], [6.52, 3400, -900]];
function chirp(t) {
  for (const [at, f, d] of CHIRPS) {
    const q = t - at;
    if (q >= 0 && q <= 0.17) return 0.3 * Math.sin(2 * Math.PI * (f * q + d * q * q * 3)) * Math.sin((Math.PI * q) / 0.17);
  }
  return 0;
}

export const RECIPES = {
  koto50: [2.6, pluck(STRINGS.koto50, 0.996)], koto62: [2.6, pluck(STRINGS.koto62, 0.998)], koto74: [2.6, pluck(STRINGS.koto74, 0.999)],
  // 太鼓
  taiko: [1.1, (t, n) => 0.9 * Math.sin(2 * Math.PI * (68 * t - 5 * Math.exp(-t * 14))) * Math.exp(-t * 5) + n * 0.12 * Math.exp(-t * 70)],
  // 笙の和音（くり返し。どの音も4秒でちょうど回りきる高さ）
  sho: [4, (t, n, s) => sho(t, s)],
  // 水音（くり返し）
  water: [6, (t, n, s) => { s.b = (s.b || 0) * 0.985 + n * 0.015; s.c = (s.c || 0) * 0.9 + s.b * 0.1; return s.c * (1.5 + 0.7 * Math.sin(t * Math.PI * 2 / 3) + 0.4 * Math.sin(t * Math.PI * 2 / 1.5)); }],
  // 網ですくう
  scoop: [0.5, (t, n, s) => { s.b = (s.b || 0) * 0.8 + n * 0.2; return s.b * Math.sin(Math.min(1, t * 9) * Math.PI / 2) * Math.exp(-t * 9) * 1.5 + 0.35 * Math.sin(2 * Math.PI * (420 * t + 900 * t * t)) * Math.exp(-t * 16); }],
  // 池へ戻す
  drop: [0.4, (t) => 0.6 * Math.sin(2 * Math.PI * (300 * t + 700 * t * t)) * Math.exp(-t * 13)],
  // 残り時間を刻む拍子木
  wood: [0.12, (t, n) => (0.55 * Math.sin(2 * Math.PI * 1180 * t) + 0.3 * Math.sin(2 * Math.PI * 2310 * t) + n * 0.25 * Math.exp(-t * 400)) * Math.exp(-t * 55)],
  // 初夏：遠くの小鳥（くり返し）
  summer: [8, (t) => chirp(t)],
  // 秋：鈴虫（くり返し）
  autumn: [6, (t) => { const q = t % 2, e = q < 1.3 ? Math.sin((Math.PI * q) / 1.3) : 0; return e * 0.24 * (Math.sin(2 * Math.PI * 4150 * t) + 0.5 * Math.sin(2 * Math.PI * 4230 * t)) * (0.55 + 0.45 * Math.sin(2 * Math.PI * 27 * t)); }],
  // 鹿おどし
  shishi: [0.7, (t, n) => (0.7 * Math.sin(2 * Math.PI * 415 * t) + 0.45 * Math.sin(2 * Math.PI * 1090 * t) * Math.exp(-t * 20) + n * 0.4 * Math.exp(-t * 180)) * Math.exp(-t * 13)],
  // 育つ
  grow: [4.6, (t, n, s) => { s.b = (s.b || 0) * 0.93 + n * 0.07; const e = Math.sin(Math.PI * Math.min(1, t / 4.6)); return e * (s.b * 0.8 + [0, 7, 12].reduce((a, k, i) => a + 0.09 * Math.sin(2 * Math.PI * 146.8 * 2 ** (k / 12) * t) * Math.min(1, Math.max(0, t - i * 1.1)), 0)); }],
  // 名魚
  win: [1.8, (t) => [0, 2, 7, 12].reduce((a, k, i) => { const q = t - i * 0.09; return q < 0 ? a : a + 0.24 * Math.sin(2 * Math.PI * 587.3 * 2 ** (k / 12) * q) * Math.exp(-q * 3.4); }, 0)],
  almost: [0.8, (t) => 0.35 * Math.sin(2 * Math.PI * (294 * t - 40 * t * t)) * Math.exp(-t * 5)],
};

const LOOPS = { water: 0.8, summer: 0.10, autumn: 0.13, sho: 0 }; // くり返す音と、その大きさ
let ctx = null, master = null, filter = null, muted = false;
const loops = {};
const pcm = {}, buffers = {};

// 30ミリ秒働いたら、画面に手番を返す
let since = 0;
export const breathe = async () => { if (performance.now() - since < 30) return; await new Promise((r) => setTimeout(r)); since = performance.now(); };

export async function prepareSounds(onStep) {
  const names = Object.keys(RECIPES);
  for (let i = 0; i < names.length; i++) {
    const [sec, f] = RECIPES[names[i]], n = Math.floor(sec * RATE), d = new Float32Array(n), state = {};
    for (let k = 0; k < n; k++) {
      d[k] = f(k / RATE, Math.random() * 2 - 1, state);
      if (k % 2000 === 1999) await breathe(); // まとめて作ると、弱い端末で画面が固まる
    }
    if (names[i] === 'water') { // 継ぎ目を消す
      const m = RATE >> 1;
      for (let k = 0; k < m; k++) d[k] = d[k] * (k / m) + d[n - m + k] * (1 - k / m);
      pcm.water = d.subarray(0, n - m);
    } else pcm[names[i]] = d;
    onStep((i + 1) / names.length);
    await breathe();
  }
  // 端末によっては、ここではまだ鳴らせないだけで、読み込みは済ませられる
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    // 重なっても割れないよう、最後に大きさを整える
    const limit = ctx.createDynamicsCompressor();
    master = ctx.createGain(); master.gain.value = muted ? 0 : 1;
    filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 9000;
    master.connect(limit).connect(ctx.destination); filter.connect(master);
    for (const k in pcm) {
      buffers[k] = ctx.createBuffer(1, pcm[k].length, RATE);
      buffers[k].getChannelData(0).set(pcm[k]);
    }
  } catch { ctx = null; }
}

// 最初のタップの中で呼ぶ（スマホは操作がないと音を出せない）。電話などで止まったあとの復帰にも使う
export function unlock() {
  if (!ctx) return;
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
  if (loops.water) return;
  for (const k in LOOPS) {
    const s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = buffers[k]; s.loop = true; g.gain.value = k === 'water' ? LOOPS.water : 0;
    s.connect(g).connect(k === 'water' ? filter : master); s.start();
    loops[k] = g;
  }
}
export function wake() { if (loops.water && ctx.state !== 'running') ctx.resume().catch(() => {}); }

// 場面の音。season: 'summer' | 'autumn' | null、under: 水の中にいるように、こもらせる
export function scene(season, under) {
  if (!loops.water) return;
  const t = ctx.currentTime;
  for (const k of ['summer', 'autumn']) loops[k].gain.setTargetAtTime(k === season ? LOOPS[k] : 0, t, 0.5);
  filter.frequency.setTargetAtTime(under ? 520 : 9000, t, 0.35);
  loops.water.gain.setTargetAtTime(under ? 1.5 : LOOPS.water, t, 0.35);
}
// BGMのための口
export const clock = () => (ctx && loops.water && ctx.state === 'running' ? ctx.currentTime : null);
export const padTo = (g) => { if (loops.sho) loops.sho.gain.setTargetAtTime(g, ctx.currentTime, 0.9); };
export function note(kind, pitch, gain, when, rate = 1) {
  if (muted) return;
  if (kind === 'koto') {
    const base = pitch < 57 ? 50 : pitch < 69 ? 62 : 74, len = STRINGS[`koto${base}`];
    rate = (440 * 2 ** ((pitch - 69) / 12)) / (RATE / (len - 0.5)); // 弦の長さの端数も、ここで合わせる
    kind = `koto${base}`;
  }
  const s = ctx.createBufferSource(), g = ctx.createGain();
  s.buffer = buffers[kind]; s.playbackRate.value = rate; g.gain.value = gain;
  s.connect(g).connect(filter); s.start(when);
}
export function play(name, rate = 1, gain = 0.5) {
  if (!ctx || muted || ctx.state !== 'running') return;
  const s = ctx.createBufferSource(), g = ctx.createGain();
  s.buffer = buffers[name]; s.playbackRate.value = rate; g.gain.value = gain;
  s.connect(g).connect(master); s.start();
}
export function mute(on) { muted = on; if (master) master.gain.setTargetAtTime(on ? 0 : 1, ctx.currentTime, 0.03); }
export function pause(on) { if (loops.water) (on ? ctx.suspend() : ctx.resume()).catch(() => {}); }
