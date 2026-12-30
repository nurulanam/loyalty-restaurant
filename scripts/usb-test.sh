#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
command -v adb >/dev/null || { echo 'Install adb and android-sdk-platform-tools-common on Ubuntu.' >&2; exit 1; }
adb devices -l
if ! adb -d get-state >/dev/null; then
  echo 'Connect exactly one USB phone, unlock it, enable USB debugging and approve this computer.' >&2
  exit 1
fi
npm test
npm run android:usb
(cd android && ./gradlew -PusbPractice :app:testDebugUnitTest :app:assembleDebug)
adb -d install -r android/app/build/outputs/apk/debug/app-debug.apk
adb -d shell am start -W -n cafe.tableclub.wallet.practice/cafe.tableclub.wallet.MainActivity
