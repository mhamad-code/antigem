---
title: ما هو APK الذي يجب علي تنزيله؟
sidebar: اختر التنزيل
description: اختر أداة تثبيت واحدة من إصدارات GitHub. يخبرك اسم الملف بالجهاز الذي يدعمه.
aliases: ["download", "apk", "which apk", "github assets", "x86_64", "mapping zip", "which version", "install file"]
---

**تحتاج معظم الهواتف إلى APK العادي.** تم التقاط لقطات الشاشة الموجودة في هذا الدليل على محاكي x86_64، والذي يحتاج إلى انتهاء الملف بـ `-x86_64.apk`.

## اقرأ صفحة الإصدار {#read-the-release-page}

1. افتح [إصدارات AntiGem](https://github.com/antigem/antigem/releases). اختر إصدارًا للتطبيق. **الأحدث** يمثل أحدث إصدار ثابت عند توفره. **الإصدار التجريبي** يمثل معاينة.
2. لمطابقة هذا الدليل، افتح [v3.0.0-beta.11](https://github.com/antigem/antigem/releases/tag/v3.0.0-beta.11). اقرأ إشعار التحديث الخاص به أولاً. يمكن أن يتطلب الإصدار التجريبي تحديثًا للمتابعة. تحقق من [مسار الترقية](./09-updating-and-uninstalling.md) قبل استبدال نسخة العمل.
3. قم بالتمرير إلى ما بعد ملاحظات الإصدار. اضغط على **الأصول** إذا كانت الملفات مطوية. اقرأ **النهاية** لكل اسم. جميع المثبتات الثلاثة لها نفس البداية.

![GitHub أصول beta.11. المثبت x86_64 هو الملف الخامس. يوجد مثبت الهاتف العادي أسفله مباشرة.](/screens/b11-github-assets.webp "phone")

## اختر APK واحدًا {#choose-one-apk}

| جهازك | الملف في هذا الإصدار |
| --- | --- |
| هاتف أو جهاز لوحي Android نموذجي مزود بمعالج ARM64 | [AntiGem-v3.0.0-beta.11.apk](https://github.com/antigem/antigem/releases/download/v3.0.0-beta.11/AntiGem-v3.0.0-beta.11.apk) |
| محاكي Android **x86_64** أو جهاز Intel/AMD يشغل بيئة Android متوافقة | [AntiGem-v3.0.0-beta.11-x86_64.apk](https://github.com/antigem/antigem/releases/download/v3.0.0-beta.11/AntiGem-v3.0.0-beta.11-x86_64.apk) |
| تم تجذير هاتف ARM64 على وجه التحديد باستخدام Ubuntu chroot | [AntiGem-v3.0.0-beta.11-chroot.apk](https://github.com/antigem/antigem/releases/download/v3.0.0-beta.11/AntiGem-v3.0.0-beta.11-chroot.apk) |

مطلوب Android 7.0 أو أحدث. يشتمل الإصدار x86_64 بالفعل على دعم chroot. للاستخدام العادي، اختر بيئة Termux المدمجة. يعمل بدون جذر. يمكن لهاتف ARM 32 بت استخدام APK العادي مع [كمبيوتر شخصي](../05-power-features/03-connect-to-pc.md) أو [خادم](../05-power-features/02-server-mode.md) للوكلاء.

**غير متأكد من المعالج؟** ابحث عن طراز الجهاز أو تحقق من صورة نظام المحاكي. مع جهاز تطوير Android المتصل بالفعل، يُبلغ `adb shell getprop ro.product.cpu.abi` عن بنية Android الخاصة به. `arm64-v8a` يعني APK العادي و `x86_64` يعني x86_64. معالج الكمبيوتر الذي يستضيف المحاكي وحده لا يقرر ذلك.

![في تنزيلات Android، نوع الملف هو تطبيق Android. تحدد اللاحقة x86_64 هذا المتغير.](/screens/b11-fresh-downloads.webp "phone")

## الملفات التي يجب تخطيها {#files-to-skip}

-**mapping.zip** مخصص لفك تشفير تقارير أعطال المطورين. لا يمكن تثبيت التطبيق.
- تحتوي أرشيفات **شفرة المصدر** على ملفات المشروع. يحتاج مثبت Android إلى APK.
- أرشيفات **rootfs** هي ملفات Linux. يقوم معالج الإعداد بتنزيل البيئة نيابةً عنك.
-**Termux:API** و **Termux:X11** هما [تطبيقان مصاحبان] اختياريان (../09-other-apps/03-termux-companions.md). يمكنك البدء بدونها أو بدون تثبيت Termux منفصل.

## تحقق من الملف {#check-the-file}

استخدم المستودع الرسمي أعلاه. إذا قمت بفحص التنزيلات على جهاز كمبيوتر، فقم بمقارنة قيمة SHA-256 الكاملة مع الملخص ضمن هذا الأصل المحدد. على سبيل المثال، في Linux، قم بتشغيل `sha256sum AntiGem-v3.0.0-beta.11-x86_64.apk`. متغير مختلف له ملخص مختلف. احذف التنزيل غير المتطابق واحصل على نسخة جديدة من الإصدار الرسمي.

[افتح APK وقم بتثبيته →](./05-installation.md)
