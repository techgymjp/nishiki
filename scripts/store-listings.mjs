// docs/store/listings/<言語>.txt（1行目=アプリ名、2行目=簡単な説明、残り=詳しい説明）から listings.json を作り、決まりを確かめる
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { LANGS } from '../js/i18n.js';

const dir = new URL('../docs/store/listings/', import.meta.url);
export const GAME_LANG = { 'zh-TW': 'zh-Hant' };
// 順位・価格・宣伝・行動を促す言葉、死や売買の言葉は入れない（Google Play の決まりと企画の約束）
const NG = /無料|No\.? ?1|ナンバーワン|ランキング|ダウンロード|セール|死|処分|捨て|值|免費|下載|무료|다운로드|\bfree\b|download|gratis|gratuit|grátis|kostenlos|бесплатн|miễn phí|ücretsiz|ฟรี|مجان|मुफ़्त|বিনামূল্যে|مفت|\bbure\b|இலவச|\p{Extended_Pictographic}/iu;
const out = {}, bad = [];
for (const f of readdirSync(dir).filter((x) => x.endsWith('.txt')).sort()) {
  const k = f.slice(0, -4), [title, short, ...rest] = readFileSync(new URL(f, dir), 'utf8').trim().split('\n'), full = rest.join('\n').trim();
  const t = LANGS[GAME_LANG[k] || k.split('-')[0]].text;
  if (title.length > 30) bad.push(`${k} アプリ名 ${title.length}字`);
  if (short.length > 80) bad.push(`${k} 簡単な説明 ${short.length}字`);
  if (full.length < 3000 || full.length > 4000) bad.push(`${k} 詳しい説明 ${full.length}字`);
  const hit = `${title}\n${short}\n${full}`.match(NG); if (hit) bad.push(`${k} 使わない言葉「${hit[0]}」`);
  // ゲームの中にある言葉と一致しているか（文中で語形が変わる言語があるので、大文字小文字は区別しない）
  for (const w of ['easy', 'hard', 'mypond', 'show', 'v_kohaku', 'v_sanke']) if (!full.toLowerCase().includes(t[w].toLowerCase())) bad.push(`${k} ゲーム内の言葉「${t[w]}」がない`);
  out[k] = { title, short, full };
  console.log(k.padEnd(6), title.length, short.length, full.length, title);
}
writeFileSync(new URL('listings.json', dir), JSON.stringify(out, null, 1) + '\n');
if (bad.length) { console.error('\n直すところ:\n' + bad.join('\n')); process.exit(1); }
console.log(`${Object.keys(out).length}言語、問題なし`);
