---
title: دليل تخفيض السعر
description: كيفية إضافة صفحة مستندات، وكل ميزة Markdown التي تدعمها هذه المستندات، مع الأمثلة.
---

صفحات المستندات موجودة في `src/content/docs`. كل ملف `.md` عبارة عن صفحة. تصبح المجلدات أقسام الشريط الجانبي. استخدم المجموعات الاختيارية في `_meta.json` لترتيب المقالات في موضوعات دون تغيير عناوينها. توجد قائمة التحقق من النطاق والإصدار في `DOCS-PLAN.md` في جذر مستودع موقع الويب.

## أضف صفحة {#add-a-page}

:::steps
### قم بإنشاء الملف {#create-the-file}

ضع ملف `.md` في مجلد. الرقم الموجود في المقدمة يضبط الترتيب ويتم استبعاده من عنوان URL:

```text title="Files and URLs"
src/content/docs/
  01-getting-started/          -> sidebar group "Getting started"
    05-installation.md         -> /docs/getting-started/installation
  05-power-features/
    01-jarvis.md               -> /docs/power-features/jarvis
```

### أضف المادة الأمامية {#add-the-front-matter}

ابدأ الملف بعنوان ووصف من سطر واحد. يظهر الوصف أسفل العنوان، في البحث وفي معاينات الارتباط.

```md title="05-installation.md"
---
title: Install AntiGem
description: Download the APK from GitHub and install it on your phone.
sidebar: Installation   # optional: a shorter name for the sidebar
aliases: ["install", "unknown sources"]
updated: 3.0.0-beta.11  # the app version you checked the page against
draft: true             # optional: shows a "Draft" badge
---

Your text starts here. Don't add a # title: it comes from the front matter.
```

### يحفظ {#save}

عند تشغيل `pnpm dev` ، تظهر الصفحة مرة واحدة. يصبح المجلد الجديد مجموعة شريط جانبي جديدة. لتسمية مجموعة بشكل مختلف عن المجلد الخاص بها، أضف `_meta.json` بجوار الصفحات: `{ "title": "Writing these docs" }`.
:::

## كيف تكتب صفحة {#how-to-write-a-page}

-**رمز التطبيق هو الحقيقة.** انسخ التصنيفات تمامًا كما يعرضها التطبيق، وخذ الإعدادات الافتراضية والشروط ("فقط على الهواتف التي تم الوصول إلى الجذر") من الرمز. إذا لم تكن متأكدًا، تحقق من الهاتف. لا تخمن أبدًا.
-**لغة إنجليزية بسيطة.** جمل قصيرة، كلمات واضحة، "أنت". العديد من القراء لا يتحدثون الإنجليزية كلغة أولى. ربط الكلمات التقنية بـ [المفاهيم الأساسية](../01-getting-started/02-key-concepts.md) في المرة الأولى.
-**ابدأ بخط أين** ، حتى يتمكن القراء من العثور على الشاشة: ` **Where:** ☰ (top left) → **Settings** → **Appearance** `. الأزرار والصفوف **غامقة** ، والمسارات المرتبطة بـ **→**.
-**امنح كل خيار عنوان `###` الخاص به.** تظهر العناوين في البحث وتحصل على رابط (`/docs/settings/appearance/#text-size`) ، بحيث يمكن لأي شخص إرسال رابط إلى خيار واحد. تحته: ماذا يفعل، الافتراضي، متى يتم تغييره.
-**اشرح مرة واحدة، اربط في كل مكان آخر.** كل شيء له صفحة رئيسية واحدة.
-**تظهر المشكلات بشكل مطوي**: `:::details` مع ما يراه المستخدم كعنوان، ثم السبب والحل.
-**اضبط `updated:`** على إصدار التطبيق الذي قمت بفحص الصفحة مقابله.

## نص {#text}

