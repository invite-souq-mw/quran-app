# قرآن وأذكار — الكود المصدري (2.3.5)

تطبيق قرآن كامل بيشتغل أوفلاين: مصحف ٦٠٤ صفحة، تلاوة، تفسير، أذكار ومسبحة، مواقيت صلاة وأذان، قبللة، بحث، ورد/ختمة، ملاحظات، مشاركة الآية كصورة، وتذكيرات.
نفس الكود بيشتغل نسختين: موقع ويب (PWA يتركب على الآيفون من Safari) وتطبيق أندرويد (WebView + كود أصلي للإشعارات والتحديث الذاتي).

## المحتويات
- `index.html`, `app.js`, `app.css`, `js/`, `css/`, `icons/`, `manifest.webmanifest`, `sw.js` — تطبيق الويب (Service Worker للأوفلاين).
- `data/` — نص القرآن والتفسير والترجمة (JSON). `data/surah/NNN.json` لكل سورة.
- `fonts/` — خطوط التطبيق (Amiri Quran، Cairo، Noto Kufi، وخط KFGQPC Uthmanic Hafs).
- `audio/` — أصوات الأذان التلاتة (المؤذن بيتغير من الإعدادات).
- `android/` — مشروع أندرويد كامل (Kotlin):
  - `app/src/main/java/com/quran/adhkar/` — `MainActivity` (WebView + جسر JS)، `PrayerReceiver` (إشعار الأذان وقنوات الصوت)، `PrayerAlarms`، `BootReceiver`، `UpdateManager` (التحديث الذاتي والتحقق من التوقيع).
  - `app/src/main/assets/` — نسخة الويب اللي بتتحزم جوّه الـAPK (بيتم نسخها وقت البناء).
  - `ci/emulator-test.sh` — سكربت اختبار المحاكي (تثبيت، تحديث ذاتي، إشعار أذان، لقطات شاشة).
- `apk/version.json` — ملف التحديث اللي التطبيق بيقراه (versionCode / versionName / apkUrl / sha256).
- `.github/workflows/android.yml` — بناء الـAPK + اختبارين على محاكي (أندرويد 11 وأندرويد 6).

## تشغيل الويب محليًا
```
python3 -m http.server 8080
```
وبعدين افتح `http://localhost:8080`. لازم سيرفر (مش فتح الملف مباشرة) عشان الـService Worker و`fetch` بتاع البيانات يشتغلوا.

## بناء نسخة الأندرويد
1. محتاج JDK 17 وAndroid SDK (compileSdk 34).
2. توقيع التطبيق: اعمل keystore خاص بيك:
```
keytool -genkey -v -keystore signing.keystore -alias mykey -keyalg RSA -keysize 2048 -validity 10000
```
وحط `android/keystore.properties`:
```
storeFile=signing.keystore
storePassword=...
keyAlias=mykey
keyPassword=...
```
3. ابنِ:
```
cd android && gradle assembleRelease
```
الملف هيطلع في `android/app/build/outputs/apk/release/app-release.apk`.
**مهم:** مفيش keystore ولا باسوردات في الأرشيف ده. أي نسخة بتتعمل بمفتاح مختلف مش هتقدر تحدّث نسخة قديمة اتحمت بمفتاح تاني — التحديث الذاتي بيرفض أي APK بتوقيع مختلف.

## نشر تحديث
1. زوّد `appVersionCode` و`appVersionName` في `android/gradle.properties`، و`APP_VERSION` في `js/app.js`.
2. ارفع الـAPK على GitHub Release، وحط نسخة في `download/` على GitHub Pages.
3. حدّث `apk/version.json` (versionCode، versionName، apkUrl، sha256) — التطبيق بيفحصه كل ما يرجع للمقدمة وبيفتح بوكس تحديث لوحده.
4. تأكد إن `sha256` مطابق للملف، لأن التطبيق بيرفض التحديث لو البصمة أو التوقيع مش مطابقين.

## الأسرار
- مفاتيح البناء والتوقيع بتتقرا من GitHub Secrets (`KEYSTORE_B64`, `KEYSTORE_PASSWORD`, `KEY_ALIAS`, `KEY_PASSWORD`) — مش موجودة في الكود.
- مفيش توكنات ولا مفاتيح API ولا كلمات سر في الأرشيف.

## مصادر البيانات
نص القرآن والتفسير من واجهة Quran Foundation / api.alquran.cloud، والخط من Quran Foundation (KFGQPC Uthmanic Hafs). كل البيانات متخزنة محليًا جوّه التطبيق فبيشتغل بدون إنترنت.
