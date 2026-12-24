import test from 'node:test';
import assert from 'node:assert/strict';
import { LANGS, KEYS, pickLanguage } from '../js/i18n.js';

test('20言語すべてに、同じ項目と同じ差し込みがある', () => {
  assert.equal(Object.keys(LANGS).length, 20);
  const vars = (s) => [...s.matchAll(/\{\w\}/g)].map((m) => m[0]).sort().join();
  for (const [k, l] of Object.entries(LANGS)) {
    assert.equal(l.count, KEYS.length, k);
    for (const key of KEYS) {
      assert.ok(l.text[key].trim(), `${k}.${key}`);
      assert.equal(vars(l.text[key]), vars(LANGS.ja.text[key]), `${k}.${key}`);
    }
  }
});

test('端末の言語から選ぶ', () => {
  assert.equal(pickLanguage(['pt-BR']), 'pt');
  assert.equal(pickLanguage(['zh-TW']), 'zh-Hant');
  assert.equal(pickLanguage(['xx', 'ta-IN']), 'ta');
  assert.equal(pickLanguage(['xx']), 'en');
});

test('どの言語に切り替えても動き、書体のファイルがある', async () => {
  const { existsSync } = await import('node:fs');
  const { setLanguage, t, lang, FONTS } = await import('../js/i18n.js');
  const root = { style: { setProperty() {} } };
  globalThis.document = { documentElement: root, querySelectorAll: () => [] };
  for (const k of Object.keys(LANGS)) {
    setLanguage(k);
    assert.equal(lang(), k);
    assert.ok(t('title').length > 3 && document.title, k);
    assert.ok(existsSync(new URL(`../fonts/${(FONTS[k] || FONTS.en).file}.woff2`, import.meta.url)), k);
  }
  delete globalThis.document;
});
