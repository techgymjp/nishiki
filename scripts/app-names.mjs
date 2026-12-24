// ホーム画面に出る短い名前を、20言語の題名（js/i18n.js）から作る
import { mkdirSync, writeFileSync } from 'node:fs';
import { LANGS } from '../js/i18n.js';

const DIR = { en: [''], id: ['-in'], 'zh-Hant': ['-b+zh+Hant', '-zh-rTW', '-zh-rHK'] };
const extra = `    <string name="package_name">jp.techgym.nishiki</string>
    <string name="custom_url_scheme">jp.techgym.nishiki</string>
    <!-- AdMob のアプリ ID（Android アプリ「錦鯉の目利き」）。確認用 APK も同じ。確認用は広告ユニットのほうをテスト用にする -->
    <string name="admob_app_id">ca-app-pub-6411535997477460~5369217335</string>
`;
for (const [k, l] of Object.entries(LANGS)) {
  const name = l.text.title.split(/\s*[:：]/)[0].replace(/'/g, "\\'").replace(/&/g, '&amp;');
  for (const d of DIR[k] || [`-${k}`]) {
    const dir = new URL(`../android/app/src/main/res/values${d}/`, import.meta.url);
    mkdirSync(dir, { recursive: true });
    writeFileSync(new URL('strings.xml', dir), `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <string name="app_name">${name}</string>\n    <string name="title_activity_main">${name}</string>\n${k === 'en' ? extra : ''}</resources>\n`);
  }
  console.log(k, name);
}
