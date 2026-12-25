import { CONFIG, TUNABLE } from './config.js';
import { TRAITS, makeRng, makeRound, isChampion, clues, scores, points, total, autumnTub, clamp, lerp } from './blueprint.js';
import { Koi, prepareGeometry, snapshot, shared } from './koi.js';
import { Stage } from './scene.js';
import { LANGS, lang, t, pickLanguage, setLanguage } from './i18n.js';
import * as sound from './sound.js';
import { music, sweep, pace as tempo } from './music.js';
import { Ads } from './ads.js';

const $ = (id) => document.getElementById(id);
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(`nishiki.${k}`)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(`nishiki.${k}`, JSON.stringify(v)); } catch { /* 保存できなくても遊べる */ } },
};
const query = new URLSearchParams(location.search);
// web-only:start
const tuning = query.has('tune');
if (tuning) Object.assign(CONFIG, store.get('tune', {}));
// web-only:end
const plugin = (name) => window.Capacitor?.Plugins?.[name]; // アプリのときだけ使える端末の機能
const SHARE_URL = 'https://techgymjp.github.io/nishiki/', SHARE_TAG = '#techgym'; // シェアするときの行き先（ウェブ版もアプリも同じ）
const nextTask = () => new Promise((r) => setTimeout(r));
const smooth = (x) => { const c = clamp(x, 0, 1); return c * c * (3 - 2 * c); };

let stage, state = 'title', ready = false, clock = 0;
let fish = [], kept = [], decor = [], upcoming = null;
let round = 1, all = [], pool = [], missed = [], hits = 0, length = CONFIG.fryLength, speed = 1, closing = -1; // この回の進みぐあい
let pondNo = store.get('pond', 1) === 2 ? 2 : 1, tally = null, lilies = []; // 選んだ池と、得点の内訳
let firstTub = [], everKept = [];
let entrant = null, rival = null, showAt = 0, beat = 0;
let timeLeft = 0, timeMax = 1, lastTick = 0, nextGlare = 0, glareFrom = -99, growAt = 0, growing = [], phase = null, gift = null, lastShare = null;

// バナー広告は、題名・遊び方・一時停止・結果の画面だけ（選んでいる間は桶と重なるので出さない）
const BANNER_AT = ['title', 'howto', 'pause', 'result'];
function setState(s) { state = s; document.body.dataset.state = s; Ads.setBanner(BANNER_AT.includes(s)); }

// 全画面広告をはさんでから先へ進む。Web版では、すぐ先へ進む
let waiting = false;
async function viaAd(next) {
  if (waiting) return;
  waiting = true; document.body.classList.add('waiting');
  Ads.setBanner(false); // 広告を閉じた直後に、前の画面のバナーが一瞬戻らないようにする
  try { await Ads.showInterstitial(3000); } finally { waiting = false; document.body.classList.remove('waiting'); }
  next();
  Ads.setBanner(BANNER_AT.includes(state));
}

// ---- 12匹の用意。模様づくりは重いので、題名や結果の画面のうちに少しずつ済ませる ----
// 1回目の12匹と、秋に足す分（名魚が何匹要るかは選び方で変わるので、多めに用意する）
async function prepareRound(onStep = () => {}, no = pondNo) {
  const seed = (Math.random() * 2 ** 32) >>> 0;
  const sanke = no === 2, plans = [makeRound(seed, { sanke }), makeRound(seed ^ 0x5bd1e995, { nearMisses: 6, sanke })], made = [];
  for (const bp of plans.flat()) { made.push(new Koi(bp)); onStep(made.length / 24); await sound.breathe(); }
  return { no, first: made.slice(0, plans[0].length), pool: made.slice(plans[0].length) };
}
const discard = (u) => [...u.first, ...u.pool].forEach((k) => k.dispose());

let rnd = Math.random; // 桶の中の動き。やり直しで同じ泳ぎになるよう、選別ごとに種を決める
function spawn(k) {
  const b = stage.tubBox;
  Object.assign(k, {
    x: b.x + (rnd() - 0.5) * (b.hx * 2 - 3), z: b.z + (rnd() - 0.5) * (b.hz * 2 - 3),
    h: rnd() * 6.28, turn: 0, wish: 0, wishAt: 0, speed: 1, dart: 0, y: -0.25 - rnd() * 0.6, slot: -1, hop: null,
  });
}

function swim(k, dt) {
  const b = stage.tubBox, s = CONFIG.swimSpeed * speed;
  if ((k.wishAt -= dt) < 0) { k.wishAt = 0.6 + rnd() * 1.5; k.wish = (rnd() - 0.5) * 1.7; }
  if (rnd() < CONFIG.dartChance * dt * s) k.dart = 1;
  k.dart = Math.max(0, k.dart - dt * 1.6);
  // 壁が近いときは内側へ向きを変える
  const m = 1.75, dx = k.x - b.x, dz = k.z - b.z;
  const px = Math.max(0, Math.abs(dx) - (b.hx - m)) / m * Math.sign(dx), pz = Math.max(0, Math.abs(dz) - (b.hz - m)) / m * Math.sign(dz);
  let want = k.wish;
  if (px || pz) {
    const to = Math.atan2(-pz - dz * 0.03, -px - dx * 0.03);
    const diff = Math.atan2(Math.sin(to - k.h), Math.cos(to - k.h));
    want = clamp(diff * 2.4, -2.6, 2.6);
  }
  k.turn += (want * CONFIG.turnRate - k.turn) * Math.min(1, dt * 4);
  const v = (0.95 + 2.8 * k.dart) * s;
  k.h += k.turn * dt * Math.max(0.5, s);
  k.x = clamp(k.x + Math.cos(k.h) * v * dt, b.x - b.hx + 0.9, b.x + b.hx - 0.9);
  k.z = clamp(k.z + Math.sin(k.h) * v * dt, b.z - b.hz + 0.9, b.z + b.hz - 0.9);
  k.u.uPhase.value += dt * (5 + 8 * k.dart) * (0.5 + 0.5 * s);
  k.u.uAmp.value = 0.10 + 0.1 * k.dart;
  k.u.uTurn.value += (clamp(-k.turn * 0.28, -0.5, 0.5) - k.u.uTurn.value) * Math.min(1, dt * 5);
}

function slotAt(i) {
  const b = stage.okeBox;
  return { x: b.x + (i === 1 ? 0.15 : 0) + Math.sin(clock * 0.8 + i * 2) * 0.12, z: b.z + (i - 1) * 1.12, h: Math.PI + Math.sin(clock * 0.9 + i) * 0.06 };
}

