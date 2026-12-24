// 調整する数値は、すべてこのファイルにまとめる。
// clue・swimSpeed・seconds・glareStrength は、URLの末尾に ?tune を付けると、画面からも動かせる。
export const CONFIG = {
  // --- 1回の決まり ---
  seconds: 10,        // 選ぶ時間（秒）
  fryCount: 12,       // 泳ぐ稚魚の数
  keepMax: 3,         // 残せる数
  champions: 3,       // 12匹の中にいる名魚の数
  nearMisses: 5,      // 欠点が1つだけの「惜しい」稚魚の数（残りは欠点が2つ）

  finalSeconds: 10,   // 品評会に出す1匹を決める時間（秒）

  // --- 2回目の選別（秋）。1回目に残した鯉と新しい鯉で、また fryCount 匹にする ---
  autumnGrow: 0.42,   // 秋の育ちぐあい。0=稚魚、1=大人
  autumnLength: 3.4,  // 秋の鯉の長さ
  autumnSpeed: 1.15,  // 1回目に比べた泳ぐ速さ
  springGrow: 0.74,   // 最後の1匹を選ぶときの育ちぐあい

  // --- 見えやすさ ---
  clue: 0.85,         // 手がかりの見えやすさ。0=全員同じに見える、1=将来の差がそのまま出る
  fryLength: 3.1,     // 稚魚の長さ（桶の幅は9.3）
  glareEvery: 3.6,    // 水面が光る間隔（秒）
  glareSeconds: 1.3,  // 光っている長さ（秒）
  glareStrength: 0.7, // 光の強さ。0=なし

  // --- 泳ぎ ---
  swimSpeed: 1,       // 泳ぐ速さの倍率
  turnRate: 1.5,      // 向きの変えやすさ
  dartChance: 0.12,   // 1秒あたり、急に走り出す確率

  // --- 名魚の条件と、素質の幅（0〜1） ---
  championFloor: 0.72,        // 4つの素質がすべてこれ以上なら名魚
  championRange: [0.8, 1],    // 名魚の素質
  okRange: [0.5, 0.92],       // 名魚でない子の、欠点以外の素質
  faultRange: [0.02, 0.3],    // 欠点の素質

  // --- 三色の池 ---
  sankeRate: 0.5,     // 大正三色の割合
  speckled: 2,        // 黒の散り方だけが惜しい大正三色の数。黒を見ないと当たらないようにする
  speckledRange: [0.8, 0.94], // その子の、黒以外の素質。下は名魚と同じにして、黒でしか見分けられなくする。上を上げすぎると品評会で名魚に勝ってしまう

  // --- 得点 ---
  points: {
    hit: 100,         // 名魚を1匹残すごとに。続けて当てると 2倍、3倍…と増える
    maxCombo: 5,      // 倍率の上限
    second: 10,       // 残り1秒ごとに、その回で当てた数を掛けて足す
    win: 500,         // 優勝。これに品評会の点数（最大300）も足す
  },

  // --- 自分の池 ---
  pondShown: 10,      // 一度に泳ぐ数
  pondMax: 100,       // 残しておく数

  // --- 稚魚と大人の見た目。[素質0のとき, 素質1のとき] ---
  look: {
    fry: {
      red: ['#f8d9b8', '#ef8b3e'],   // 赤になる場所は、淡いオレンジ
      base: ['#f3ead8', '#f8f2e6'],
      edge: [0.085, 0.016],          // 境目のぼけ幅（体長比）
      bend: [0.62, 0],               // 背の曲がり（ラジアン）
      shade: 0.36,                   // 大正三色の、のちに黒くなる影の濃さ
    },
    adult: {
      red: ['#eb9a5c', '#cf1f12'],
      base: ['#f1e6cf', '#fdfbf7'],
      edge: [0.05, 0.004],
      bend: [0.52, 0],
    },
  },

  // --- 育つ場面 ---
  growSeconds: 3.8,     // 選別のあとに育つ時間（秒）
  // 品評会の時刻表（始まってからの秒）
  show: { grown: 4, judge: [4.6, 6.4, 8.2], total: 10, award: 11.4, seen: 13.4, end: 18.5 },
};

export const TUNABLE = {
  clue: { label: '手がかりの見えやすさ', min: 0.3, max: 1, step: 0.05 },
  swimSpeed: { label: '泳ぐ速さ', min: 0.4, max: 2, step: 0.1 },
  seconds: { label: '選ぶ時間（秒）', min: 5, max: 30, step: 1 },
  glareStrength: { label: '水面の光', min: 0, max: 1, step: 0.1 },
};
