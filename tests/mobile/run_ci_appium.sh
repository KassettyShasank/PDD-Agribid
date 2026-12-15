#!/usr/bin/env bash
set -euo pipefail

mkdir -p reports/android-appium
adb wait-for-device
adb devices
adb install -r downloaded-apk/app-debug.apk
adb shell pm list packages com.agribid.app

appium --port 4723 > reports/android-appium/appium.log 2>&1 &
APPIUM_PID=$!

cleanup() {
  adb logcat -d > reports/android-appium/logcat.txt || true
  kill "$APPIUM_PID" 2>/dev/null || true
}
trap cleanup EXIT

for i in $(seq 1 30); do
  if curl -fsS http://127.0.0.1:4723/status >/dev/null 2>&1; then
    break
  fi
  sleep 1
done

curl -fsS http://127.0.0.1:4723/status >/dev/null

export APPIUM_SERVER_URL="http://127.0.0.1:4723"
export ANDROID_APK_PATH="$(pwd)/downloaded-apk/app-debug.apk"
export ANDROID_USE_INSTALLED_APK="true"
export REPORT_DIR="reports/android-appium"

set +e
pytest tests/mobile/test_android_appium.py -v -s --tb=short \
  --junitxml=reports/android-appium/android-appium-junit.xml \
  --html=reports/android-appium/android-appium-report.html \
  --self-contained-html
TEST_EXIT=$?
set -e

if [ "$TEST_EXIT" -ne 0 ]; then
  echo "=== FOCUSED WINDOW ==="
  adb shell dumpsys window | grep -E "mCurrentFocus|mFocusedApp" || true
  echo "=== APPIUM LOG TAIL ==="
  tail -n 80 reports/android-appium/appium.log || true
  echo "=== UI HIERARCHY DUMP (if any) ==="
  for f in reports/android-appium/android-screenshots/*.xml; do
    [ -f "$f" ] && echo "--- $f ---" && head -c 4000 "$f" || true
  done
  exit "$TEST_EXIT"
fi
