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
# 「やさしい」のボタンは、下から数えて 287dp のところ（バナー62、下の2段、むずかしい、の上）
focus() { adb shell dumpsys activity activities | grep -m1 -oE 'topResumedActivity=.*'; }
fail=0
expect() { if echo "$2" | grep -qE "$3"; then echo "OK：$1"; else echo "NG：$1 … $2" | cut -c1-600; fail=1; fi; }
tap $((W / 2)) $((H - 287 * D / 160)); sleep 5; shot 2-ad
expect 'やさしいを押すと、テスト用の全画面広告が開く' "$(focus)" 'AdActivity'
for i in 1 2 3; do # 広告を閉じる
  sleep 5; focus | grep -q AdActivity || break
  adb shell input keyevent KEYCODE_BACK
done
sleep 3; shot 3-play
expect '広告を閉じるとゲームに戻る' "$(focus)" 'MainActivity'
adb shell input keyevent KEYCODE_BACK; sleep 3; shot 4-pause
adb shell uiautomator dump /sdcard/ui.xml > /dev/null 2>&1
expect '戻るボタンで一時停止になる' "$(adb shell cat /sdcard/ui.xml 2>&1)" 'Resume'
APP=$(adb shell pidof "$P")
adb logcat -d > smoke/logcat.txt
[ -n "$APP" ] || { echo 'アプリが落ちている'; grep -A20 'FATAL EXCEPTION' smoke/logcat.txt; exit 1; }
adb logcat -d --pid="$APP" > smoke/app.txt
grep -E "Capacitor/Console" smoke/app.txt | tail -20
if grep -E "FATAL EXCEPTION|Uncaught (Type|Reference|Syntax|Range)?Error|E Capacitor/Console" smoke/app.txt; then echo 'アプリの中でエラー'; exit 1; fi
exit $fail
