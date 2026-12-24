import { CONFIG, TUNABLE } from './config.js';
import { TRAITS, makeRound, isChampion, clues, scores, total, clamp, lerp } from './blueprint.js';
import { Koi, prepareGeometry, snapshot, shared } from './koi.js';
import { Stage } from './scene.js';
import { LANGS, lang, t, pickLanguage, setLanguage } from './i18n.js';
import * as sound from './sound.js';

const $ = (id) => document.getElementById(id);
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(`nishiki.${k}`)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(`nishiki.${k}`, JSON.stringify(v)); } catch { /* 保存できなくても遊べる */ } },
};
const query = new URLSearchParams(location.search);
const tuning = query.has('tune');
if (tuning) Object.assign(CONFIG, store.get('tune', {}));
const nextTask = () => new Promise((r) => setTimeout(r));
const smooth = (x) => { const c = clamp(x, 0, 1); return c * c * (3 - 2 * c); };

let stage, state = 'title', ready = false, clock = 0;
let fish = [], kept = [], decor = [], upcoming = null;
let timeLeft = 0, lastTick = 0, nextGlare = 0, glareFrom = -99, growAt = 0, growing = [], gift = null, lastShare = null;

function setState(s) { state = s; document.body.dataset.state = s; }

// ---- 12匹の用意。模様づくりは重いので、題名や結果の画面のうちに少しずつ済ませる ----
async function prepareRound(onStep = () => {}) {
  const round = makeRound((Math.random() * 2 ** 32) >>> 0), list = [];
  for (const bp of round) { list.push(new Koi(bp)); onStep(list.length / round.length); await nextTask(); }
  return list;
}

function spawn(k) {
  const b = stage.tubBox;
  Object.assign(k, {
    x: b.x + (Math.random() - 0.5) * (b.hx * 2 - 3), z: b.z + (Math.random() - 0.5) * (b.hz * 2 - 3),
    h: Math.random() * 6.28, turn: 0, wish: 0, wishAt: 0, speed: 1, dart: 0, y: -0.25 - Math.random() * 0.6, slot: -1, hop: null,
  });
}

function swim(k, dt) {
  const b = stage.tubBox, s = CONFIG.swimSpeed;
  if ((k.wishAt -= dt) < 0) { k.wishAt = 0.6 + Math.random() * 1.5; k.wish = (Math.random() - 0.5) * 1.7; }
  if (Math.random() < CONFIG.dartChance * dt * s) k.dart = 1;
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
      k.place(k.x, -0.3, k.z, k.h, CONFIG.fryLength * (1 + 0.25 * Math.sin(Math.PI * e)));
      continue;
    }
    if (k.slot >= 0) {
      Object.assign(k, slotAt(k.slot));
      k.u.uPhase.value += dt * 4; k.u.uAmp.value = 0.08; k.u.uTurn.value *= 0.9;
    } else swim(k, dt);
    k.place(k.x, k.y, k.z, k.h, CONFIG.fryLength);
  }
}

// ---- 選ぶ ----
function startRound() {
  if (!ready || !upcoming) return;
  sound.unlock();
  clearFish();
  fish = upcoming; upcoming = null; kept = []; gift = null;
  for (const k of fish) { spawn(k); k.grow = 0; k.u.uPond.value = 0; k.shadow.visible = stage.quality > 0.7; stage.tub.add(k.group); }
  for (const d of decor) d.group.visible = false;
  stage.u.uWipe.value = 0; stage.bubbleU.uOn.value = 0;
  timeLeft = CONFIG.seconds; lastTick = Math.ceil(timeLeft);
  nextGlare = clock + 1.6; stage.u.uGlare.value.set(-99, 0);
  $('goal').textContent = t('goal', { n: CONFIG.champions });
  $('stamps').replaceChildren();
  layoutUi(); updateKeep();
  setState('play');
  sound.play('shishi', 1, 0.7);
}
function clearFish() { for (const k of fish) k.dispose(); fish = []; growing = []; }