function updateFish(dt) {
  for (const k of fish) {
    if (k.hop) {
      const q = (clock - k.hop.t) / 0.42, e = smooth(q);
      const to = k.slot >= 0 ? slotAt(k.slot) : k.hop.to;
      k.x = lerp(k.hop.x, to.x, e); k.z = lerp(k.hop.z, to.z, e);
      k.h = k.hop.h + Math.atan2(Math.sin(to.h - k.hop.h), Math.cos(to.h - k.hop.h)) * e;
      k.u.uPhase.value += dt * 18; k.u.uAmp.value = 0.2; k.u.uTurn.value = 0;
      stage.net.visible = true;
      stage.net.position.set(k.x, 1, k.z);
      if (q >= 1) { k.hop = null; stage.net.visible = false; stage.ripple(k.x, k.z); }
      k.place(k.x, -0.3, k.z, k.h, length * (1 + 0.25 * Math.sin(Math.PI * e)));
      continue;
    }
    if (k.slot >= 0) {
      Object.assign(k, slotAt(k.slot));
      k.u.uPhase.value += dt * 4; k.u.uAmp.value = 0.08; k.u.uTurn.value *= 0.9;
    } else swim(k, dt);
    k.place(k.x, k.y, k.z, k.h, length);
  }
}

// ---- 選ぶ ----
function startGame() {
  if (!ready || !upcoming) return;
  sound.unlock();
  clearFish();
  ({ first: fish, pool } = upcoming); upcoming = null;
  all = [...fish, ...pool]; firstTub = fish; everKept = []; missed = []; hits = 0; gift = null; tally = { eye: 0, fast: 0, combo: 0 }; entrant = rival = null;
  for (const d of decor) d.group.visible = false;
  stage.u.uShow.value = 0; $('stamps').replaceChildren(); $('seen').classList.remove('on');
  redone = 0; checkpoints = {};
  stage.u.uWipe.value = 0;
  startSummer();
}
function startSummer() {
  saveCheckpoint(1);
  round = 1; length = CONFIG.fryLength; speed = 1;
  fillTub(0);
  setGoal(t('goal', { n: CONFIG.champions }));
  beginPick();
}

// 選別を始めるときの様子を控えておき、やり直しのときに戻す
let checkpoints = {}, redone = 0;
function saveCheckpoint(no) {
  const c = checkpoints[no] ??= { seed: (Math.random() * 2 ** 32) >>> 0, kept, hits, tally: { ...tally }, missed: [...missed], everKept: [...everKept], gift };
  rnd = makeRng(c.seed);
}
function redoFrom(no) {
  const c = checkpoints[no];
  ({ kept, hits, gift } = c); tally = { ...c.tally }; missed = [...c.missed]; everKept = [...c.everKept];
  if (no === 1) checkpoints = { 1: c };
  redone++;
  for (const k of all) { k.group.removeFromParent(); k.group.visible = true; k.mine = false; }
  growing = []; entrant = rival = null;
  stage.u.uShow.value = 0; $('stamps').replaceChildren(); $('seen').classList.remove('on');
  if (no === 1) { fish = firstTub; closing = clock; startSummer(); } else startAutumn();
}
function startAutumn() {
  saveCheckpoint(2);
  const own = kept, plan = autumnTub(own.map((k) => k.bp), pool.map((k) => k.bp));
  fish = plan.map((bp) => all.find((k) => k.bp === bp));
  round = 2; length = CONFIG.autumnLength; speed = CONFIG.autumnSpeed;
  fillTub(CONFIG.autumnGrow);
  for (const k of own) k.mine = true;
  closing = clock; // 池から桶へ、画面を閉じるように戻る
  setGoal(t('goal2', { n: CONFIG.champions }));
  beginPick();
}
function fillTub(g) {
  for (const k of fish) { spawn(k); k.grow = g; k.u.uPond.value = 0; k.shadow.visible = stage.shadows; k.u.uFloor.value = -1.05; stage.tub.add(k.group); }
}
function beginPick() {
  kept = [];
  stage.bubbleU.uOn.value = 0;
  setTimer(CONFIG.seconds);
  nextGlare = clock + 1.6; stage.u.uGlare.value.set(-99, 0);
  layoutUi(); updateKeep();
  setState('play');
  sound.scene(round === 1 ? 'summer' : 'autumn', false);
  music(round === 1 ? 'summer' : 'autumn');
  sound.play('shishi', 1, 0.7);
}
function clearFish() { for (const k of all) k.dispose(); all = []; fish = []; pool = []; growing = []; }

function setTimer(sec) { timeLeft = timeMax = sec; lastTick = Math.ceil(sec) + 1; }
function countDown(dt) {
  timeLeft -= dt;
  const n = Math.max(0, Math.ceil(timeLeft));
  if (n !== lastTick) {
    lastTick = n; $('time').textContent = n; document.body.classList.toggle('hurry', n <= 3);
  }
  // 曲と拍子木は、残り時間が減るほど速くなる
  const left = clamp(timeLeft / timeMax, 0, 1);
  tempo.speed = lerp(1.75, 1, left); tempo.hurry = timeLeft <= 3;
  $('bar').style.transform = `scaleX(${left})`;
  return timeLeft <= 0;
}

// 案内は、日本語なら1行、ほかの言語は2行までに収まる大きさにする
function setGoal(text) { $('goal').textContent = text; fitGoal(); }
function fitGoal() {
  const g = $('goal'), max = document.documentElement.lang === 'ja' ? 1 : 2;
  for (let size = 17; size >= 12; size -= 0.5) {
    g.style.fontSize = `${size}px`;
    if (g.clientHeight < size * 1.3 * (max + 0.5)) break;
  }
}
function layoutUi() {
  const o = stage.okeBox, c = stage.toScreen(o.x, o.z - o.hz - 0.36), right = stage.toScreen(o.x + o.hx + 0.35, o.z);
  // 横長では桶の右が空いているので、「決める」が1行で入る幅まで広げる
  const edge = Math.min(innerWidth - 12, Math.max(stage.toScreen(4.75, 0).x, stage.wide ? right.x + 150 : 0));
  $('keep').style.cssText = `left:${c.x}px;top:${c.y}px`;
  $('decide').style.cssText = `left:${(right.x + edge) / 2}px;top:${right.y}px;width:${edge - right.x}px`;
  fitGoal();
  $('hint').style.top = `${stage.toScreen(0, stage.tubBox.z).y}px`;
}
function updateKeep() {
  $('keep').textContent = `${t('keep')} ${kept.length}/${CONFIG.keepMax}`;
  $('decide').disabled = kept.length === 0;
}
let hintTimer;
function flash(id, text) {
  $(id).textContent = text; $(id).classList.add('on');
  clearTimeout(hintTimer); hintTimer = setTimeout(() => $(id).classList.remove('on'), 1300);
}

