#!/usr/bin/env bash
# 仮想のスマホで起動し、題名 → 選別 → 戻るボタン（一時停止）まで進めて、画面と記録を smoke/ に残す
set -u
mkdir -p smoke
P=jp.techgym.nishiki
shot() { adb exec-out screencap -p > "smoke/$1.png"; }
tap() { adb shell input tap "$1" "$2"; }
adb install -r app-debug.apk || exit 1
adb logcat -c
adb shell am start -W -n "$P/.MainActivity"
sleep 45; shot 1-title
read -r W H < <(adb shell wm size | tail -1 | grep -oE '[0-9]+x[0-9]+' | tr x ' ')
D=$(adb shell wm density | tail -1 | grep -oE '[0-9]+')
# 「やさしい」のボタンは、下から数えて 287dp のところ（バナー62、下の2段、むずかしい、の上）
tap $((W / 2)) $((H - 287 * D / 160)); sleep 5; shot 2-ad
focus() { adb shell dumpsys activity activities | grep -m1 -oE 'topResumedActivity=.*' ; }
echo "押した直後: $(focus)"
sleep 7; adb shell input keyevent KEYCODE_BACK; sleep 4; shot 3-play   # 広告を閉じて選別へ
echo "広告を閉じた後: $(focus)"
adb shell input keyevent KEYCODE_BACK; sleep 3; shot 4-pause           # 戻るボタンで一時停止
echo "戻るボタンの後: $(focus)"
APP=$(adb shell pidof "$P")
adb logcat -d > smoke/logcat.txt
[ -n "$APP" ] || { echo 'アプリが落ちている'; grep -A20 'FATAL EXCEPTION' smoke/logcat.txt; exit 1; }
adb logcat -d --pid="$APP" > smoke/app.txt
grep -E "Capacitor/Console" smoke/app.txt | tail -20
if grep -E "FATAL EXCEPTION|Uncaught (Type|Reference|Syntax|Range)?Error|E Capacitor/Console" smoke/app.txt; then echo 'アプリの中でエラー'; exit 1; fi
echo '起動の確認：問題なし'