function layoutUi() {
  const o = stage.okeBox, c = stage.toScreen(o.x, o.z - o.hz - 0.36), right = stage.toScreen(o.x + o.hx + 0.35, o.z);
  const edge = Math.min(innerWidth - 12, stage.toScreen(4.75, 0).x);
  $('keep').style.cssText = `left:${c.x}px;top:${c.y}px`;
  $('decide').style.cssText = `left:${(right.x + edge) / 2}px;top:${right.y}px;width:${edge - right.x}px`;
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
      const along = clamp(dx * c + dz * s, -0.35 * CONFIG.fryLength, 0.45 * CONFIG.fryLength);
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
  timeLeft -= dt;
  const n = Math.max(0, Math.ceil(timeLeft));
  if (n !== lastTick) {
    lastTick = n;
    if (n > 0) sound.play('tick', n <= 3 ? 1.5 : 1, n <= 3 ? 0.6 : 0.3);
  }
  if ($('time').textContent !== String(n)) { $('time').textContent = n; document.body.classList.toggle('hurry', n <= 3); }
  $('bar').style.transform = `scaleX(${Math.max(0, timeLeft / CONFIG.seconds)})`;
  // ときどき水面が光って、一部が見えにくくなる
  if (clock > nextGlare) { glareFrom = clock; nextGlare = clock + CONFIG.glareEvery * (0.8 + 0.4 * Math.random()); }
  const g = (clock - glareFrom) / CONFIG.glareSeconds, b = stage.tubBox;
  stage.u.uGlare.value.set(lerp(b.z - b.hz - 2, b.z + b.hz + 2, g), g < 1 ? CONFIG.glareStrength * Math.sin(Math.PI * clamp(g, 0, 1)) : 0);
  if (timeLeft <= 0) decide();
}

// ---- 育つ ----
function decide() {
  if (state !== 'play') return;
  if (!kept.length) { // 1匹もすくえなかったときは、お隣から1匹もらう
    gift = fish.find((k) => !isChampion(k.bp));
    gift.slot = 1; Object.assign(gift, slotAt(1)); kept = [gift];
  }
  for (const k of fish) k.hop = null;
  stage.net.visible = false; stage.u.uGlare.value.y = 0;
  growAt = clock;
  // 名魚は最後に判を押す
  const order = [...kept].sort((a, b) => total(a.bp) - total(b.bp));
  growing = [...kept].sort((a, b) => a.slot - b.slot).map((k, i) => {
    k.shadow.visible = false;
    stage.pond.add(k.group);
    return { k, col: i, from: { x: k.x, z: k.z, h: k.h }, rank: order.indexOf(k), stamped: false };
  });
  $('age').textContent = '';
  setState('grow');
  sound.play('grow', 4.6 / CONFIG.growSeconds, 0.9);
}