function tap(px, py) {
  const p = stage.toWorld(px, py), o = stage.okeBox;
  // 体の線に一番近い稚魚を選ぶ。指の太さぶん、少し外れても拾う
  const near = (list, reach) => {
    let best = null, bd = reach;
    for (const k of list) {
      const dx = p.x - k.x, dz = p.z - k.z, c = Math.cos(k.h), s = Math.sin(k.h);
      const along = clamp(dx * c + dz * s, -0.35 * length, 0.45 * length);
      const d = Math.hypot(dx - along * c, dz - along * s);
      if (d < bd) { bd = d; best = k; }
    }
    return best;
  };
  if (p.z > o.z - o.hz - 0.2) {
    const k = near(kept.filter((q) => !q.hop), 0.75);
    if (!k) return;
    kept.splice(kept.indexOf(k), 1);
    const b = stage.tubBox;
    k.hop = { t: clock, x: k.x, z: k.z, h: k.h, to: { x: b.x + (Math.random() - 0.5) * 4, z: b.z + b.hz - 2, h: -Math.PI / 2 } };
    k.slot = -1; k.turn = 0;
    sound.play('drop');
  } else {
    const k = near(fish.filter((q) => q.slot < 0 && !q.hop), Math.max(0.75, 26 / stage.px));
    if (!k) return;
    if (kept.length >= CONFIG.keepMax) { flash('hint', t('full')); return; }
    k.slot = [0, 1, 2, 3, 4, 5].find((i) => !kept.some((q) => q.slot === i));
    k.hop = { t: clock, x: k.x, z: k.z, h: k.h };
    kept.push(k);
    stage.ripple(k.x, k.z);
    sound.play('scoop', 0.95 + Math.random() * 0.15, 0.8);
  }
  updateKeep();
}

function updatePlay(dt) {
  if (closing >= 0) {
    const q = (clock - closing) / 0.7;
    stage.u.uWipe.value = Math.max(0, 1 - smooth(q));
    if (q < 1) return; // 閉じ終わるまで時計は進めない
    closing = -1;
  }
  const over = countDown(dt);
  // ときどき水面が光って、一部が見えにくくなる
  if (clock > nextGlare) { glareFrom = clock; nextGlare = clock + CONFIG.glareEvery * (0.8 + 0.4 * Math.random()); }
  const g = (clock - glareFrom) / CONFIG.glareSeconds, b = stage.tubBox;
  stage.u.uGlare.value.set(lerp(b.z - b.hz - 2, b.z + b.hz + 2, g), g < 1 ? CONFIG.glareStrength * Math.sin(Math.PI * clamp(g, 0, 1)) : 0);
  if (over) decide();
}

// ---- 育つ ----
function decide() {
  if (state !== 'play' || closing >= 0) return;
  if (!kept.length) { // 1匹もすくえなかったときは、お隣から1匹もらう
    gift = fish.find((k) => !isChampion(k.bp));
    gift.slot = 1; Object.assign(gift, slotAt(1)); kept = [gift];
  }
  for (const k of fish) { k.hop = null; k.mine = false; }
  stage.net.visible = false; stage.u.uGlare.value.y = 0;
  // 得点：続けて当てるほど倍率が上がり、残り時間は当てた数だけ効く
  const P = CONFIG.points, before = hits;
  for (const k of kept) {
    if (k !== gift && isChampion(k.bp)) { hits++; tally.combo = Math.min(P.maxCombo, tally.combo + 1); tally.eye += P.hit * tally.combo; } else tally.combo = 0;
  }
  tally.fast += Math.floor(Math.max(0, timeLeft)) * P.second * (hits - before);
  missed.push(...fish.filter((k) => isChampion(k.bp) && !kept.includes(k)));
  if (round === 1) {
    everKept = [...kept];
    grow(0, CONFIG.autumnGrow, t('autumn'), startAutumn);
  } else {
    everKept.push(...kept.filter((k) => !everKept.includes(k)));
    grow(CONFIG.autumnGrow, CONFIG.springGrow, t('year', { n: 2 }), kept.length > 1 ? startFinal : () => startShow(kept[0]));
  }
}

// 池の中の鯉。影は、その鯉の少し下に落とす
function deep(k, y) { k.shadow.visible = stage.shadows; k.u.uFloor.value = y - 0.5; }

function grow(from, to, label, done) {
  growAt = clock; phase = { from, to, label, done, len0: length };
  growing = [...kept].sort((a, b) => a.slot - b.slot).map((k, i) => {
    deep(k, -0.3);
    stage.pond.add(k.group);
    return { k, col: i, from: { x: k.x, z: k.z, h: k.h } };
  });
  $('age').textContent = '';
  setState('grow');
  sound.scene(null, true);
  music(null);
  sweep(round === 1 ? 'D4 E4 G4 A4 B4 D5 E5 G5 A5 B5' : 'D4 Eb4 G4 A4 Bb4 D5 Eb5 G5 A5 Bb5', 0.13, 0.26, 0.9);
  sound.play('grow', 4.6 / (CONFIG.growSeconds + 0.6), 0.9);
}

// 育つ途中の長さ。大人で画面の半分ほどになる
const lengthAt = (g) => lerp(CONFIG.fryLength, Math.min(stage.H * 0.5, 9.3), g);

// 池の中に、頭を上にして並べる
function lineUp(dt, e, g, len, burst) {
  const n = growing.length, gap = columnGap();
  for (const { k, col, from } of growing) {
    k.x = lerp(from.x, (col - (n - 1) / 2) * gap, e) + Math.sin(clock * 0.9 + col * 2) * 0.07 * e;
    k.z = lerp(from.z, -0.3, e) + Math.sin(clock * 0.7 + col) * 0.12 * e;
    k.h = from.h + Math.atan2(Math.sin(-Math.PI / 2 - from.h), Math.cos(-Math.PI / 2 - from.h)) * e + Math.sin(clock * 0.8 + col * 1.7) * 0.035 * e;
    k.grow = g; k.u.uPond.value = Math.max(k.u.uPond.value, e);
    k.u.uPhase.value += dt * (3.4 + 7 * burst); k.u.uAmp.value = lerp(0.1, 0.07, g) + 0.06 * burst; k.u.uTurn.value *= 0.9;
    k.place(k.x, -0.3, k.z, k.h, len * (1 + 0.05 * burst));
  }
}
const columnGap = () => Math.min(3.25, (stage.W - 0.2) / 3);

function updateGrow(dt) {
  const q = (clock - growAt) / CONFIG.growSeconds, p = clamp((q - 0.22) / 0.78, 0, 1), { from, to, label, done, len0 } = phase;
  stage.u.uWipe.value = Math.min(1, smooth(q / 0.3) + 0.001);
  const g = lerp(from, to, smooth(p)), burst = Math.sin(Math.PI * p);
  if (q > 0.22) $('age').textContent = label;
  stage.bubbleU.uOn.value = 0.25 + 0.75 * burst;
  lineUp(dt, smooth(q / 0.28), g, lerp(len0, lengthAt(to), smooth(p)), burst);
  if (clock - growAt > CONFIG.growSeconds + 0.5) { length = lengthAt(to); done(); }
}

// ---- 最後の1匹 ----
function startFinal() {
  setGoal(t('final'));
  setTimer(CONFIG.finalSeconds);
  setState('final');
  sound.scene(null, false);
  music('final');
  sound.play('shishi', 1, 0.7);
}
function updateFinal(dt) {
  lineUp(dt, 1, CONFIG.springGrow, length, 0);
  if (countDown(dt)) startShow(growing[Math.floor(growing.length / 2)].k); // 時間切れなら、真ん中の1匹が出る
}
function tapFinal(px, py) {
  const p = stage.toWorld(px, py), near = growing.map((o) => o.k).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
  if (Math.abs(near.x - p.x) < columnGap() / 2 && Math.abs(near.z - p.z) < length * 0.6) startShow(near);
}

