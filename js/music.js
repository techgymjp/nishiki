// BGM。このゲームのために書いた曲を、合成した琴の音で、その場で弾く。
// 1文字組が八分音符1つ。「-」は休み。録音を流すのではないので、残り時間に合わせて速さを変えられる。
import { clock, note, padTo } from './sound.js';

const S = (s) => s.split(/[\s|]+/).filter(Boolean);
export const THEMES = {
  // 題名・自分の池・結果：のどかで、ゆっくり（ニロ抜きに近い明るい五音）
  title: {
    step: 0.40, gain: 0.34,
    lead: S(`A4 - - B4 D5 - - -  | E5 - D5 B4 A4 - - -  | G4 - A4 B4 D5 - B4 - | A4 - - - - - - -
             E5 - - G5 E5 - D5 - | B4 - D5 E5 D5 - - -  | B4 A4 G4 - A4 - E4 - | G4 - - - - - - -`),
    bass: S(`D3 - - - A3 - - -   | G3 - - - D3 - - -    | G3 - - - B3 - - -   | D3 - A3 - D4 - - -
             E3 - - - B3 - - -   | G3 - - - D4 - - -    | G3 - - - A3 - - -   | G3 - D4 - G4 - - -`),
  },
  // 初夏の選別：軽やか
  summer: {
    step: 0.27, gain: 0.30, wood: 2,
    lead: S(`D5 - A4 - B4 D5 - A4 | G4 - A4 B4 A4 - E4 - | G4 - A4 - B4 D5 E5 - | D5 - B4 - A4 - - -
             E5 - D5 - E5 G5 - E5 | D5 - B4 D5 A4 - G4 - | A4 - B4 - D5 B4 A4 - | G4 - E4 G4 A4 - - -`),
    bass: S(`D3 - A3 - D3 - A3 -  | G3 - D4 - E3 - B3 -  | G3 - D4 - G3 - B3 -  | D3 - A3 - D3 - A3 -
             E3 - B3 - E3 - B3 -  | G3 - D4 - D3 - A3 -  | D3 - A3 - G3 - D4 -  | E3 - B3 - D3 - A3 -`),
  },
  // 秋の選別：都節の音階で、もの寂しく
  autumn: {
    step: 0.27, gain: 0.30, wood: 2,
    lead: S(`A4 - Bb4 A4 G4 - - Eb4 | D4 - G4 A4 Bb4 - A4 - | D5 - Eb5 D5 Bb4 - A4 - | G4 A4 Eb4 - D4 - - -
             D5 - - Eb5 G5 - Eb5 -  | D5 - Bb4 - A4 - Bb4 - | A4 G4 Eb4 - G4 - A4 -  | D4 - Eb4 - D4 - - -`),
    bass: S(`D3 - A3 - G3 - D3 -    | D3 - A3 - G3 - D4 -   | D3 - A3 - G3 - D4 -    | Eb3 - Bb3 - D3 - A3 -
             G3 - D4 - Eb3 - Bb3 -  | D3 - A3 - G3 - D4 -   | Eb3 - Bb3 - G3 - D4 -  | D3 - A3 - D3 - - -`),
  },
  // 最後の1匹：間をあけて、太鼓を置く
  final: {
    step: 0.32, gain: 0.32, wood: 4, drum: 8,
    lead: S(`D5 - - - Eb5 - - D5 | - - Bb4 - A4 - - - | G4 - - A4 - - Eb4 - | D4 - - - - - A4 -`),
    bass: S(`D3 - - - A3 - - -   | G3 - - - D3 - - -  | Eb3 - - - Bb3 - - - | D3 - - - A3 - - -`),
  },
  // 品評会：笙の和音の上に、ぽつりと琴
  show: {
    step: 0.46, gain: 0.30, drum: 16, pad: 0.13,
    lead: S(`D4 - - - A4 - - - | Bb4 - A4 - - - - - | Eb5 - - D5 - - A4 - | G4 - - - A4 - - -`),
    bass: S(`D3 - - - - - - -  | G3 - - - - - - -   | Eb3 - - - - - - -   | D3 - - - - - - -`),
  },
};

const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export const midi = (s) => 12 * (Number(s.at(-1)) + 1) + SEMI[s[0]] + (s[1] === 'b' ? -1 : 0);

let theme = null, name = null, step = 0, next = 0, timer = null;
export const pace = { speed: 1, hurry: false };

export function music(which) {
  if (which === name) return;
  name = which; theme = THEMES[which] || null; step = 0; pace.speed = 1; pace.hurry = false;
  next = clock() + 0.35;
  padTo(theme?.pad || 0);
  if (!timer) timer = setInterval(tick, 60);
}

function tick() {
  const now = clock();
  if (!theme || now === null) return;
  if (next < now - 0.3) next = now + 0.05; // 止まっていたあとは、まとめて鳴らさず続きから
  while (next < now + 0.18) {
    const i = step % theme.lead.length, a = theme.lead[i], b = theme.bass[i], strong = i % 8 === 0 ? 1.12 : 1;
    const loose = Math.random() * 0.012; // 人が弾いたような、わずかなずれ
    if (a !== '-') note('koto', midi(a), theme.gain * strong * (0.9 + Math.random() * 0.15), next + loose);
    if (b !== '-') note('koto', midi(b), theme.gain * 0.72 * strong, next);
    if (theme.wood && (i % theme.wood === 0 || pace.hurry)) note('wood', null, pace.hurry ? 0.34 : 0.16, next, pace.hurry ? 1.2 : i % 8 === 0 ? 1 : 0.88);
    if (theme.drum && i % theme.drum === 0) note('taiko', null, 0.42, next);
    next += theme.step / pace.speed;
    step++;
  }
}

// 琴をかき鳴らす（育つとき・優勝のとき）
export function sweep(notes, gap = 0.07, gain = 0.26, delay = 0) {
  const t = clock();
  if (t !== null) S(notes).forEach((n, i) => note('koto', midi(n), gain * (0.75 + 0.4 * i / 12), t + 0.03 + delay + i * gap));
}
