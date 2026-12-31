---
title: بناء AntiGem من المصدر
description: قم ببناء التطبيق بنفسك، وكيفية تنظيم الكود، وكيفية المساهمة.
updated: 3.0.0-beta.11
---

AntiGem مفتوح المصدر (GPLv3). يمكنك إنشاء APK بنفسك وتغييره وإرسال التحسينات مرة أخرى.

## ما تحتاجه {#what-you-need}

-**JDK 21**
-**Android SDK** (يتم تجميع المشروع وفقًا لمستوى API الأخير؛ يقوم Android Studio بتثبيت ما هو مفقود)
-**Go** (بالنسبة للجسر، `agy_ide_bridge` ؛ راجع `agy_ide_bridge/go.mod` للإصدار)
- بالنسبة لبناء x86_64: **Android NDK** (يتم ربط جسره من خلال رنين NDK)
- جهاز كمبيوتر Linux أو macOS هو الأسهل

## قم ببنائها {#build-it}

```bash title="Terminal"
git clone --branch v3.0.0-beta.11 https://github.com/antigem/antigem.git
cd antigem
./scripts/build_all_apks.sh --x86_64
```

يقوم البرنامج النصي ببناء الجسر والتطبيق لـ x86_64 وينسخ تصحيح الأخطاء APK إلى `output/`. يمكن أن يختلف اسم الحزمة ومفتاح التوقيع الخاص ببناء المطور عن الإصدار العام. استخدم جهاز تطوير معزول. بالنسبة للتطبيق الموقع، اتبع [دليل التنزيل](../01-getting-started/04-downloads.md).

## كيف يتم تنظيم الكود {#how-the-code-is-organized}

```text title="The repository"
antigem/
├── app/src/main/
│   ├── java/ai/antigem/
│   │   ├── data/          agent backends (agy, claude, opencode, codex), terminal, ADB, automation, notes, updater…
│   │   ├── domain/        chat models and parsing
│   │   └── ui/            Compose screens: chat, IDE, browser, notes, settings…
│   ├── java/com/termux/   Termux's terminal-view widget
│   └── assets/browser-runtime/  the plugin host and its Chrome API
├── agy_ide_bridge/        the Go bridge: agy hub, agent relays, Git, plugins
├── extensions/            bundled plugins
├── extension_docs/        plugin SDK docs and examples (also on this site)
├── mini_app_docs/         mini app SDK docs (also on this site)
├── scripts/               build, backup and restore scripts
└── version.json           version and changelog used by the in-app updater
```

راجع [كيف يعمل AntiGem](../01-getting-started/03-how-it-works.md) لمعرفة كيفية تركيب الأجزاء معًا.

## ساهم {#contribute}

-**الأخطاء والأفكار:** [مشاكل GitHub](https://github.com/antigem/antigem/issues). انظر [الحصول على المساعدة والإبلاغ عن الأخطاء](../08-help/04-get-help.md).
-**الكود:** قم بالتفرع وإنشاء فرع وفتح طلب سحب بما قمت بتغييره ولماذا.
-**هذه المستندات:** تحتوي كل صفحة على **تحرير هذه الصفحة على GitHub** في الأسفل؛ المستندات موجودة في [مستودع الموقع](https://github.com/antigem/antigem.github.io). انظر [دليل Markdown](../13-writing-docs/01-markdown-guide.md).
-**تحدث أولاً** عن التغييرات الكبيرة في [Discord](https://discord.gg/pJvvTDTc6G).