// ---- 品評会 ----
function startShow(k) {
  entrant = k;
  // お隣は、あなたが見送った中で一番の鯉を出してくる
  rival = all.filter((o) => !everKept.includes(o) && fishSeen(o) || missed.includes(o)).filter((o) => o !== k).sort((a, b) => points(b.bp) - points(a.bp))[0];
  const shot = snapshot(stage.renderer, rival, 0, 150, 250, '#cfe3e3');
  $('seen').firstElementChild.replaceChildren(shot.canvas);
  deep(rival, -0.3); rival.u.uPond.value = 1; rival.grow = CONFIG.springGrow;
  stage.pond.add(rival.group);
  for (const o of growing) { o.k.x0 = o.k.x; o.k.z0 = o.k.z; }
  buildBoard();
  $('stamps').replaceChildren(); $('seen').classList.remove('on');
  showAt = clock; beat = 0;
  layoutShow();
  setState('show');
  sound.scene(null, false);
  music('show');
  sound.play('grow', 1.1, 0.7);
}
const fishSeen = (o) => fish.includes(o) || firstTub.includes(o);

function buildBoard() {
  const a = scores(entrant.bp), b = scores(rival.bp);
  $('board').replaceChildren(...Object.keys(a).map((key) => {
    const row = el('div', 'row');
    for (const [v, w] of [[a[key], b[key]], [b[key], a[key]]]) {
      const c = el('span', v >= w ? 'up' : ''), i = el('i'); i.style.setProperty('--v', `${v}%`); c.append(el('b', '', String(v)), i); row.append(c);
    }
    row.insertBefore(el('em', '', t(key)), row.lastChild);
    return row;
  }), (() => { const r = el('div', 'row sum'); r.append(el('b', '', String(points(entrant.bp))), el('em', '', '—'), el('b', '', String(points(rival.bp)))); return r; })());
}
const showZ = () => (0.5 - stage.u.uShowY.value) * stage.H;
const showX = () => (stage.u.uShowX.value - innerWidth / innerHeight / 2) * stage.H; // 池の真ん中
const showLength = () => Math.min(stage.H * 0.4, 9.3);
const showGap = () => Math.min(3.9, stage.W * 0.42);
function layoutShow() {
  const top = showZ() - showLength() / 2 - 0.35;
  for (const [id, side] of [['nameA', -1], ['nameB', 1]]) {
    const c = stage.toScreen(showX() + side * showGap() / 2, top);
    $(id).style.cssText = `left:${c.x}px;top:${c.y}px;max-width:${showGap() * stage.px - 6}px`;
  }
  // 自分の鯉の側に重ね、右にいるお隣の鯉（大人の姿）と見比べられるようにする
  const c = stage.toScreen(showX() - showGap() / 2, showZ() - 0.1);
  $('seen').style.cssText = `left:${c.x}px;top:${c.y - (innerHeight <= 480 ? 16 : 0)}px`; // 低い画面では、下の札をよける
  $('board').style.width = stage.wide ? `${stage.board}px` : '';
  [...$('stamps').children].forEach((f, i) => {
    const p = stage.toScreen(showX() + (i ? 1 : -1) * showGap() / 2, showZ() + showLength() * 0.5 + 0.5);
    f.style.cssText = `left:${p.x}px;top:${p.y}px;max-width:${showGap() * stage.px - 6}px`;
    for (let size = 14; size >= 9 && f.scrollWidth > f.clientWidth; size--) f.style.setProperty('font-size', `${size}px`, 'important'); // 長い言葉は小さくして収める
  });
}
const won = () => points(entrant.bp) >= points(rival.bp);

function updateShow(dt) {
  const s = clock - showAt, S = CONFIG.show, e = smooth(s / 1.6), g = lerp(CONFIG.springGrow, 1, smooth((s - 0.8) / (S.grown - 0.8)));
  stage.u.uShow.value = smooth((s - 0.2) / 1.2);
  stage.bubbleU.uOn.value = 0.25 * (1 - e);
  const len = lerp(length, showLength(), e), z = showZ();
  for (const { k } of growing) {
    if (k === entrant) continue; // 残りの2匹は、自分の池へ帰る
    k.z = k.z0 + stage.H * smooth(s / 1.1); k.u.uPhase.value += dt * 9; k.place(k.x, -0.3, k.z, k.h + Math.PI * smooth(s / 0.5), length);
    k.group.visible = s < 1.1;
  }
  [[entrant, -1, entrant.x0, entrant.z0], [rival, 1, stage.W * 0.5 + 6, z]].forEach(([k, side, x0, z0], i) => {
    k.grow = g; k.u.uPhase.value += dt * 3.2; k.u.uAmp.value = 0.065; k.u.uTurn.value = 0;
    k.place(lerp(x0, showX() + side * showGap() / 2, e) + Math.sin(clock * 0.8 + i * 2) * 0.05, -0.3, lerp(z0, z, e) + Math.sin(clock * 0.7 + i) * 0.1, -Math.PI / 2 + Math.sin(clock * 0.75 + i * 1.7) * 0.035, len);
  });
  const beats = [...S.judge, S.total, S.award, S.seen];
  while (beat < beats.length && s >= beats[beat]) {
    if (beat < 4) { $('board').children[beat].classList.add('on'); sound.play('shishi', 1 + beat * 0.06, 0.6); }
    else if (beat === 4) {
      $('stamps').append(...[won(), !won()].map((first) => el('span', first ? 'yes' : 'no', t(first ? 'win' : 'second'))));
      layoutShow();
      sound.play(won() ? 'win' : 'almost', 1, 0.6);
      if (won()) sweep('D4 G4 A4 B4 D5 E5 G5 A5 B5 D6', 0.06, 0.3);
    } else { $('seen').classList.add('on'); sound.play('drop'); }
    beat++;
  }
  if (s > S.end && state === 'show') endShow();
}

// ---- 見送った名魚に負けたとき、広告を見れば、その鯉がいた桶から選びなおせる（アプリだけ、1回の遊びで1度） ----
const REDO_MAX = 1, REDO_WAIT = 9;
let offer = null;
function endShow() {
  if (Ads.canReward && redone < REDO_MAX && !won() && missed.includes(rival)) openOffer(); else showResult();
}
function openOffer() {
  offer = { left: REDO_WAIT, busy: false };
  $('redoGo').disabled = $('redoNo').disabled = false; $('redoText').textContent = t('redo_q');
  $('redoPic').replaceChildren(snapshot(stage.renderer, rival, 0, 150, 250, '#cfe3e3').canvas);
  setState('offer'); updateOffer(0);
}
function updateOffer(dt) {
  if (!offer || offer.busy) return;
  offer.left -= dt;
  $('redoNo').textContent = t('redo_no', { s: Math.max(0, Math.ceil(offer.left)) });
  if (offer.left <= 0) closeOffer();
}
function closeOffer() { if (!offer) return; offer = null; showResult(); }
async function takeOffer() {
  if (!offer || offer.busy) return;
  offer.busy = true;
  $('redoGo').disabled = $('redoNo').disabled = true;
  const from = firstTub.includes(rival) ? 1 : 2, got = await Ads.showRewarded();
  if (got === 'rewarded') { offer = null; redoFrom(from); return; }
  if (got === 'unavailable') { $('redoText').textContent = t('redo_fail'); await new Promise((r) => setTimeout(r, 1800)); }
  closeOffer();
}

