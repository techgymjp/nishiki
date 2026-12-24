// ゲームのファイルを www/ にまとめる
//   npm run build     … Web 版と同じもの
//   npm run build:app … アプリ用（APP_BUILD=1）。Web 版だけの部分（調整欄、自動テスト用の口）を取り除く
// Web 版だけの部分は、HTML は <!-- web-only --> … <!-- /web-only -->、JS は // web-only:start … // web-only:end で囲む
// （GitHub Pages は main の中身をそのまま公開するので、Web 版の公開にこの作業は要らない）
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { extname, join } from 'node:path';

const root = fileURLToPath(new URL('..', import.meta.url)), out = join(root, 'www');
rmSync(out, { recursive: true, force: true });
mkdirSync(out);
for (const item of ['index.html', 'manifest.webmanifest', 'icon.png', 'icons', 'css', 'js', 'fonts', 'vendor']) cpSync(join(root, item), join(out, item), { recursive: true });

const APP = process.env.APP_BUILD === '1';
if (APP) {
  const strip = {
    '.html': /[ \t]*<!-- web-only -->[\s\S]*?<!-- \/web-only -->[ \t]*\n?/g,
    '.js': /[ \t]*\/\/ web-only:start[\s\S]*?\/\/ web-only:end[ \t]*\n?/g,
  };
  const banned = [/web-only/, /koiGame/, /buildTune/, /play\.google\.com/i, /apps\.apple\.com/i], problems = [];
  for (const name of ['index.html', ...readdirSync(join(out, 'js')).map((f) => join('js', f))]) {
    const file = join(out, name), text = readFileSync(file, 'utf8').replace(strip[extname(name)], '');
    writeFileSync(file, text);
    for (const b of banned) if (b.test(text)) problems.push(`${name}: ${b}`);
  }
  if (problems.length) { console.error(`アプリ用のファイルに Web 版だけの部分が残っています:\n  ${problems.join('\n  ')}`); process.exit(1); }
}
const mode = process.env.ADMOB_MODE === 'production' ? 'production' : 'test'; // Google Play 用だけ本番の広告
writeFileSync(join(out, 'js/ads-config.js'), `window.AD_MODE = '${mode}';\n`);
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const version = process.env.VERSION_CODE ? `v${process.env.VERSION_NAME || pkg.version} (build ${process.env.VERSION_CODE})` : 'dev';
writeFileSync(join(out, 'js/build-info.js'), `window.APP_VERSION = '${version}';\n`);
console.log(`www/ を作成（${APP ? 'アプリ' : 'Web'}、広告: ${mode}、版: ${version}）`);
