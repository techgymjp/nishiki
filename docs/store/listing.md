# Google Play ストア掲載情報

20言語分を、`techgymjp/play-publisher` の Actions で登録する。

- パッケージ名：`jp.techgym.nishiki`（一度公開すると変更できない）
- カテゴリ：ゲーム ＞ シミュレーション（またはカジュアル）
- プライバシーポリシー：日本語 https://techgym.jp/privacy-policy/ ・英語 https://techgym.jp/privacy-policy-en/

| ファイル | 中身 |
|---|---|
| `listings/<言語>.txt` | 掲載文の元。1行目がアプリ名、2行目が簡単な説明、残りが詳しい説明（3000〜4000字） |
| `listings/listings.json` | 登録に使う形。`node scripts/store-listings.mjs` で作る（字数、使わない言葉、ゲーム内の言葉との一致も確かめる） |
| `captions.json` | スクリーンショットの見出し |
| `play/<言語>/screenshots/` | スクリーンショット（1080×1920、実際のゲーム画面に見出しをつけたもの） |
| `play/<言語>/feature-graphic.png` | フィーチャーグラフィック（1024×500） |
| `play/icon-512.png` | アイコン |
| `release-notes.json` | リリースノート |

掲載文には、順位、価格、「無料」、絵文字、行動を促す言葉を入れない（Google Play の決まり）。