// ---- 一時停止 ----
const PAUSABLE = ['play', 'grow', 'final', 'show'];
let resumeTo = null;
function pause() {
  if (!PAUSABLE.includes(state) || Ads.showing) return;
  resumeTo = state; setState('pause'); sound.pause(true);
}
function resume() { if (state === 'pause') viaAd(() => { if (state !== 'pause') return; sound.pause(false); setState(resumeTo); }); }
function quit() {
  if (state !== 'pause') return;
  viaAd(() => {
    sound.pause(false);
    closing = -1; stage.net.visible = false; stage.u.uGlare.value.y = 0;
    goHome(); refill(); // 途中の桶は片付け、次の回を用意しておく
  });
}

// ---- 答え合わせ ----
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

function pair(k, marks, w, h) {
  const box = el('div', 'pair'), shots = [];
  box.dir = 'ltr'; // 稚魚→大人の順は、どの言語でも同じ
  [[0, '#cfe3e3', 'baby'], [1, '#0d4a3d', 'adult']].forEach(([g, bg, label]) => {
    const shot = snapshot(stage.renderer, k, g, w, h, bg), f = el('figure');
    f.append(shot.canvas);
    marks.forEach((m, i) => {
      const p = shot.at(m), r = el('span', 'ring');
      r.style.left = `${p.x}%`; r.style.top = `${p.y}%`;
      r.append(el('b', '', String(i + 1))); f.append(r);
    });
    f.append(el('figcaption', '', t(label)));
    box.append(f); shots.push(shot.canvas);
  });
  return { box, shots };
}
function clueList(marks) {
  const ol = el('ol');
  marks.forEach((m, i) => { const li = el('li', '', ''); li.append(el('b', '', String(i + 1)), t(m.text)); ol.append(li); });
  return ol;
}
function pointBars(bp) {
  const d = el('div', 'pts');
  for (const [k, v] of Object.entries(scores(bp))) {
    const c = el('div'), s = el('span'), i = el('i');
    s.append(el('span', '', t(k)), el('b', '', String(v))); i.style.setProperty('--v', `${v}%`);
    c.append(s, i); d.append(c);
  }
  return d;
}

const named = (k, key) => (k.bp.variety === 'sanke' || pondNo === 2 ? `${t(key)} · ${t(`v_${k.bp.variety}`)}` : t(key));

// 育てた1匹を、横に泳ぐ大きな絵で見せる
function renderHero(k, first) {
  const { canvas } = snapshot(stage.renderer, k, 1, 330, 840, '#0d4a3d'), c = el('canvas'), x = c.getContext('2d');
  c.width = 840; c.height = 330; x.translate(0, 330); x.rotate(-Math.PI / 2); x.drawImage(canvas, 0, 0);
  const h = el('h2', first ? 'yes' : '', t(first ? 'win' : 'second'));
  $('hero').replaceChildren(c, el('p', '', t('show')), h, el('small', '', t('joined')));
}

// 次の回を、いま選んでいる池で用意する
let filling = null;
function refill(onStep) {
  if (filling && filling.no === pondNo) return filling.done;
  const no = pondNo, job = { no };
  job.done = (async () => {
    if (upcoming && upcoming.no === no) return;
    const u = await prepareRound(onStep, no);
    if (pondNo !== no) { discard(u); return; }
    if (upcoming) discard(upcoming);
    upcoming = u;
  })().finally(() => { if (filling === job) filling = null; });
  filling = job;
  return job.done;
}

let resultRun = 0;
async function showResult() {
  setState('busy');
  const run = ++resultRun;
  const goal = CONFIG.champions * 2; // 2回の選別で見抜けたはずの数
  missed.sort((a, b) => (b === rival) - (a === rival) || total(b.bp) - total(a.bp));
  $('got').textContent = missed.length ? '' : t('perfect');
  const judged = points(entrant.bp) + (won() ? CONFIG.points.win : 0), score = tally.eye + tally.fast + judged;
  const bestKey = `best${pondNo}`, best = Math.max(score, store.get(bestKey, 0)), acc = Math.round((hits / goal) * 100);
  store.set(bestKey, best);
  renderHero(entrant, won());
  $('stats').replaceChildren(...[[score, t('score'), `${t('best')} ${best}`], [`${acc}%`, t('acc')], [missed.length, t('away', { n: '' }).replace(/[\s:：]+$/, '')]].map(([v, label, sub]) => {
    const d = el('div'); d.append(el('b', '', String(v)), el('span', '', label)); if (sub) d.append(el('small', '', sub)); return d;
  }));
  $('breakdown').replaceChildren(...[['eye', tally.eye], ['fast', tally.fast], ['show', judged]].map(([k, v]) => { const d = el('span', '', `${t(k)} `); d.append(el('b', '', `+${v}`)); return d; }));
  // 品評会に出した鯉は、自分の池に残る
  const pondList = store.get('koi', []);
  pondList.push({ bp: entrant.bp, won: won() });
  store.set('koi', pondList.slice(-CONFIG.pondMax));
  $('missed').replaceChildren(); $('picks').replaceChildren();
  const shots = [], others = [];
  if (missed.length) $('missed').append(Object.assign(el('p', '', t('pond')), { style: 'margin-bottom:12px' }));
  const smallCard = (k, note, good) => {
    const marks = clues(k.bp), p = pair(k, marks, 180, 340), d = el('div', 'fish small'), tx = el('div', 'txt');
    tx.append(el('p', `mark ${good ? 'yes' : ''}`, note), clueList(marks), pointBars(k.bp));
    d.append(p.box, tx);
    return { d, shots: p.shots };
  };
  // 大きく見せるのは、逃がした中の一番の1匹。残りは小さく並べる
  for (const k of missed.slice(1)) others.push(smallCard(k, named(k, 'champ'), true));
  for (const k of missed.slice(0, 1)) {
    const marks = clues(k.bp), p = pair(k, marks, 300, 460), d = el('div', 'fish');
    d.append(p.box, el('p', 'mark yes', named(k, 'champ')), clueList(marks), pointBars(k.bp));
    $('missed').append(d); shots.push(p.shots);
    await nextTask();
  }
  for (const o of others) { $('missed').append(o.d); if (shots.length < 3) shots.push(o.shots); }
  for (const k of [entrant, ...everKept.filter((q) => q !== entrant && !missed.includes(q))]) {
    const good = isChampion(k.bp), c = smallCard(k, k === gift ? t('gift') : named(k, good ? 'champ' : 'almost'), good);
    $('picks').append(c.d);
    if (!missed.length && shots.length < 3) shots.push(c.shots);
    await nextTask();
  }
  // うまくなっているかを、的中率の変化で見せる
  const logKey = pondNo === 2 ? 'history2' : 'history', log = store.get(logKey, []);
  log.push(hits / goal);
  store.set(logKey, log.slice(-200));
  $('trend').hidden = log.length < 2;
  $('bars').replaceChildren(...log.slice(-10).map((v) => { const d = el('div'), i = el('i'); i.style.height = `${4 + v * 76}px`; d.append(el('b', '', String(Math.round(v * 100))), i); return d; }));
  $('breakdown').append(...(redone ? [el('span', '', t('redone', { n: redone }))] : []));
  lastShare = { redone, shots, hits, all: goal, missed: missed.length, won: won(), score, file: null };
  if (run !== resultRun) return;
  document.querySelector('.result').scrollTop = 0;
  setState('result');
  sound.scene(null, false);
  music('title');
  clearFish();
  await refill();
  lastShare.file = await shareImage(lastShare);
}

