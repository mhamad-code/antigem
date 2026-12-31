# موقع AntiGem

[خطة توثيق Android وتغطية الإصدار](DOCS-PLAN.md)

موقع [AntiGem](https://github.com/antigem/antigem): الصفحة الرئيسية، العرض، كيفية عمله، والمستندات. تم تصميمه باستخدام [SolidJS](https://solidjs.com) وVite.

## ساعد في تحسين المستندات

يغطي مركز مساعدة Android الإصدار beta.11 على x86_64. عند الإبلاغ عن اختلاف، قم بتضمين إصدار التطبيق والهندسة المعمارية والمضيف والزر أو الرسالة المحددة التي تراها.

-**أضف دليلاً** لشيء اكتشفته (إعداد، أو سير عمل، أو حل لمشكلة) ، حتى لا يضطر الشخص التالي إلى طرح سؤال.
-**إصلاح أو تحديث صفحة** غير صحيحة أو غير واضحة أو قديمة في التطبيق.
-**أضف لقطات شاشة** حيث تساعد الصورة: يسرد `pnpm shots` ما تطلبه الصفحات بالفعل.
-**تبسيط** النص الذي يصعب متابعته.

تحتوي كل صفحة من صفحات المستندات على رابط **تحرير هذه الصفحة على GitHub** في الأسفل، وهو أسرع طريقة لاقتراح التغيير. للحصول على إضافات أكبر، قم بتقسيم هذا المستودع، وإضافة أو تحرير الصفحات في `src/content/docs/` (راجع [كتابة المستندات](#writing-docs) أدناه) ، وافتح طلب سحب. لست متأكدا أين ينتمي شيء ما؟ اسأل في [Discord](https://discord.gg/pJvvTDTc6G) أو افتح مشكلة.

```bash
pnpm install
pnpm dev        # http://localhost:5173/
pnpm build      # static site in dist/
node scripts/check-docs.mjs  # check articles, internal links, headings and images after building
pnpm preview    # serve dist/ to check the build
pnpm images     # small copies of new screenshots in media/screens/
pnpm shots      # list the screenshots the docs ask for that don't exist yet
```

## أين الأشياء

```
.
  index.html                  page shell, meta tags, theme script (runs before the first paint)
  vite.config.ts              base path, extra routes for the build
  plugins/
    docs.ts                   finds the docs pages, makes the sidebar + search index, writes one HTML file per route
    markdown.ts               Markdown -> HTML at build time (callouts, steps, screenshots, code colors)
  media/screens/              original screenshots (big)
  public/screens/480, 960/    small copies made by `pnpm images` (these are what the site loads)
  src/
    pages/                    Home, Showcase, HowItWorks, NotFound, docs/ (layout, page)
    components/               Header, Footer, ThemePicker, Search, Viewer, docs/ (blocks for .tsx pages)
    content/docs/             THE DOCS: one file per page
    lib/site.ts               links (GitHub, Discord, releases…) used everywhere
    lib/screens.ts            the screenshot list used by the home and showcase pages
    lib/theme.ts              the themes list
    styles/                   themes.css (colors), base.css, home.css, pages.css, docs.css
```

## كتابة المستندات

كل ملف `.md` في `src/content/docs` عبارة عن صفحة؛ كل مجلد عبارة عن مجموعة شريط جانبي. الرقم الموجود أمام الاسم يضبط الترتيب ويتم استبعاده من عنوان URL:

```
src/content/docs/01-getting-started/02-installation.md  ->  /docs/getting-started/installation
```

ابدأ كل ملف بالمادة الأمامية:

```md
---
title: Install AntiGem
description: One line. Shown under the title, in search and in link previews.
sidebar: Installation   # optional, shorter sidebar name
draft: true             # optional, shows a "Draft" badge
---
```

ضع قيمة بين علامتي الاقتباس إذا كانت تحتوي على `: `.

علاوة على Markdown العادي، يمكنك الحصول على وسائل شرح (`> [!TIP]`) ، وخطوات مرقمة (`:::steps`) ، ولقطات شاشة (`![Caption](/screens/name.webp "phone")`) ، ومعارض، وبطاقات، ومطويات، ورمز مميز مع زر نسخ. الدليل الكامل، مع الأمثلة، هو عبارة عن صفحة مستندات: قم بتشغيل `pnpm dev` وافتح **Docs → كتابة هذه المستندات → دليل Markdown** (`src/content/docs/13-writing-docs/01-markdown-guide.md`).

استخدم Markdown لصفحات المساعدة المشتركة. راجع [إظهار الدليل في عرض الويب](src/content/docs/13-writing-docs/02-solid-pages.md) للاطلاع على روابط المقالات والبيان. يمكن للموقع أيضًا تحميل المكونات، لكن قارئ Markdown والبيان يتضمنان Markdown فقط.

[DOCS-PLAN.md]يسجل (DOCS-PLAN.md) إصدار Android. يصف PLAN.md الأقدم التصميم الأصلي للموقع وهو تاريخي.

## لقطات الشاشة

1. ضع لقطة الشاشة في `media/screens/` (PNG أو JPG أو WebP).
2. قم بتشغيل `pnpm images`. يكتب `public/screens/480/<name>.webp` و `public/screens/960/<name>.webp`.
3. استخدمه كـ `/screens/<name>.webp` في Markdown، أو `<Shot src="<name>" />` في صفحة `.tsx`. يختار المتصفح الحجم الذي يحتاجه.

استخدم `"phone"` لالتقاط لقطات الشاشة التي تحتوي بالفعل على إطار هاتف (مثل الإطارات الحالية) و `"frame"` لالتقاط لقطات شاشة عادية.

**لقطات الشاشة غير الموجودة بعد.** يمكن أن تطلب الصفحة لقطة شاشة قبل أن يلتقطها أي شخص: اكتبها كالمعتاد، مع تسمية توضيحية توضح ما تريد التقاطه. يترك إصدار الإنتاج لقطة شاشة مفقودة تمامًا (بدون صورة مكسورة أو فجوة). يعرض `pnpm dev` مربعًا متقطعًا بعنوان "لقطة الشاشة مطلوبة" بدلاً من ذلك، ويخفيها قرص صغير في زاوية صفحات المستندات حتى تتمكن من رؤية الصفحة كما يراها القراء. أضف الملف إلى `media/screens/` وقم بتشغيل `pnpm images`: تلتقطه الصفحة دون تعديل. يسرد `pnpm shots` كل واحد مفقود (`--md` للحصول على قائمة مرجعية).

## المواضيع

ستة سمات بالإضافة إلى "جهاز المطابقة": منتصف الليل، وضوء النهار، وAMOLED، وسديم، وأورورا، ورمال. لإضافة واحدة، قم بإضافة كتلة إلى `src/styles/themes.css` ، وإدخال إلى `src/lib/theme.ts` ، واسمها إلى البرنامج النصي الصغير في `index.html`.

## شارة الإصدار

تقرأ شارة "New vX is out" الموجودة على الصفحة الرئيسية `version.json` الخاص بالتطبيق من antigem repo (`site.versionJson` في `src/lib/site.ts`) في المتصفح، لذا فهي تعرض كل إصدار جديد دون إعادة بناء هذا الموقع.

## سريع على الهواتف

- الصفحة الرئيسية فقط موجودة في التنزيل الأول (حوالي 34 كيلو بايت من ملف JS المضغوط). يتم تحميل كل صفحة أخرى وكل صفحة مستندات عند فتحها.
- يتم تنفيذ Markdown وتمييز التعليمات البرمجية في وقت الإنشاء: لا يتم تشغيل أي كود Markdown أو تمييز في المتصفح.
- تأتي لقطات الشاشة بحجمين، مع ضبط العرض والارتفاع بحيث لا يقفز أي شيء أثناء التحميل.
- تقوم الرسوم المتحركة فقط بنقل الأشياء أو تلاشيها (لا يوجد عمل تخطيطي) ، والرأس المتجمد مخصص لسطح المكتب فقط، وتتخطى الأقسام الموجودة أسفل الجزء المرئي العرض حتى تقترب، ويتم احترام "تقليل الحركة".

## جارٍ النشر

تم نشر الموقع على **https://antigem.github.io/**, صفحات GitHub لهذا المستودع (`antigem/antigem.github.io` ، موقع مؤسسة `antigem`). يقوم سير عمل **الصفحات** (`.github/workflows/pages.yml`) بتشغيل `pnpm build` ونشر `dist/`. يكتب `pnpm build` موقعًا ثابتًا باستخدام `index.html` لكل صفحة (بحيث تفتح الروابط المشتركة الصفحة الصحيحة وتظهر المعاينة الصحيحة) و `404.html`. المسار الأساسي `/` والعنوان الموجود في `.env` متطابقان بالفعل.

**النشر:** اضغط على `main`. يتم تشغيل سير العمل من تلقاء نفسه وبعد دقيقة أو دقيقتين يتم تحديث الموقع. للنشر مرة أخرى دون دفع، قم بتشغيل **الإجراءات → الصفحات → تشغيل سير العمل**.

**الإعداد لمرة واحدة:** في هذا المستودع، **الإعدادات ← الصفحات ← الإنشاء والنشر ← المصدر: إجراءات GitHub**.

**الروابط القديمة:** الموقع كان في `https://antigem.github.io/antigem/`. الروابط الموجودة تحت `/antigem/` تفتح صفحة 404، والتي ترسلها إلى نفس الصفحة في الجذر (انظر `src/index.tsx`).

**عنوان آخر:** لخدمة الموقع في مكان آخر (مجال مخصص، أو ضمن مسار فرعي) ، قم بالإنشاء باستخدام `SITE_BASE=/` (أو `/<path>/`) وقم بتعيين `VITE_SITE_URL` في `.env` على العنوان الجديد.

`public/google64cb7fc0d9f55b2e.html` هو ملف التحقق من Google Search Console من الموقع القديم، ويتم الاحتفاظ به حتى تستمر عملية التحقق.

## أدلة القراءة داخل عميل آخر

يتم تأليف كل مقالة مساعدة لنظام Android في Markdown. لإظهار مقال واحد بدون رأس الموقع أو تذييله أو أشرطةه الجانبية، قم بإلحاق `?embed=1` قبل الجزء. على سبيل المثال، [افتح خطوة إعداد Linux](https://antigem.github.io/docs/getting-started/first-launch/?embed=1#choose-your-tools). تحتفظ روابط المساعدة الداخلية بهذا العرض. يوفر المضيف الإجراء الخلفي الخاص به. الروابط العادية لا تزال مفتوحة للموقع الكامل.

بالنسبة للقارئ المخصص، يقوم إصدار الإنتاج بنشر [docs/manifest.json](https://antigem.github.io/docs/manifest.json). تحتوي كل مقالة على سبيكة ثابتة وقسم وعنوان ومعرفات عنوان وعنوان URL للصفحة ومسار تخفيض السعر. قم بحل عنوان URL والمسار مقابل جذر النشر. تستخدم روابط Markdown النسبية دليل الملف المصدر. للحصول على لقطة شاشة مثل `/screens/example.webp` ، استخدم `screens/480/example.webp` أو `screens/960/example.webp` بالنسبة إلى جذر النشر. يدعم المصدر المادة الأمامية والحاويات الموجودة في دليل Markdown. استخدم عرض المقالة إذا كنت بحاجة إلى نفس عناصر التحكم في العرض والصورة التفاعلية مثل موقع الويب.

يقوم البحث بتحميل نص المقالة فقط عند فتحه. قم بتضمين تسميات مرئية وصياغة الأعراض المحتملة في القسم ذي الصلة حتى يمكن ربط البحث بها مباشرة.

### مرجع الإعدادات

الإرشادات التفصيلية الموجودة فوق كل مرجع إصدار مكتوبة بخط اليد. قم بتحديث قوائم التصنيفات من نسخة مطابقة من دليل Android باستخدام `node scripts/settings.mjs../antiGem/app-guide/beta/references/settings.md`. اقرأ قواعد الرؤية في البرنامج النصي قبل تغيير الإصدارات. يتم استبدال المحتوى الموجود أسفل علامة الإصدار. احتفظ بالتفسيرات ولقطات الشاشة فوقها. يمكن أن تؤدي اختيارات الجهاز والمضيف والوكيل إلى تغيير الصفوف التي تظهر معًا.

## الملاحة والبحث

يقوم كائن `groups` الاختياري الموجود في `_meta.json` الخاص بالمجلد بطلب الصفحات ذات الصلة معًا دون إعادة تسمية عنوان URL واحد. استخدم الارتباطات الثابتة بدون البادئة الرقمية، مثل `"Chat": ["chat", "chat-controls"]`. المقالات غير المدرجة تتبع ترتيب الملفات. تؤدي روابط المجموعة غير الصالحة أو المكررة إلى إيقاف الإنشاء.

استخدم المادة الأمامية الاختيارية Markdown `aliases: ["chat history", "sidebar"]` لعبارات البحث الشائعة. يقدم مربع البحث العناوين والأقسام على الفور أثناء قيامه بتحميل فهرس النص الكامل. يبقى البحث في متصفح القارئ.

بعد `pnpm build` ، قم بتشغيل `node scripts/check-docs.mjs` باستخدام إصدار Node.js الحالي الذي يمكنه تحميل TypeScript. فهو يتحقق من البيان المدمج والروابط المحلية وأجزاء العناوين ومتغيرات الصور والنص البديل. يجب أن تكون جميع الصور المشار إليها في المقالات المنشورة موجودة. يجب شرح لقطة الشاشة المحظورة بواسطة نظام التشغيل بالنص. قم باستعادة الشاشات من مشروع تجريبي نظيف كلما تغير المسار.
