import test from 'node:test';
import assert from 'node:assert/strict';
import { RECIPES } from '../js/sound.js';

test('どの音も、割れず、無音でもない', () => {
  for (const [name, [sec, f]] of Object.entries(RECIPES)) {
    const s = {}; let peak = 0;
    for (let k = 0; k < sec * 22050; k++) { const v = f(k / 22050, Math.random() * 2 - 1, s); assert.ok(Number.isFinite(v), name); peak = Math.max(peak, Math.abs(v)); }
    assert.ok(peak > 0.03 && peak <= 1.7, `${name} ${peak}`);
    console.log(name, peak.toFixed(2));
  }
});
