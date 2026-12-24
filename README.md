# 錦鯉の目利き（試作・段階1）

桶を泳ぐ紅白の稚魚12匹から、名魚に育つ3匹を10秒で見抜く、縦画面の3Dゲーム。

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

手元で動かす：`npm start`（http://localhost:8080 ）。確認：`npm test`。

three.js 0.180.0（MIT）を `vendor/` に同梱。