أعمال Markdown العادية: **غامق** ، *مائل*، `code` ، [روابط](https://github.com/antigem/antigem) ، القوائم، الجداول، ~~ يتوسطه خط ~~ ومفاتيح <kbd>Ctrl</kbd> + <kbd>C</kbd>.

- [x] قوائم المهام
- [ ] العمل أيضا

قم بالربط بصفحة أخرى من خلال ملفها، بحيث يستمر الرابط في العمل في المحرر الخاص بك: `[Install](../01-getting-started/05-installation.md)` يصبح [تثبيت](../01-getting-started/05-installation.md). تعمل الروابط مثل `/docs/agents/codex` أيضًا.

## العناوين {#headings}

استخدم `##` للأقسام و `###` للأقسام الفرعية. تظهر في **في هذه الصفحة** وفي البحث.

## لقطات الشاشة {#screenshots}

ضع الصورة على السطر الخاص بها. يصبح النص الموجود في `[ ]` هو التسمية التوضيحية. الكلمة الموجودة بين علامتي الاقتباس تحدد النمط:

````md
![A cropped detail](/screens/b11-allow.webp "phone")
![A plain screenshot, framed by the site](/screens/raw-capture.png "frame")
![A wide image](/images/diagram.png)
````

![لقطات الشاشة تفتح بالحجم الكامل عند النقر عليها](/screens/b11-allow.webp "phone")

> [!TIP]
> ضع لقطات شاشة جديدة في `media/screens/` وقم بتشغيل `pnpm images`. فهو يقوم بعمل نسخ صغيرة وكبيرة في `public/screens/` ، ويختار المستندات الحجم المناسب لكل شاشة. ثم اكتب `/screens/<name>.webp`.

### صياغة حول لقطة شاشة مفقودة {#drafting-around-a-missing-screenshot}

اكتب التعليمات حتى تعمل بدون صورة. أثناء الصياغة، استخدم تعليقًا وصفيًا لوضع علامة على الصورة التي لا تزال بحاجة إلى التقاطها.

````md
![Settings → Appearance, top of the page](/screens/settings_appearance.webp "phone")
````

-**على الموقع** (`pnpm build`) ، تم ترك لقطة الشاشة المفقودة بالكامل: لا يوجد مربع، ولا صورة مكسورة، ولا فجوة. تبدو الخطوة التي لا تحتوي على صورتها بمثابة خطوة نصية عادية، ولا يتم عرض المعرض الذي لا يحتوي على صور.
-**في `pnpm dev`** ، يتم عرضه كمربع متقطع **مطلوب لقطة شاشة** مع اسم الملف الخاص به، حتى تتوفر صورة مطابقة. يُظهر القرص الموجود في الزاوية السفلية اليسرى عدد الصفحات التي تحتوي عليها ويخفيها، حتى تتمكن من رؤية الصفحة تمامًا كما يراها القراء.
-**لإضافتها** ، احفظ الصورة باسم `media/screens/settings_appearance.png` وقم بتشغيل `pnpm images`. الصفحة تلتقطها بنفسها.
-**`pnpm shots`** يسرد كل لقطة شاشة مفقودة (الصفحة، اسم الملف، التسمية التوضيحية). يقوم `pnpm shots --md` بطباعتها كقائمة مرجعية.

**قواعد لقطة الشاشة** — اختر ملء الشاشة عندما يحتاج القارئ إلى العثور على عنصر تحكم. للحصول على خيار محدد، قم بقص المنطقة ذات الصلة فقط. استخدام مشروع عينة. اترك بيانات الحساب والعناوين ورموز المصادقة والإشعارات والمحادثات الخاصة. حافظ على خصوصية الشاشات المحمية. قم بمراجعة النتيجة على عرض الجوال قبل النشر.

## وسائل الشرح {#callouts}

````md
> [!NOTE]
> Useful information.

> [!TIP] Your own title
> A tip with a custom title.
````

> [!NOTE]
> معلومات مفيدة يجب أن يعرفها القارئ.

> [!TIP]
> تلميح مفيد.

> [!IMPORTANT]
> شيء لا ينبغي أن يفوتهم.

> [!WARNING]
> شيء يمكن أن يحدث خطأ.

> [!CAUTION]
> شيء محفوف بالمخاطر. فكر مرتين.

## خطوات {#steps}

لف الخطوات في `:::steps` و `:::`. يبدأ كل عنوان `###` بخطوة. توجد لقطة شاشة `"phone"` داخل الخطوة بجوار النص على الشاشات العريضة وتحتها على الهواتف.

````md
:::steps
### Open settings

Tap the menu, then **Settings**.

![Open the gear in the sidebar to find Settings.](/screens/b11-sidebar.webp "frame")

### Pick a theme

Choose one you like.
:::
````

:::steps
### افتح الإعدادات {#open-settings}

اضغط على القائمة، ثم **الإعدادات**.

![افتح الترس في الشريط الجانبي للعثور على الإعدادات.](/screens/b11-sidebar.webp "frame")

### اختر موضوعًا {#pick-a-theme}

اختر واحدة تريد. هذه الخطوة لا تحتوي على لقطة شاشة.
:::

## معرض {#gallery}

صف من لقطات الشاشة التي يمكن للأشخاص التمرير خلالها.

````md
:::gallery
![Welcome](/screens/b11-welcome.webp)
![Privacy](/screens/b11-privacy.webp)
![Permissions](/screens/b11-allow.webp)
:::
````

:::gallery
![مرحبا](/screens/b11-welcome.webp)
![الخصوصية](/screens/b11-privacy.webp)
![أذونات](/screens/b11-allow.webp)
:::

## بطاقات {#cards}

قائمة الروابط المعروضة كبطاقات.

````md
:::cards
- [Install AntiGem](../01-getting-started/05-installation.md) — Download and set it up.
- [Jarvis](../05-power-features/01-jarvis.md) — Use the app by voice.
:::
````

:::cards
- [تثبيت AntiGem](../01-getting-started/05-installation.md) — قم بتنزيله وإعداده.
- [Jarvis](../05-power-features/01-jarvis.md) — استخدم التطبيق عن طريق الصوت.
:::

## طيات {#fold-outs}

````md
:::details Why isn't it on the Play Store?
Some answer.
:::
````

:::details Why isn't it on the Play Store?
يمكن للنص الموجود بالداخل استخدام أي تخفيض.
:::

## شفرة {#code}

يحصل الكود على ألوان للغته وزر نسخ وعنوان اختياري.

````md
```bash title="Terminal"
pkg تثبيت بيثون Nodejs git
```
````

```bash title="Terminal"
pkg install python nodejs git
python -m http.server 8080
```

```json
{ "version_name": "2.0.3", "is_critical": false }
```

## الجداول {#tables}

| بناء الجملة | ماذا يصنع |
| :--- | :--- |
| `> [!TIP]` | وسيلة الشرح |
| `:::steps` | خطوات مرقمة |
| `"phone"` بعد الصورة | لقطة شاشة بحجم الهاتف |

> [!WARNING]
> لا يمكن وضع الحاويات مثل `:::steps` داخل بعضها البعض، ولا يمكن أن تحتوي على سطر يبدأ بـ `:::`.

[راجع كيفية عرض مقال في عميل آخر](./02-solid-pages.md).
