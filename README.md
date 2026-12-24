# 錦鯉の目利き

桶を泳ぐ紅白の稚魚から、名魚に育つ子を10秒で見抜く、縦画面の3Dゲーム。

初夏の選別 → 秋の選別（残した鯉＋新しい鯉）→ 最後の1匹 → 品評会でお隣の鯉と対決 → 答え合わせ。お隣は、見送った中で一番の鯉を出してくる。

- やさしい：紅白だけ
- むずかしい：大正三色が混ざる。稚魚の「うっすらした影」が、のちの黒になる
- 自分の池：品評会に出した鯉が残って泳ぐ（端末の中だけに保存、100匹まで）

- 遊ぶ：https://techgymjp.github.io/nishiki/
- 調整つきで遊ぶ：https://techgymjp.github.io/nishiki/?tune （「遊び方」の一番下につまみが出る）
- 言語を決めて開く：`?lang=en` など

ビルドは不要で、`main` の中身がそのまま GitHub Pages で公開される。

| ファイル | 役割 |
|---|---|
| `js/config.js` | 調整する数値のすべて（手がかりの見えやすさ、泳ぐ速さ、制限時間など） |
| `js/blueprint.js` | 1匹ごとの設計図、名魚の条件、模様、答え合わせの丸の位置 |
| `js/koi.js` | 設計図から稚魚と大人の姿を作る |
| `js/scene.js` | 桶、水面、池、網、端末に合わせた画質 |
| `js/game.js` | 進行、操作、結果、シェア |
| `js/i18n.js` | 20言語の文言 |
| `js/sound.js` | 音の合成（音声ファイルは使わない） |
| `js/music.js` | BGM（このゲームのための自作曲。場面ごとの譜面） |
| `js/ads.js` | アプリ版の広告（Web 版では何もしない） |
| `scripts/` | アプリ用のファイル作り、書体と短いアプリ名の作成、仮想スマホでの起動確認 |

文言（`js/i18n.js`）を変えたら、`node scripts/fetch-fonts.mjs`（使う文字だけの書体を作り直す）を動かす。題名を変えたときは `node scripts/app-names.mjs` も。

手元で動かす：`npm start`（http://localhost:8080 ）。確認：`npm test`。

three.js 0.180.0（MIT）を `vendor/` に同梱。
`fonts/` の書体（Yuji Syuku、Alegreya、Gowun Batang、LXGW WenKai TC、Trirong、Amiri、Tiro）は SIL Open Font License 1.1。

## Android アプリ

[Capacitor](https://capacitorjs.com/) でゲームのファイルをアプリに同梱している（オフラインで遊べる）。構成は techgymjp/jet-fighter の `docs/ANDROID_PORTING.md` と同じ。

- パッケージ名：`jp.techgym.nishiki`
- 縦画面・全画面・遊んでいる間は画面を消さない
- 戻るボタン：遊んでいる間は一時停止（停止中なら再開）、遊び方と自分の池では1つ前へ、題名と結果ではアプリを終了
- 別のアプリに切り替えると、一時停止して音も止める
- シェアは Android の共有メニュー（画像つき）
- 広告（AdMob）
  - バナー：題名・遊び方・一時停止・結果の画面の下
  - 全画面広告：遊び始めるとき、題名へ戻るとき、一時停止からの再開、結果画面の「もう1回」
  - リワード広告：見送った名魚に品評会で負けたとき、その鯉がいた桶から選びなおせる（1ゲーム1回）。その選別からの成績を取り消し、同じ12匹で再現する。使ったことは結果画面とシェア文に出る
- 版（ビルド番号）、プライバシーポリシー、広告の設定（EU など）は「遊び方」のいちばん下

ビルドは GitHub Actions（`.github/workflows/android.yml`）で行う。

1. `npm ci` → `npm test` → `npm run build:app` → `npx cap sync android` → `./gradlew assembleDebug`
2. `main` なら、Release `android-latest` の `nishiki.apk` を差し替える（動作確認用・テスト広告）
   - リリース画面：https://github.com/techgymjp/nishiki/releases/tag/android-latest
   - APK 直接：https://github.com/techgymjp/nishiki/releases/latest/download/nishiki.apk

   ![リリース画面の QR コード](docs/apk-qr.png)
3. GitHub Secrets に署名鍵（`ANDROID_KEYSTORE_BASE64` / `ANDROID_KEYSTORE_PASSWORD` / `ANDROID_KEY_ALIAS` / `ANDROID_KEY_PASSWORD`）があれば、Google Play 用の署名付き AAB を作り、Artifact `nishiki-release-aab` に上げる
4. 仮想のスマホで起動し、画面を Artifact `nishiki-smoke` に残す

AdMob のアプリ ID は `scripts/app-names.mjs`（`strings.xml` を作る元）、本番の広告ユニット ID は `js/ads.js` の `UNITS.android.production` に入れる。本番の広告が出るのは Google Play 用の AAB だけで、確認用 APK はテスト広告。

ストアの掲載文と画像は `docs/store/`。

## ライセンス

著作権はテックジム株式会社に帰属します（All rights reserved）。許可なく複製・改変・再配布、Web サイトやアプリとしての公開・販売はできません。テックジムの受講生が学習目的で複製・改変することは認めています。くわしくは `LICENSE`。同梱しているライブラリと書体は、それぞれのライセンスに従います。