// ---- シェア。逃がした名魚の、稚魚と大人を並べた画像を付ける ----
async function shareImage({ shots, all, missed, hits }) {
  try {
    const c = document.createElement('canvas'), x = c.getContext('2d'), S = 1080, n = shots.length;
    c.width = S; c.height = S;
    x.fillStyle = '#0b3a31'; x.fillRect(0, 0, S, S);
    const top = 230, H = S - top - 40, w = (S - 80 - (n - 1) * 20) / n;
    shots.forEach((pairOf, i) => pairOf.forEach((img, j) => {
      const bw = w / 2, bx = 40 + i * (w + 20) + j * bw, k = Math.max(bw / img.width, H / img.height) * (n === 1 ? 0.75 : 1);
      x.save(); x.beginPath(); x.rect(bx, top, bw, H); x.clip();
      x.fillStyle = j ? '#0d4a3d' : '#cfe3e3'; x.fillRect(bx, top, bw, H);
      const s = Math.min(k, H / img.height);
      x.drawImage(img, bx + (bw - img.width * s) / 2, top + (H - img.height * s) / 2, img.width * s, img.height * s);
      x.restore();
    }));
    const family = `${getComputedStyle(document.documentElement).getPropertyValue('--display')}, serif`;
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.direction = document.documentElement.dir;
    const line = (s, y, size) => { do { x.font = `700 ${size}px ${family}`; size -= 2; } while (x.measureText(s).width > S - 80 && size > 20); x.fillText(s, S / 2, y); };
    line(missed ? t('away', { n: missed }) : t('got', { a: hits, b: all }), 110, 72);
    line(t('title'), 185, 42);
    const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.9));
    return new File([blob], 'koi.jpg', { type: 'image/jpeg' });
  } catch { return null; }
}
// アプリでは、端末の共有メニューを出す。画像は一時的な置き場に書いてから渡す
async function shareNative(file, text, url) {
  const files = [];
  try {
    const data = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = no; r.readAsDataURL(file); });
    files.push((await plugin('Filesystem').writeFile({ path: 'koi.jpg', data, directory: 'CACHE' })).uri);
  } catch { /* 画像がなくても、文だけ送れる */ }
  try { await plugin('Share').share(files.length ? { text: `${text}\n${url}`, files } : { text, url }); } catch { /* 取りやめ */ }
}
async function share() {
  const s = lastShare, url = SHARE_URL;
  const text = [`${t('show')} ${t(s.won ? 'win' : 'second')}`, s.missed ? t('away', { n: s.missed }) : t('perfect'), t('got', { a: s.hits, b: s.all }), `${t('score')} ${s.score}`, ...(s.redone ? [t('redone', { n: s.redone })] : []), t('title'), SHARE_TAG].join('\n');
  if (plugin('Share')) { await shareNative(s.file, text, url); return; }
  try {
    if (navigator.share) {
      const withFile = { text: `${text}\n${url}`, files: [s.file] };
      if (s.file && navigator.canShare?.(withFile)) await navigator.share(withFile);
      else await navigator.share({ text, url });
      return;
    }
  } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(`${text}\n${url}`); } catch {
    const a = el('textarea'); a.value = `${text}\n${url}`; document.body.append(a); a.select(); document.execCommand('copy'); a.remove();
  }
  flash('toast', t('copied'));
}

// ---- 題名の画面で泳ぐ大人の鯉 ----
function updateDecor(dt) {
  const L = Math.min(9.5, stage.H * 0.46);
  decor.forEach((k, i) => {
    const w = clock * 0.16 + i * Math.PI, rx = Math.max(1.6, Math.min(stage.W * 0.26, 5)), rz = stage.H * 0.2;
    const x = Math.cos(w) * rx - 0.5, z = Math.sin(w) * rz, h = Math.atan2(Math.cos(w) * rz, -Math.sin(w) * rx);
    k.u.uPhase.value += dt * 3; k.u.uAmp.value = 0.09; k.u.uTurn.value = -0.22;
    k.place(x, -0.3 - i * 2, z, h, L * (1 - i * 0.18));
  });
}

// ---- 自分の池 ----
let myKoi = [], myPage = 0;
function openPond() {
  if (!ready) return;
  sound.unlock();
  clearFish();
  for (const d of decor) d.group.visible = false;
  stage.u.uShow.value = 0; stage.u.uWipe.value = 1; stage.bubbleU.uOn.value = 0.2;
  stage.lilies.visible = true;
  myPage = 0; fillPond();
  $('card').hidden = true;
  setState('mypond');
  sound.scene('summer', false);
  music('title');
}
function fillPond() {
  for (const k of myKoi) k.dispose();
  const list = store.get('koi', []).reverse(), N = stage.light ? Math.min(8, CONFIG.pondShown) : CONFIG.pondShown, pages = Math.max(1, Math.ceil(list.length / N));
  myPage %= pages;
  $('more').hidden = pages < 2; $('empty').hidden = list.length > 0;
  myKoi = list.slice(myPage * N, (myPage + 1) * N).map((o, i) => {
    const k = new Koi(o.bp);
    Object.assign(k, { won: o.won, x: (Math.random() - 0.5) * (stage.W - 4), z: (Math.random() - 0.5) * (stage.H - 6), h: Math.random() * 6.28, turn: 0, wish: 0, wishAt: 0, y: -0.4 - i * 0.55, len: 4.6 + (i % 3) * 0.5 });
    k.grow = 1; k.u.uPond.value = 1; deep(k, k.y); stage.pond.add(k.group);
    return k;
  });
}
function closePond() {
  for (const k of myKoi) k.dispose();
  myKoi = []; stage.lilies.visible = false;
  goHome();
}
function updatePond(dt) {
  for (const k of myKoi) {
    if ((k.wishAt -= dt) < 0) { k.wishAt = 1.5 + Math.random() * 3; k.wish = (Math.random() - 0.5) * 0.7; }
    const hx = stage.W / 2 - 1.8, hz = stage.H / 2 - 2.6;
    let want = k.wish;
    if (Math.abs(k.x) > hx || Math.abs(k.z) > hz) {
      const to = Math.atan2(-k.z, -k.x);
      want = clamp(Math.atan2(Math.sin(to - k.h), Math.cos(to - k.h)) * 1.2, -0.9, 0.9);
    }
    k.turn += (want - k.turn) * Math.min(1, dt * 2);
    k.h += k.turn * dt; k.x += Math.cos(k.h) * 0.75 * dt; k.z += Math.sin(k.h) * 0.75 * dt;
    k.u.uPhase.value += dt * 3; k.u.uAmp.value = 0.085; k.u.uTurn.value = clamp(-k.turn * 0.4, -0.4, 0.4);
    k.place(k.x, k.y, k.z, k.h, k.len);
  }
}
function tapPond(px, py) {
  if (!$('card').hidden) return;
  const p = stage.toWorld(px, py), k = [...myKoi].sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0];
  if (!k || Math.hypot(k.x - p.x, k.z - p.z) > k.len * 0.5) return;
  const d = el('div', 'fish');
  d.append(pair(k, [], 260, 360).box, el('p', `mark ${k.won ? 'yes' : ''}`, `${t(`v_${k.bp.variety}`)} · ${t(k.won ? 'win' : 'second')}`), pointBars(k.bp));
  $('cardBody').replaceChildren(d); $('card').hidden = false;
  sound.play('drop');
}
function goHome() {
  clearFish();
  stage.u.uShow.value = 0; stage.u.uWipe.value = 1; stage.bubbleU.uOn.value = 0.25;
  for (const d of decor) d.group.visible = true;
  setState('title');
  sound.scene(null, false);
  music('title');
  startLabel();
}