function updateGrow(dt) {
  const T = CONFIG.growSeconds, q = (clock - growAt) / T, n = growing.length;
  stage.u.uWipe.value = Math.min(1, smooth(q / 0.24) + 0.001);
  // 3年ぶんを、ぐん・ぐん・ぐんと3回に分けて育てる
  const p = clamp((q - 0.16) / 0.84, 0, 1) * 3, year = Math.min(2, Math.floor(p));
  const g = Math.min(1, (year + smooth((p - year) / 0.8)) / 3);
  const burst = p > 0 && p < 3 ? Math.sin(Math.PI * clamp((p - year) / 0.8, 0, 1)) : 0;
  if (q > 0.16) $('age').textContent = t('year', { n: year + 1 });
  stage.bubbleU.uOn.value = 0.25 + 0.75 * burst;
  const len = Math.min(stage.H * 0.5, 9.3), gap = Math.min(3.25, (stage.W - 0.2) / 3);
  for (const o of growing) {
    const { k, from } = o, e = smooth(q / 0.22);
    const x = lerp(from.x, (o.col - (n - 1) / 2) * gap, e) + Math.sin(clock * 0.9 + o.col * 2) * 0.07 * e;
    const z = lerp(from.z, -0.3, e) + Math.sin(clock * 0.7 + o.col) * 0.12 * e;
    const h = from.h + (Math.PI / 2) * e + Math.sin(clock * 0.8 + o.col * 1.7) * 0.035 * e;
    k.grow = g; k.u.uPond.value = smooth(q / 0.2);
    k.u.uPhase.value += dt * (3.4 + 7 * burst); k.u.uAmp.value = lerp(0.1, 0.07, g) + 0.06 * burst; k.u.uTurn.value *= 0.9;
    k.place(x, -0.3, z, h, lerp(CONFIG.fryLength, len, g) * (1 + 0.05 * burst));
    const at = T + 0.25 + o.rank * 0.6;
    if (!o.stamped && clock - growAt > at) {
      o.stamped = true;
      const s = document.createElement('span'), good = isChampion(k.bp), c = stage.toScreen((o.col - (n - 1) / 2) * gap, -0.3 + len * 0.5 + 1);
      s.className = good ? 'yes' : 'no'; s.textContent = t(good ? 'champ' : 'almost');
      s.style.cssText = `left:${c.x}px;top:${c.y}px`;
      $('stamps').append(s);
      sound.play(good ? 'win' : 'almost');
    }
  }
  if (clock - growAt > T + 1.7 + n * 0.6) showResult();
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
function points(bp) {
  const d = el('div', 'pts');
  for (const [k, v] of Object.entries(scores(bp))) {
    const c = el('div'), s = el('span'), i = el('i');
    s.append(el('span', '', t(k)), el('b', '', String(v))); i.style.setProperty('--v', `${v}%`);
    c.append(s, i); d.append(c);
  }
  return d;
}

let resultRun = 0;
async function showResult() {
  setState('busy');
  const run = ++resultRun;
  const champs = fish.filter((k) => isChampion(k.bp));
  const hits = kept.filter((k) => isChampion(k.bp)).length;
  const missed = champs.filter((k) => !kept.includes(k)).sort((a, b) => total(b.bp) - total(a.bp));
  $('head').textContent = missed.length ? t('away', { n: missed.length }) : t('perfect');
  $('got').textContent = t('got', { a: hits, b: champs.length });
  $('missed').replaceChildren(); $('picks').replaceChildren();
  const shots = [];
  if (missed.length) $('missed').append(Object.assign(el('p', '', t('pond')), { style: 'margin-bottom:12px' }));
  for (const k of missed) {
    const marks = clues(k.bp), p = pair(k, marks, 300, 460), d = el('div', 'fish');
    d.append(p.box, clueList(marks), points(k.bp));
    $('missed').append(d); shots.push(p.shots);
    await nextTask();
  }
  for (const k of kept) {
    const marks = clues(k.bp), p = pair(k, marks, 180, 340), d = el('div', 'fish small'), tx = el('div', 'txt'), good = isChampion(k.bp);
    tx.append(el('p', `mark ${good ? 'yes' : ''}`, k === gift ? t('gift') : t(good ? 'champ' : 'almost')), clueList(marks), points(k.bp));
    d.append(p.box, tx); $('picks').append(d);
    if (!missed.length) shots.push(p.shots);
    await nextTask();
  }
  // うまくなっているかを、的中率の変化で見せる
  const log = store.get('history', []);
  log.push(hits / champs.length);
  if (log.length > 200) log.splice(5, 1);
  store.set('history', log);
  const avg = (l) => Math.round((l.reduce((a, b) => a + b, 0) / l.length) * 100);
  $('rate').textContent = log.length >= 10 ? t('rate', { a: avg(log.slice(0, 5)), b: avg(log.slice(-5)) }) : '';
  lastShare = { shots, hits, all: champs.length, missed: missed.length, file: null };
  if (run !== resultRun) return;
  document.querySelector('.result').scrollTop = 0;
  setState('result');
  clearFish();
  upcoming = await prepareRound();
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
async function share() {
  const s = lastShare, url = location.origin + location.pathname;
  const text = [s.missed ? t('away', { n: s.missed }) : t('perfect'), t('got', { a: s.hits, b: s.all }), t('title')].join('\n');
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

// ---- 毎フレーム ----
let last = 0, slow = 0, frames = 0, spent = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const raw = (now - last) / 1000; last = now;
  if (document.hidden || state === 'busy') return;
  if (state === 'result' || state === 'howto') return; // 紙の画面の裏では描かない
  const dt = Math.min(0.05, raw);
  clock += dt; shared.uTime.value = clock;
  if (state === 'title') updateDecor(dt);
  if (state === 'play') { updateFish(dt); updatePlay(Math.min(0.25, raw)); }
  if (state === 'grow') updateGrow(dt);
  stage.render();
  // もたつく端末では、解像度と影を落とす
  if (raw < 0.2) { frames++; spent += raw; }
  if (frames === 30) {
    slow = spent / frames > 0.0235 ? slow + 1 : 0; frames = 0; spent = 0;
    if (slow >= 2 && query.get('q') !== 'high') {
      slow = 0;
      if (stage.lower()) {
        for (const k of fish) k.shadow.visible = k.shadow.visible && stage.quality > 0.7;
        stage.render(); // 大きさを変えると画面が消えるので、すぐ描き直す
      }
    }
  }
}

function renderHow() {
  $('rule').textContent = t('h_rule', { m: CONFIG.fryCount, n: CONFIG.champions, s: CONFIG.seconds });
  // 見本の名魚を1匹、4つの見どころ全部に丸を付けて見せる
  const k = new Koi(makeRound(20260).find(isChampion)), marks = clues(k.bp, TRAITS);
  $('example').className = 'fish';
  $('example').replaceChildren(pair(k, marks, 300, 460).box, clueList(marks));
  k.dispose();
}

function buildTune() {
  const box = $('tune'); box.hidden = false;
  box.append(el('h3', '', '調整（この端末だけに保存）'));
  for (const [k, o] of Object.entries(TUNABLE)) {
    const l = el('label'), v = el('b', '', String(CONFIG[k])), s = el('span', '', `${o.label}：`), i = el('input');
    Object.assign(i, { id: `tune-${k}`, type: 'range', min: o.min, max: o.max, step: o.step, value: CONFIG[k] });
    i.oninput = () => { CONFIG[k] = +i.value; v.textContent = i.value; store.set('tune', Object.fromEntries(Object.keys(TUNABLE).map((q) => [q, CONFIG[q]]))); };
    // 見えやすさは稚魚を作るときに効くので、次の12匹を作り直す
    i.onchange = async () => { const old = upcoming; if (k !== 'clue' || !old) return; upcoming = null; upcoming = await prepareRound(); old.forEach((q) => q.dispose()); };
    s.append(v); l.append(s, i); box.append(l);
  }
  const b = el('button', '', '調整と的中率の記録を消す');
  b.onclick = () => { store.set('tune', {}); store.set('history', []); location.reload(); };
  box.append(b);
}

function startLabel() { $('startLabel').textContent = t(ready ? 'start' : 'loading'); }

async function boot() {
  setLanguage(pickLanguage([query.get('lang'), store.get('lang', null), ...(navigator.languages || [navigator.language])]));
  startLabel();
  for (const [k, l] of Object.entries(LANGS)) $('lang').append(Object.assign(el('option', '', l.name), { value: k, lang: k }));
  $('lang').value = lang();
  $('lang').onchange = () => { setLanguage($('lang').value); store.set('lang', lang()); startLabel(); };
  const light = matchMedia('(pointer: coarse)').matches || Math.min(screen.width, screen.height) < 600;
  try { stage = new Stage($('view'), light && query.get('q') !== 'high'); } catch { $('startLabel').textContent = t('nogl'); return; }
  prepareGeometry(stage.light);
  decor = makeRound(7).filter(isChampion).slice(0, 2).map((bp) => new Koi(bp));
  for (const d of decor.slice().reverse()) { d.grow = 1; d.u.uPond.value = 1; d.shadow.visible = false; stage.pond.add(d.group); }
  stage.u.uWipe.value = 1; stage.bubbleU.uOn.value = 0.25;
  requestAnimationFrame((n) => { last = n; frame(n); });

  const step = (from, to) => (x) => { $('load').style.width = `${(from + (to - from) * x) * 100}%`; };
  await sound.prepareSounds(step(0, 0.6));
  upcoming = await prepareRound(step(0.6, 0.95));
  // 影と桶のシェーダーも先に用意し、始まった瞬間に引っかからないようにする
  for (const k of upcoming) stage.tub.add(k.group);
  stage.net.visible = true;
  stage.renderer.compile(stage.tub, stage.camera);
  stage.net.visible = false;
  for (const k of upcoming) k.group.removeFromParent();
  $('load').style.width = '0'; ready = true; $('start').disabled = false; startLabel();
}

$('start').onclick = startRound;
$('again').onclick = async () => {
  $('again').disabled = true;
  while (!upcoming) await new Promise((r) => setTimeout(r, 30));
  $('again').disabled = false;
  startRound();
};
$('share').onclick = share;
$('decide').onclick = decide;
$('how').onclick = () => { if (!stage) return; renderHow(); document.querySelector('.howto').scrollTop = 0; setState('howto'); };
$('back').onclick = () => setState('title');
$('view').addEventListener('pointerdown', (e) => { if (state === 'play') tap(e.clientX, e.clientY); });
addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' || e.repeat || e.target.closest('button,select,input')) return;
  if (state === 'title') startRound(); else if (state === 'play' && kept.length) decide(); else if (state === 'result') $('again').click();
});
let resizing;
addEventListener('resize', () => {
  clearTimeout(resizing);
  resizing = setTimeout(() => { if (!stage) return; stage.resize(); layoutUi(); }, 120);
});
document.addEventListener('visibilitychange', () => sound.pause(document.hidden));
if (tuning) buildTune();
window.koiGame = { get fish() { return fish; }, get state() { return state; }, get stage() { return stage; }, isChampion, tap }; // 自動テスト用
boot();
