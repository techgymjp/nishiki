import test from 'node:test';
import assert from 'node:assert/strict';
import { THEMES, midi } from '../js/music.js';
import { RECIPES, STRINGS } from '../js/sound.js';

test('曲の長さがそろい、音階から外れた音がない', () => {
  const yo = [2, 4, 7, 9, 11], miyako = [2, 3, 7, 9, 10];
  for (const [name, m] of Object.entries(THEMES)) {
    assert.equal(m.lead.length % 32, 0, name);
    assert.equal(m.lead.length, m.bass.length, name);
    const scale = name === 'title' || name === 'summer' ? yo : miyako;
    for (const n of [...m.lead, ...m.bass]) if (n !== '-') assert.ok(scale.includes(midi(n) % 12), `${name} ${n}`);
  }
});

test('琴の弦は、計算どおりの高さで鳴る', () => {
  for (const [k, len] of Object.entries(STRINGS)) {
    const s = {}, f = RECIPES[k][1], d = Array.from({ length: 12000 }, (_, i) => f(i / 22050, 0, s)).slice(4000);
    // 10周ぶんずらしたときに、いちばん重なる長さを探す
    let best = 0, at = 0;
    for (let lag = len * 10 - 12; lag <= len * 10 + 18; lag++) { let c = 0; for (let i = 0; i < 5000; i++) c += d[i] * d[i + lag]; if (c > best) { best = c; at = lag; } }
    assert.ok(Math.abs(1200 * Math.log2(at / 10 / (len - 0.5))) < 8, `${k} ${at / 10}`);
  }
});
