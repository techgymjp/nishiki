#!/usr/bin/env bash
# 仮想のスマホで起動し、題名 → 選別 → 戻るボタン（一時停止）まで進めて、画面と記録を smoke/ に残す
set -u
mkdir -p smoke
P=jp.techgym.nishiki
shot() { adb exec-out screencap -p > "smoke/$1.png"; }
tap() { adb shell input tap "$1" "$2"; }
adb install -r app-debug.apk || exit 1
adb logcat -c
adb shell settings put global hide_error_dialogs 1 # 仮想スマホ自身の「応答していません」でタップが奪われないようにする
adb shell settings put secure immersive_mode_confirmations confirmed # 「全画面表示中」の初回の案内も出さない
adb shell am start -W -n "$P/.MainActivity"
sleep 45; shot 1-title
read -r W H < <(adb shell wm size | tail -1 | grep -oE '[0-9]+x[0-9]+' | tr x ' ')
D=$(adb shell wm density | tail -1 | grep -oE '[0-9]+')
# 「やさしい」のボタンは、文字で見つからなければ、下から数えて 287dp のところ（バナー62、下の2段、むずかしい、の上）
# いま画面に出ている文字（1行に1つ：文字 <TAB> 中心x 中心y）
texts() {
  adb shell uiautomator dump /sdcard/ui.xml > /dev/null 2>&1
  adb shell cat /sdcard/ui.xml 2> /dev/null | python3 -c '
import re, sys
for n in re.findall(r"<node [^>]*>", sys.stdin.read()):
    t = re.search(r" text=\"([^\"]*)\"", n).group(1) or re.search(r" content-desc=\"([^\"]*)\"", n).group(1)
    b = list(map(int, re.findall(r"-?\d+", re.search(r"bounds=\"([^\"]*)\"", n).group(1))))
    if t: print(t, (b[0] + b[2]) // 2, (b[1] + b[3]) // 2, sep="\t")'
}
# 書いてある文字を探して押す。なければ何もしない
press() { local at; at=$(texts | grep -E "^($1)" | head -1 | cut -f2,3); [ -n "$at" ] && tap $at; }
focus() { adb shell dumpsys activity activities | grep -m1 -oE 'topResumedActivity=.*'; }
fail=0
expect() { if echo "$2" | grep -qE "$3"; then echo "OK：$1"; else echo "NG：$1 … $2" | cut -c1-600; fail=1; fi; }
for i in 1 2 3; do press 'Wait|Got it' || break; echo '重なった案内を閉じた'; sleep 3; done
echo "題名の画面の文字：$(texts | cut -f1 | tr '\n' '/')"
press 'Easy' || tap $((W / 2)) $((H - 287 * D / 160))
sleep 5; shot 2-ad
expect 'やさしいを押すと、テスト用の全画面広告が開く' "$(focus)" 'AdActivity'
for i in 1 2 3; do # 広告を閉じる
  sleep 5; focus | grep -q AdActivity || break
  press 'Wait|Got it|Close|Interstitial close' || adb shell input keyevent KEYCODE_BACK
done
sleep 3; shot 3-play
adb shell screencap /sdcard/a.png; sleep 1; adb shell screencap /sdcard/b.png # 動いていれば、2枚は違う絵になる
expect '選別の画面が動いている' "$(adb shell 'cmp -s /sdcard/a.png /sdcard/b.png && echo same || echo moving')" 'moving'
expect '広告を閉じるとゲームに戻る' "$(focus)" 'MainActivity'
adb shell input keyevent KEYCODE_BACK; sleep 3; shot 4-pause
expect '戻るボタンで一時停止になる' "$(texts | cut -f1 | tr '\n' '/')" 'Paused.*Resume'
APP=$(adb shell pidof "$P")
adb logcat -d > smoke/logcat.txt
[ -n "$APP" ] || { echo 'アプリが落ちている'; grep -A20 'FATAL EXCEPTION' smoke/logcat.txt; exit 1; }
adb logcat -d --pid="$APP" > smoke/app.txt
grep -E "Capacitor/Console" smoke/app.txt | tail -20
grep -o '同意確認ができませんでした.*' smoke/app.txt
# 次の2つは遊びに影響しないので除く：画面ができる前の余白の設定（Capacitor があとでやり直す）と、js/ads.js で受け止めている広告の失敗（理由は上に出す）
if grep -E "FATAL EXCEPTION|Uncaught (Type|Reference|Syntax|Range)?Error|E Capacitor/Console" smoke/app.txt | grep -vE 'Error injecting safe area CSS|Msg: \[object Object\]'; then echo 'アプリの中でエラー'; exit 1; fi
exit $fail
