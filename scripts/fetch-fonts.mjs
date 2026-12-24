// 題名と印の書体を、ゲームで使う文字だけに絞って fonts/ に置く（アプリでも、通信がないときでも同じ見た目にするため）
//   node scripts/fetch-fonts.mjs … 文言（js/i18n.js）を変えたら、動かし直す
import { writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { LANGS, FONTS } from '../js/i18n.js';

const get = (url, ...o) => execFileSync('curl', ['-sSf', '-A', 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/130 Safari/537.36', ...o, url], { maxBuffer: 1 << 26 });
const files = {};
for (const [k, l] of Object.entries(LANGS)) {
  const f = FONTS[k] || FONTS.en;
  (files[f.file] ??= { ...f, text: '0123456789+-%/.,!?:・·— ' }).text += Object.values(l.text).join('');
}
let css = '/* scripts/fetch-fonts.mjs が作る。どの書体も SIL Open Font License 1.1 */\n';
for (const f of Object.values(files)) {
  const text = [...new Set([...f.text, ...f.text.toUpperCase()])].filter((c) => c >= ' ').join('');
  const sheet = get(`https://fonts.googleapis.com/css2?family=${f.family.replace(/ /g, '+')}:wght@${f.weight}&text=${encodeURIComponent(text)}`).toString();
  const urls = [...sheet.matchAll(/url\((.*?)\)/g)].map((m) => m[1]);
  if (urls.length !== 1) throw new Error(`${f.family}: ${urls.length}個に分かれた`);
  const data = get(urls[0]);
  writeFileSync(new URL(`../fonts/${f.file}.woff2`, import.meta.url), data);
  css += `@font-face{font-family:"${f.family}";font-weight:${f.weight === 400 ? '400 900' : f.weight};font-display:swap;src:url(../fonts/${f.file}.woff2) format("woff2")}\n`;
  console.log(f.family, data.length);
}
writeFileSync(new URL('../css/fonts.css', import.meta.url), css);