// ---- 毎フレーム ----
let last = 0, slow = 0, frames = 0, spent = 0, lost = false, odd = false;
function frame(now) {
  requestAnimationFrame(frame);
  const raw = (now - last) / 1000; last = now;
  if (lost || document.hidden || state === 'busy') return;
  if (!ready && (odd = !odd)) return; // 読み込み中は1枚おきに描き、手を読み込みに回す
  if (state === 'result' || state === 'howto' || state === 'pause') return; // 紙の画面の裏では描かない
  const dt = Math.min(0.05, raw);
  clock += dt; shared.uTime.value = clock;
  if (state === 'title') updateDecor(dt);
  if (state === 'play') { updateFish(dt); updatePlay(Math.min(0.25, raw)); }
  if (state === 'grow') updateGrow(dt);
  if (state === 'final') updateFinal(Math.min(0.25, raw));
  if (state === 'show' || state === 'offer') updateShow(dt);
  if (state === 'offer') updateOffer(Math.min(0.25, raw));
  if (state === 'mypond') updatePond(dt);
  stage.render();
  if (ready && !filling && raw < 0.2) pace(raw);
}

// もたつく端末では、画質を段階的に下げる。下げても速くならないとき（省電力で毎秒30枚に
// 固定されているときなど）は、元の画質に戻して、その回は触らない
const FORCED = query.get('q');
let locked = FORCED !== null, base = null;
function pace(raw) {
  if (locked) return;
  frames++; spent += raw;
  if (frames < 45) return;
  const avg = (spent / frames) * 1000; frames = 0; spent = 0;
  if (base && stage.level - base.level >= 2 && avg > base.avg * 0.9) { locked = true; setQuality(base.level); return; }
  slow = avg > 23 ? slow + 1 : 0;
  if (slow < 2) return;
  slow = 0;
  base ??= { avg, level: stage.level };
  if (stage.level >= 3) { locked = true; return; }
  setQuality(stage.level + 1);
}
function setQuality(n) {
  stage.setLevel(n);
  for (const k of [...all, ...decor, ...myKoi]) k.shadow.visible = stage.shadows;
  store.set('level', stage.level);
  stage.render(); // 大きさを変えると画面が消えるので、すぐ描き直す
}

function renderHow() {
  $('privacy').href = `https://techgym.jp/privacy-policy${lang() === 'ja' ? '' : '-en'}/`;
  $('rule').textContent = t('h_rule', { m: CONFIG.fryCount, n: CONFIG.champions, s: CONFIG.seconds });
  // 見本の名魚を1匹、4つの見どころ全部に丸を付けて見せる
  const k = new Koi(makeRound(20260).find(isChampion)), marks = clues(k.bp, TRAITS);
  $('example').className = $('example2').className = 'fish';
  $('example').replaceChildren(pair(k, marks, 300, 460).box, clueList(marks));
  k.dispose();
  const q = new Koi(makeRound(20261, { sanke: true }).find((b) => isChampion(b) && b.variety === 'sanke')), m2 = clues(q.bp, ['sumi']);
  $('example2').replaceChildren(pair(q, m2, 300, 460).box, clueList(m2));
  q.dispose();
}

// web-only:start
function buildTune() {
  const box = $('tune'); box.hidden = false;
  box.append(el('h3', '', '調整（この端末だけに保存）'));
  for (const [k, o] of Object.entries(TUNABLE)) {
    const l = el('label'), v = el('b', '', String(CONFIG[k])), s = el('span', '', `${o.label}：`), i = el('input');
    Object.assign(i, { id: `tune-${k}`, type: 'range', min: o.min, max: o.max, step: o.step, value: CONFIG[k] });
    i.oninput = () => { CONFIG[k] = +i.value; v.textContent = i.value; store.set('tune', Object.fromEntries(Object.keys(TUNABLE).map((q) => [q, CONFIG[q]]))); };
    // 見えやすさは稚魚を作るときに効くので、次の12匹を作り直す
    i.onchange = async () => { if (k !== 'clue' || !upcoming) return; discard(upcoming); upcoming = null; await refill(); };
    s.append(v); l.append(s, i); box.append(l);
  }
  const b = el('button', '', '調整と的中率の記録を消す');
  b.onclick = () => { store.set('tune', {}); store.set('history', []); store.set('history2', []); location.reload(); };
  box.append(b);
}
// web-only:end

function soundLabel() { $('sound').textContent = t(store.get('muted', false) ? 'sound_off' : 'sound_on'); }
function startLabel() {
  soundLabel();
  for (const no of [1, 2]) {
    $(`pond${no}`).querySelector('b').textContent = t(ready || no !== pondNo ? ['easy', 'hard'][no - 1] : 'loading');
    $(`pond${no}`).disabled = !ready;
  }
}
const loadBar = (no) => (x) => { $(`pond${no}`).lastElementChild.style.width = `${x * 100}%`; };
let choosing = false;
async function choosePond(no) {
  if (!ready || choosing) return;
  choosing = true;
  sound.unlock();
  pondNo = no; store.set('pond', no);
  await refill(loadBar(no));
  loadBar(no)(0); choosing = false;
  if (state === 'title') viaAd(startGame);
}

