// 音はすべてここで合成する。開始ボタンを押せるようにする前に、全部を作り終えておく。
const RATE = 22050;
const RECIPES = {
  // 水音（くり返し）
  water: [6, (t, n, s) => { s.b = (s.b || 0) * 0.985 + n * 0.015; s.c = (s.c || 0) * 0.9 + s.b * 0.1; return s.c * (1.5 + 0.7 * Math.sin(t * Math.PI * 2 / 3) + 0.4 * Math.sin(t * Math.PI * 2 / 1.5)); }],
  // 網ですくう
  scoop: [0.5, (t, n, s) => { s.b = (s.b || 0) * 0.8 + n * 0.2; return s.b * Math.sin(Math.min(1, t * 9) * Math.PI / 2) * Math.exp(-t * 9) * 1.5 + 0.35 * Math.sin(2 * Math.PI * (420 * t + 900 * t * t)) * Math.exp(-t * 16); }],
  // 池へ戻す
  drop: [0.4, (t) => 0.6 * Math.sin(2 * Math.PI * (300 * t + 700 * t * t)) * Math.exp(-t * 13)],
  // 残り時間
  tick: [0.09, (t) => 0.5 * Math.sin(2 * Math.PI * 880 * t) * Math.exp(-t * 60)],
  // 鹿おどし
  shishi: [0.7, (t, n) => (0.7 * Math.sin(2 * Math.PI * 415 * t) + 0.45 * Math.sin(2 * Math.PI * 1090 * t) * Math.exp(-t * 20) + n * 0.4 * Math.exp(-t * 180)) * Math.exp(-t * 13)],
  // 育つ
  grow: [4.6, (t, n, s) => { s.b = (s.b || 0) * 0.93 + n * 0.07; const e = Math.sin(Math.PI * Math.min(1, t / 4.6)); return e * (s.b * 0.8 + [0, 7, 12].reduce((a, k, i) => a + 0.09 * Math.sin(2 * Math.PI * 146.8 * 2 ** (k / 12) * t) * Math.min(1, Math.max(0, t - i * 1.1)), 0)); }],
  // 名魚
  win: [1.8, (t) => [0, 2, 7, 12].reduce((a, k, i) => { const q = t - i * 0.09; return q < 0 ? a : a + 0.24 * Math.sin(2 * Math.PI * 587.3 * 2 ** (k / 12) * q) * Math.exp(-q * 3.4); }, 0)],
  almost: [0.8, (t) => 0.35 * Math.sin(2 * Math.PI * (294 * t - 40 * t * t)) * Math.exp(-t * 5)],
};

let ctx = null, loop = null;
const pcm = {}, buffers = {};

export async function prepareSounds(onStep) {
  const names = Object.keys(RECIPES);
  for (let i = 0; i < names.length; i++) {
    const [sec, f] = RECIPES[names[i]], n = Math.floor(sec * RATE), d = new Float32Array(n), state = {};
    for (let k = 0; k < n; k++) d[k] = f(k / RATE, Math.random() * 2 - 1, state);
    if (names[i] === 'water') { // 継ぎ目を消す
      const m = RATE >> 1;
      for (let k = 0; k < m; k++) d[k] = d[k] * (k / m) + d[n - m + k] * (1 - k / m);
      pcm.water = d.subarray(0, n - m);
    } else pcm[names[i]] = d;
    onStep((i + 1) / names.length);
    await new Promise((r) => setTimeout(r));
  }
  // 端末によっては、ここではまだ鳴らせないだけで、読み込みは済ませられる
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    for (const k in pcm) {
      buffers[k] = ctx.createBuffer(1, pcm[k].length, RATE);
      buffers[k].getChannelData(0).set(pcm[k]);
    }
  } catch { ctx = null; }
}

// 最初のタップの中で呼ぶ（スマホは操作がないと音を出せない）
export function unlock() {
  if (!ctx) return;
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
  if (!loop) {
    loop = ctx.createBufferSource(); loop.buffer = buffers.water; loop.loop = true;
    const g = ctx.createGain(); g.gain.value = 0.9;
    loop.connect(g).connect(ctx.destination); loop.start();
  }
}
export function play(name, rate = 1, gain = 0.5) {
  if (!ctx || ctx.state !== 'running') return;
  const s = ctx.createBufferSource(), g = ctx.createGain();
  s.buffer = buffers[name]; s.playbackRate.value = rate; g.gain.value = gain;
  s.connect(g).connect(ctx.destination); s.start();
}
export function pause(on) { if (ctx && loop) (on ? ctx.suspend() : ctx.resume()).catch(() => {}); }
