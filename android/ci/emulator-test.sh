#!/usr/bin/env bash
# اختبار التطبيق على محاكي أندرويد داخل GitHub Actions:
# 1) تثبيت النسخة الجديدة وتصوير الشاشات الأساسية
# 2) اختبار التحديث الذاتي من نسخة قديمة (2.0.1) للنسخة الجديدة
# 3) التحقق من أن ميزات التطبيق موجودة جوه الحزمة
set -x

PKG=io.github.invite_suq_mw.twa
ACT=$PKG/com.quran.adhkar.MainActivity
OLD_APK_URL=https://github.com/invite-souq-mw/quran-app/releases/download/v2.0.1/quran-adhkar.apk

shot() { adb exec-out screencap -p > "$1"; }
open_route() { adb shell am force-stop $PKG; adb shell am start -n $ACT --es route "$1"; sleep "$2"; }

# يرجّع إحداثيات أول عنصر فيه النص المطلوب
tap_text() {
  adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1
  adb pull /sdcard/ui.xml /tmp/ui.xml >/dev/null 2>&1
  python3 - "$1" <<'PY'
import sys, re, xml.etree.ElementTree as ET
want = sys.argv[1]
try:
    tree = ET.parse('/tmp/ui.xml')
except Exception:
    sys.exit(3)
for n in tree.iter('node'):
    txt = (n.get('text') or '') + ' ' + (n.get('content-desc') or '')
    if want in txt:
        m = re.findall(r'\d+', n.get('bounds') or '')
        if len(m) == 4:
            print((int(m[0]) + int(m[2])) // 2, (int(m[1]) + int(m[3])) // 2)
            sys.exit(0)
sys.exit(1)
PY
}

echo "=== 1) تثبيت النسخة الجديدة ==="
adb install -r out/quran-adhkar.apk || true
adb shell appops set $PKG REQUEST_INSTALL_PACKAGES allow || true
adb shell pm list packages | grep -i invite || true
adb shell dumpsys package $PKG | grep -i "versionCode\|versionName" | head -3 || true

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

echo "=== 2) اختبار التحديث الذاتي من 2.0.1 ==="
adb uninstall $PKG || true
curl -sSL -o /tmp/old.apk "$OLD_APK_URL"
ls -l /tmp/old.apk
adb install -r /tmp/old.apk || true
adb shell appops set $PKG REQUEST_INSTALL_PACKAGES allow || true
adb shell dumpsys package $PKG | grep -i versionCode | head -2 || true
adb logcat -c
adb shell am start -n $ACT
sleep 30
shot shot-9-old-version.png
echo "--- logcat (old version checking for update) ---"
adb logcat -d | grep -i UpdateManager | tail -12 || true

COORDS=$(tap_text "تحديث الآن")
echo "update-now button coords: [$COORDS]"
if [ -n "$COORDS" ]; then
  adb shell input tap $COORDS
fi
sleep 45
shot shot-10-after-download.png
adb logcat -d | grep -i UpdateManager | tail -12 || true

INST=$(tap_text "Update")
[ -z "$INST" ] && INST=$(tap_text "Install")
[ -z "$INST" ] && INST=$(tap_text "تحديث")
[ -z "$INST" ] && INST=$(tap_text "تثبيت")
echo "installer button coords: [$INST]"
if [ -n "$INST" ]; then
  adb shell input tap $INST
  sleep 30
fi
shot shot-11-after-install.png
echo "--- installed version after self-update ---"
adb shell dumpsys package $PKG | grep -i "versionCode\|versionName" | head -3 || true

echo "=== 3) إشعار الأذان بصوت المؤذن المختار ==="
adb shell am start -n $ACT --es route /settings
sleep 12
adb shell am force-stop $PKG
adb logcat -c
# إشعار فوري عبر أمر مباشر للتأكد من القناة والصوت
adb shell am broadcast -n $PKG/com.quran.adhkar.PrayerReceiver -a android.intent.action.BOOT_COMPLETED --es name "اختبار" || true
sleep 4
adb shell dumpsys notification --noredact 2>/dev/null | grep -i "adhan_\|حان وقت" | head -8 || true
shot shot-12-notification.png
adb logcat -d | grep -i "NotificationService\|adhan" | tail -10 || true
