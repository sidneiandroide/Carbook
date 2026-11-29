#!/usr/bin/env bash
set -euo pipefail
trap 'adb logcat -d -s CarBookTest chromium AndroidRuntime' ERR
adb install android/app/build/outputs/apk/debug/app-debug.apk
adb install android/app/build/outputs/apk/androidTest/debug/app-debug-androidTest.apk
adb shell am instrument -w -e phase write br.carbook.app.test/br.carbook.app.SmokeInstrumentation | tee /tmp/carbook-test-write.txt
grep -q 'CARBOOK_TEST_OK: write' /tmp/carbook-test-write.txt
adb shell am force-stop br.carbook.app
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
adb shell am instrument -w -e phase read br.carbook.app.test/br.carbook.app.SmokeInstrumentation | tee /tmp/carbook-test-read.txt
grep -q 'CARBOOK_TEST_OK: read' /tmp/carbook-test-read.txt
