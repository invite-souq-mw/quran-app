#!/usr/bin/env bash
# اختبار التطبيق على محاكي أندرويد داخل GitHub Actions
set -x

PKG=io.github.invite_suq_mw.twa
ACT=$PKG/com.quran.adhkar.MainActivity
OLD_APK_URL=https://github.com/invite-souq-mw/quran-app/releases/download/v2.0.1/quran-adhkar.apk

shot() { adb exec-out screencap -p > "$1"; }
open_route() { adb shell am force-stop $PKG; adb shell am start -n $ACT --es route "$1"; sleep "$2"; }

dump_ui() { adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1; adb pull /sdcard/ui.xml /tmp/ui.xml >/dev/null 2>&1; }

tap_text() {
  dump_ui
  python3 /tmp/find_node.py text "$1"
}

tap_id() {
  dump_ui
  python3 /tmp/find_node.py id "$1"
}

cat > /tmp/find_node.py <<'PYEOF'
import sys, re, xml.etree.ElementTree as ET
mode, want = sys.argv[1], sys.argv[2]
try:
    tree = ET.parse('/tmp/ui.xml')
except Exception:
    sys.exit(3)
for n in tree.iter('node'):
    txt = (n.get('text') or '') + ' ' + (n.get('content-desc') or '')
    rid = n.get('resource-id') or ''
    hay = txt if mode == 'text' else rid
    if want in hay:
        m = re.findall(r'\d+', n.get('bounds') or '')
        if len(m) == 4:
            print((int(m[0]) + int(m[2])) // 2, (int(m[1]) + int(m[3])) // 2)
            sys.exit(0)
sys.exit(1)
PYEOF

echo "=== 1) تثبيت النسخة الجديدة ==="
adb install -r out/quran-adhkar.apk || true
adb shell appops set $PKG REQUEST_INSTALL_PACKAGES allow || true
adb shell dumpsys package $PKG | grep -i "versionCode" | head -2 || true

open_route / 18
shot shot-1-home.png
open_route /mushaf 12
shot shot-2-mushaf.png
open_route /page/2 14
shot shot-3-page-kfgqpc.png
open_route /search 12
shot shot-4-search.png
open_route /wird 10
shot shot-5-wird.png
open_route /qibla 10
shot shot-6-qibla.png
open_route /notes 10
shot shot-7-notes.png
open_route /settings 12
shot shot-8-settings.png

echo "=== 2ب) صورة الآية ككارت (اختبار تشكيل الخط العربي) ==="
open_route card-test 10
shot shot-13-card.png

echo "=== 2ج) أرقام الآيات في المصحف: حجم ٢٨ وأكبر حجم ==="
open_route surah/1 8
shot shot-14-mushaf-28.png
for i in 1 2 3 4 5 6 7 8 9 10; do T=$(tap_text "تكبير الخط"); [ -n "$T" ] && adb shell input tap $T; sleep 1; done
sleep 3
shot shot-15-mushaf-max.png

echo "=== 2) اختبار التحديث الذاتي من 2.0.1 ==="
adb uninstall $PKG || true
curl -sSL -o /tmp/old.apk "$OLD_APK_URL"
ls -l /tmp/old.apk
adb install -r /tmp/old.apk || true
adb shell appops set $PKG REQUEST_INSTALL_PACKAGES allow || true
echo "--- version before update ---"
adb shell dumpsys package $PKG | grep -i versionCode | head -2 || true
adb logcat -c
adb shell am start -n $ACT
sleep 30
shot shot-9-old-version.png
adb logcat -d | grep -i UpdateManager | tail -6 || true

COORDS=$(tap_text "تحديث الآن")
echo "update-now button: [$COORDS]"
[ -n "$COORDS" ] && adb shell input tap $COORDS
sleep 45
shot shot-10-after-download.png
adb logcat -d | grep -i UpdateManager | tail -8 || true

echo "--- installer screen nodes ---"
dump_ui
python3 - <<'PY2' || true
import xml.etree.ElementTree as ET
try:
    t = ET.parse('/tmp/ui.xml')
except Exception:
    raise SystemExit(0)
for n in t.iter('node'):
    txt = (n.get('text') or '').strip()
    rid = (n.get('resource-id') or '').strip()
    if txt or rid:
        print('NODE', repr(txt), rid, n.get('bounds'))
PY2

INST=""
for label in "Update" "Install" "تحديث" "تثبيت" "UPDATE" "INSTALL" "Reinstall"; do
  INST=$(tap_text "$label")
  [ -n "$INST" ] && break
done
echo "installer button by text: [$INST]"
if [ -z "$INST" ]; then
  INST=$(tap_id "ok_button")
  [ -z "$INST" ] && INST=$(tap_id "button1")
  echo "installer button by id: [$INST]"
fi
if [ -n "$INST" ]; then
  adb shell input tap $INST
  sleep 35
fi
shot shot-11-after-install.png
DONE_BTN=$(tap_text "DONE")
[ -n "$DONE_BTN" ] && adb shell input tap $DONE_BTN
sleep 2
adb shell input keyevent KEYCODE_BACK || true
sleep 2
echo "--- version after self-update ---"
adb shell dumpsys package $PKG | grep -i "versionCode" | head -2 || true

echo "--- إعادة تثبيت النسخة الجديدة قبل اختبار الإشعار ---"
adb install -r -d out/quran-adhkar.apk || true
adb shell pm grant $PKG android.permission.POST_NOTIFICATIONS 2>/dev/null || true
adb shell dumpsys package $PKG | grep -i versionCode | head -2 || true

echo "=== 3) إشعار الأذان بصوت المؤذن المختار ==="
adb logcat -c
adb shell am force-stop $PKG
sleep 2
adb shell am start -n $ACT --ez testAdhan true --es setVoice adhan3
sleep 8
echo "--- channels (sound per voice) ---"
adb shell dumpsys notification --noredact 2>/dev/null | grep -i "NotificationChannel" -A8 | head -60 || true
echo "--- posted notification ---"
adb shell dumpsys notification --noredact 2>/dev/null | grep -i "io.github.invite_suq_mw" -A6 | head -40 || true
adb shell cmd statusbar expand-notifications || true
sleep 3
shot shot-12-notification.png
adb logcat -d | grep -i "UpdateManager" | tail -6 || true

echo "=== 4) سيناريو المستخدم: نسخة قديمة 2.3.3 + version.json الحقيقي ==="
curl -sL -o /tmp/old233.apk https://github.com/invite-souq-mw/quran-app/releases/download/v2.3.3/quran-adhkar.apk
ls -l /tmp/old233.apk
adb uninstall $PKG || true
adb install /tmp/old233.apk
adb shell cmd statusbar collapse || true
sleep 2
adb shell am start -n $ACT
sleep 14
shot shot-16-update-dialog.png
adb logcat -d | grep -i "UpdateManager" | tail -8 || true
