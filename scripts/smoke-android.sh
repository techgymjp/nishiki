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
# ボタンの場所は、画面の大きさに対する割合で押す
read -r W H < <(adb shell wm size | tail -1 | grep -oE '[0-9]+x[0-9]+' | tr x ' ')
tap $((W / 2)) $((H * 60 / 100)); sleep 12; shot 2-after-tap
adb shell input keyevent KEYCODE_BACK; sleep 2; shot 3-back
adb shell input keyevent KEYCODE_BACK; sleep 9; shot 4-back-again
adb logcat -d > smoke/logcat.txt
grep -E "Capacitor/Console|FATAL|AndroidRuntime|Ads" smoke/logcat.txt | tail -60
adb shell pidof "$P" > /dev/null || { echo 'アプリが落ちている'; exit 1; }
! grep -E "FATAL EXCEPTION|Uncaught" smoke/logcat.txt