async function boot() {
  setLanguage(pickLanguage([query.get('lang'), store.get('lang', null), ...(navigator.languages || [navigator.language])]));
  startLabel();
  for (const [k, l] of Object.entries(LANGS)) $('lang').append(Object.assign(el('option', '', l.name), { value: k, lang: k }));
  $('lang').value = lang();
  $('lang').onchange = () => { setLanguage($('lang').value); store.set('lang', lang()); startLabel(); };
  const light = matchMedia('(pointer: coarse)').matches || Math.min(screen.width, screen.height) < 600;
  try { stage = new Stage($('view'), light && FORCED !== 'high'); } catch { $(`pond${pondNo}`).querySelector('b').textContent = t('nogl'); return; }
  // 前回重かった端末は、1段だけ上げて始める（たまたま重かっただけなら、元に戻れる）
  stage.setLevel(FORCED === null ? store.get('level', 0) - 1 : Number(FORCED) || 0);
  prepareGeometry(stage.light);
  decor = makeRound(7).filter(isChampion).slice(0, 2).map((bp) => new Koi(bp));
  for (const d of decor.slice().reverse()) { d.grow = 1; d.u.uPond.value = 1; deep(d, -0.3 - 2 * decor.indexOf(d)); stage.pond.add(d.group); }
  stage.u.uWipe.value = 1; stage.bubbleU.uOn.value = 0.25;
  requestAnimationFrame((n) => { last = n; frame(n); });

  // どんな鯉が泳ぐ池か、ボタンに絵で見せる
  [[1, 'kohaku', '#cf1f12'], [2, 'sanke', '#1d2422']].forEach(([no, variety, bg]) => {
    const k = new Koi(makeRound(20261, { sanke: true }).find((b) => isChampion(b) && b.variety === variety));
    const { canvas } = snapshot(stage.renderer, k, 1, 96, 220, bg), c = el('canvas'), x = c.getContext('2d');
    c.width = 220; c.height = 96; x.translate(0, 96); x.rotate(-Math.PI / 2); x.drawImage(canvas, 0, 0);
    $(`pond${no}`).prepend(c); k.dispose();
  });
  const step = (from, to) => (x) => loadBar(pondNo)(from + (to - from) * x);
  sound.mute(store.get('muted', false));
  await sound.prepareSounds(step(0, 0.6));
  upcoming = await prepareRound(step(0.6, 0.95));
  // 影と桶のシェーダーも先に用意し、始まった瞬間に引っかからないようにする
  for (const k of upcoming.first) stage.tub.add(k.group);
  stage.net.visible = true;
  stage.renderer.compile(stage.tub, stage.camera);
  stage.net.visible = false;
  for (const k of upcoming.first) k.group.removeFromParent();
  loadBar(pondNo)(0); ready = true; startLabel();
}

$('pond1').onclick = () => choosePond(1);
$('pond2').onclick = () => choosePond(2);
$('mine').onclick = $('toPond').onclick = openPond;
$('home').onclick = () => viaAd(goHome);
$('resume').onclick = resume;
$('quit').onclick = quit;
$('redoGo').onclick = takeOffer;
$('redoNo').onclick = () => { if (offer && !offer.busy) closeOffer(); };
$('sound').onclick = () => { const on = store.get('muted', false); store.set('muted', !on); sound.mute(!on); sound.unlock(); soundLabel(); if (on) sound.play('shishi'); };
$('leave').onclick = closePond;
$('more').onclick = () => { myPage++; fillPond(); };
$('closeCard').onclick = () => { $('card').hidden = true; };
$('again').onclick = async () => {
  sound.unlock();
  $('again').disabled = true;
  await refill();
  $('again').disabled = false;
  viaAd(startGame);
};
$('share').onclick = share;
$('decide').onclick = decide;
$('how').onclick = () => { if (!stage) return; renderHow(); document.querySelector('.howto').scrollTop = 0; setState('howto'); };
$('back').onclick = () => viaAd(() => setState('title'));
$('view').addEventListener('pointerdown', (e) => { 
  if (state === 'play' && closing < 0) tap(e.clientX, e.clientY);
  else if (state === 'mypond') tapPond(e.clientX, e.clientY);
  else if (state === 'final') tapFinal(e.clientX, e.clientY);
  else if (state === 'show' && beat >= 6) endShow(); // 最後まで見たら、タップで先へ
});
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { if (state === 'pause') resume(); else pause(); return; }
  if (e.key !== 'Enter' || e.repeat || e.target.closest('button,select,input')) return;
  if (state === 'title') choosePond(pondNo); else if (state === 'play' && kept.length) decide(); else if (state === 'show' && beat >= 6) endShow(); else if (state === 'result') $('again').click();
});
let resizing;
addEventListener('resize', () => {
  clearTimeout(resizing);
  resizing = setTimeout(() => { if (!stage) return; stage.resize(); layoutUi(); if (state === 'show') layoutShow(); }, 120);
});
// ほかのアプリに切り替えたあとなどに、端末が3Dの記憶を捨てることがある。戻ったら背景を描き直す
$('view').addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; });
$('view').addEventListener('webglcontextrestored', () => setTimeout(() => { lost = false; stage.applyRatio(); }));
// 題名の画面で最初に触れたときから、曲を流す（それより前は、ブラウザが音を許さない）
addEventListener('pointerup', () => { sound.wake(); if (ready && state === 'title' && !store.get('muted', false)) { sound.unlock(); music('title'); } }, true);
// 別のアプリに切り替えたら、一時停止して音も止める（広告の表示中は、広告の側が音を止める）
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { pause(); sound.pause(true); } else if (!Ads.showing && state !== 'pause') sound.pause(false);
});
Ads.hooks.pause = () => sound.pause(true);
Ads.hooks.resume = () => { if (!document.hidden && state !== 'pause') sound.pause(false); };
Ads.hooks.banner = (on) => document.body.classList.toggle('banner', on);

// Android の戻るボタン
plugin('App')?.addListener('backButton', () => {
  if (waiting || Ads.showing) return;
  if (state === 'pause') resume();
  else if (PAUSABLE.includes(state)) pause();
  else if (state === 'offer') { if (offer && !offer.busy) closeOffer(); }
  else if (state === 'howto') $('back').click();
  else if (state === 'mypond') { if ($('card').hidden) closePond(); else $('card').hidden = true; }
  else if (state === 'title' || state === 'result') plugin('App').exitApp();
});

// 遊び方のいちばん下に、版・プライバシーポリシー・広告の設定（EUなど）を置く
if (window.APP_VERSION !== 'dev') $('version').textContent = window.APP_VERSION;
Ads.setBanner(true); // 題名の画面から始まる
Ads.initDone.then(() => { $('adset').hidden = !Ads.privacyOptionsRequired; });
$('adset').onclick = () => Ads.showPrivacyOptions();
// web-only:start
if (tuning) buildTune();
window.koiGame = { get fish() { return fish; }, get firstTub() { return firstTub; }, get state() { return state; }, get stage() { return stage; }, get growing() { return growing.map((o) => o.k); }, get rival() { return rival; }, get missed() { return missed; }, get entrant() { return entrant; }, get myKoi() { return myKoi; }, points, isChampion, tap }; // 自動テスト用
// web-only:end
boot();
