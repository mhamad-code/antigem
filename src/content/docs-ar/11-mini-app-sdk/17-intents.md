---
title: "مشاركة المحتوى وتلقي روابط التطبيق"
sidebar: "النوايا وأحداث الجهاز"
description: "الإعلان عن المحتوى المقبول والتعامل مع الملفات والروابط العميقة وإرسال الأغراض ومراقبة أحداث الجهاز ودورة الحياة."
updated: 3.0.0-beta.11
---

استخدم `AntiGem.intent.send` لمشاركة المحتوى مع الهدف المختار. أعلن عن الإجراءات الواردة وأنواع MIME في [البيان](./03-manifest.md#intents) الخاص بالتطبيق المتلقي.

يفتح المرسل منتقيًا أصليًا. يتلقى المستلم المؤهل حدث `intent`. يمكن لهدف مشاركة **التطبيق المصغر** الخاص بنظام Android أيضًا تقديم محتوى مدعوم. استخدم `antigem-miniapp://` للروابط التي تفتح تطبيقًا صغيرًا في مسار معين. للحصول على مسودة تمت مراجعتها في محادثة برمجة، استخدم [Chat API](./20-chat.md).

## التصريح بما يقبله التطبيق {#declaring-what-the-app-accepts}

```json
"intents": [
  { "action": "share", "types": ["text/plain", "text/uri-list", "image/*"] },
  { "action": "edit", "types": ["image/jpeg", "image/png"] }
]
```

| المجال | الافتراضي | معنى |
|---|---|---|
| `action` | `'share'` | أي اسم. `share` و `open` و `view` و `edit` هي المعتادة |
| `types` | `["*/*"]` | أنواع MIME التي يقبلها هذا الإجراء. أحرف البدل بنمط `image/*` ، تعمل `*/*` و `*` |

يتم تقديم التطبيق كهدف فقط عندما يحتوي أحد الإدخالات على نفس `action` ونوع يطابق ما تم إرساله، ويكون
يمكن تشغيله (تطبيق مثبت سليم، أو تطبيق تطوير مع تشغيل وضع المطور). انظر [البيان](./03-manifest.md).
ليست هناك حاجة إلى إذن لإرسال أو استقبال.

## إرسال {#sending}

```js
// The user chooses an eligible Mini App or the Android share sheet.
const r = await AntiGem.intent.send({ action: 'share', path: '/sdcard/DCIM/Camera/IMG_1.jpg', title: 'Sunset' });
// r = {to: 'com.example.receiver'} | {to: 'android'} | null (cancelled)

// text and a link
await AntiGem.intent.send({ action: 'share', text: 'Look at this', url: 'https://example.com' });

// structured data to an app that knows your format
await AntiGem.intent.send({ action: 'import-tasks', type: 'application/x-tasks+json', data: { tasks } });
```

| الخيار | اكتب | الافتراضي | معنى |
|---|---|---|---|
| `action` | سلسلة | `'share'` | ما يصل إلى 40 حرفا |
| `type` | نوع MIME | من امتداد الملف؛ `'text/uri-list'` مع `url` ؛ آخر `'text/plain'` | تستخدم للعثور على الأهداف |
| `path` | سلسلة | لا شيء | ملف قد يقرأه التطبيق (أي [AntiGem.fs path](./12-files.md#paths)). يجب أن يكون موجودًا (`NotFoundError`) |
| `text` | سلسلة | لا شيء | |
| `url` | سلسلة | لا شيء | |
| `title` | سلسلة | لا شيء | |
| `data` | كائن | لا شيء | أي كائن JSON، يتم تمريره كما هو (يتم إسقاط القيم الأخرى) |

يختار المستخدم الهدف في ورقة أصلية بعنوان "مشاركة مع"، و"فتح باستخدام" (لـ `open` و `view`) ، و"تحرير باستخدام"،
أو "<Action> مع". فهو يسرد كل تطبيق صغير يقبل الإجراء والنوع (وليس المرسل نفسه) ، بالإضافة إلى ذلك
**"تطبيقات أخرى..."** عندما يكون الإجراء `share` أو `open` أو `view` ويوجد ملف أو نص أو عنوان URL لتسليمه.

`send` يحل مع:

- `{to: '<app id>'}`: يفتح التطبيق المستهدف (أو يأتي إلى المقدمة) ويستقبل النية؛
- `{to: 'android'}`: اختار المستخدم "تطبيقات أخرى...". تتم مشاركة الملف مع تطبيقات Android؛ لـ `open`/`view` مع `url`
يفتح الرابط في المتصفح. وإلا تتم مشاركة `text` و `url` كنص؛
- `null`: أغلق المستخدم الورقة.

يتم الرفض باستخدام `NotFoundError` عندما لا يقبله أي تطبيق (ولا ينطبق "التطبيقات الأخرى...") ، ومع
`NotSupportedError` في صفحة الخلفية.

### يتم تقديم الملفات كمنحة ليوم واحد {#files-go-along-as-a-one-day-grant}

عندما يحمل الهدف ملفًا، يحصل التطبيق المتلقي على **منحة قراءة لهذا الملف الواحد لمدة 24 ساعة**: يمكنه ذلك
`read` و `stat` و `exists` و `url()` هذا المسار بالضبط، ولا شيء آخر في المجلد. المرسل لا يتخلى عنه
المجلد، ولا يحتاج المتلقي إلى إذن تخزين. إذا أراد المتلقي الاحتفاظ بالملف، فإنه ينسخه إلى ملف خاص به
المجلد `data/`.

## الاستلام {#receiving}

```js
AntiGem.on('intent', async (it) => {
  if (it.action !== 'share') return;
  if (it.path && it.type?.startsWith('image/')) {
    const blob = await (await fetch(AntiGem.fs.url(it.path))).blob();   // the grant lasts one day: keep a copy
    await AntiGem.fs.write(`data/images/${Date.now()}-${it.path.split('/').pop()}`, blob);
  }
  addNote([it.title, it.text, it.url].filter(Boolean).join('\n\n'));
  AntiGem.ui.toast(`Saved from ${it.from?.name ?? 'another app'}`);
});

// or later: the last intent this page received
if (AntiGem.intent.current?.action === 'view') openPath(AntiGem.intent.current.path);
```

| المجال | معنى |
|---|---|
| `action` | ما طلبه المرسل |
| `type` | نوع MIME (غير موجود للارتباطات) |
| `text` ، `url` ، `title` | كما أرسلت |
| `data` | كائن JSON الخاص بالمرسل، إن وجد |
| `path` | الملف: مسار مطلق حقيقي مع منحة قراءة ليوم واحد (من تطبيق صغير آخر) ، أو `data/inbox/<name>` (من Android، منسوخ بالفعل في التطبيق) |
| `params` | الروابط فقط: معلمات استعلام الارتباط ككائن |
| `from` | `{id, name, signed}` لتطبيق الإرسال المصغر؛ `{id: 'android', name: 'Android'}` لورقة مشاركة Android؛ `{id: 'link', name: 'Link'}` للارتباط |

- عندما يكون التطبيق على الشاشة، تحصل كل صفحة مفتوحة على الحدث مرة واحدة. وإلا فسينتظر الحدث، وسيفتح التطبيق، وسيظهر
يتم تسليم الحدث إلى كل صفحة بمجرد تحميلها (بحد أقصى 20 حدث انتظار لكل تطبيق، بما في ذلك الإشعارات).
قم بتسجيل المستمع عند بدء الصفحة حتى لا يفوتها.
- يحمل `AntiGem.intent.current` الهدف الأخير الذي تلقته الصفحة (أو `null`).
- الحدث هو الشيء الوحيد الذي يحدث: يقرر التطبيق ما سيتم عرضه (على سبيل المثال `AntiGem.nav.push`).

## اختر تطبيقًا صغيرًا في ورقة مشاركة Android {#choose-mini-app-in-the-android-share-sheet}

عندما يقوم المستخدم بالمشاركة من أي تطبيق Android واختيار **تطبيق صغير** ، يقوم AntiGem بإدراج التطبيقات المصغرة التي يقبل بيانها
`share` بنوع MIME هذا. يتم فتح التطبيق المختار ويحصل على حدث `intent`:

```js
// {action: 'share', type: 'image/jpeg', path: 'data/inbox/IMG_1.jpg', title?, text?, from: {id: 'android', name: 'Android'}}
```

- يتم نسخ الملف إلى `data/inbox/` الخاص بالتطبيق أولاً (الاسم الموجود يحصل على بادئة `1-` ، `2-`...) ، لذا فهو
التطبيق الخاص. عند مشاركة عدة ملفات، يتم تسليم الملف الأول فقط.
- يصل النص المشترك كـ `text` ، والموضوع كـ `title`.
- تفتح حزمة `.agapp` المشتركة برنامج تثبيت AntiGem بدلاً من ذلك. يرى
[التوقيع والتوزيع](./06-signing-and-distribution.md).

## افتح روابط antigem-miniapp {#open-antigem-miniapp-links}

يفتح `antigem-miniapp://app/<app id>/<path>?<query>` تطبيقًا صغيرًا من متصفح أو دردشة أو رمز QR أو جهاز Android آخر
برنامج.

- يفتح `antigem-miniapp://app/com.example.todo` التطبيق فقط (كما كان، إذا كان قيد التشغيل).
- باستخدام المسار، يتلقى التطبيق أيضًا نية:

  ```js
  // antigem-miniapp://app/com.example.todo/list/42?highlight=7
  AntiGem.on('intent', (it) => {
    if (it.action !== 'view') return;
    // it = {action: 'view', path: 'list/42', params: {highlight: '7'},
    //       url: 'antigem-miniapp://app/com.example.todo/list/42?highlight=7', from: {id: 'link', name: 'Link'}}
    const [, listId] = it.path.split('/');
    AntiGem.nav.push('list.html', { id: listId, highlight: it.params.highlight });
  });
  ```

- لم يتم تحميل المسار لك؛ إنها مجرد بيانات. القيم في `params` هي سلاسل.
- لا يمكن لتطبيق صغير فتح هذه الروابط بنفسه (`AntiGem.device.openUrl` يفتح فقط `http(s)` و `mailto` و `tel`):
قم بتسليم شيء ما إلى تطبيق صغير آخر، استخدم `AntiGem.intent.send`.

## أحداث دورة الحياة {#lifecycle-events}

تحصل كل صفحة على `pause` عندما تغادر شاشتها المقدمة، و `resume` عندما تعود إلى الشاشة بعد `pause`
(العودة من صفحة مدفوعة أو تطبيق آخر أو الصفحة الرئيسية أو شاشة القفل). استخدمها لتحديث البيانات التي تم تغييرها في صفحة أخرى، أو ل
حفظ ووقف العمل لا أحد يرى.

```js
AntiGem.on('resume', () => refreshList());
AntiGem.on('pause', () => saveDraft());
```

- لا يرسل الفتح الأول `resume` ، حسب التصميم: وهذا هو التحميل الخاص بالصفحة. قم بتشغيل رمز البدء الخاص بك مباشرة.
- تحصل كل صفحة على أحداثها الخاصة: يتم إيقاف الصفحة الموجودة أسفل الصفحة المدفوعة مؤقتًا حتى يتم إغلاق الصفحة المدفوعة.
- لا تحصل صفحة الخلفية على هذه الأحداث مطلقًا.

## حالة الجهاز {#device-status}

يقوم `AntiGem.device.status()` بإرجاع الشبكة والبطارية الآن. ليس هناك حاجة إلى إذن.

```js
const { network, battery } = await AntiGem.device.status();
if (!network.online) showOfflineBanner();
if (network.metered) useLowQualityImages();
if (battery.saver) disableAnimations();
```

| المجال | القيم |
|---|---|
| `network.online` | `true` عندما تكون الشبكة النشطة بها إنترنت |
| `network.type` | `'wifi'` أو `'cellular'` أو `'ethernet'` أو `'vpn'` أو `'other'` أو `'none'` |
| `network.metered` | `true` على الشبكات المقاسة (معظم بيانات الهاتف المحمول) |
| `battery.level` | `0`–`100` ، أو `null` عندما يكون غير معروف |
| `battery.charging` | `true` أثناء الشحن أو الشاحن ممتلئ |
| `battery.saver` | `true` عند تشغيل موفر طاقة البطارية |

أثناء وجود الصفحة على الشاشة، فإنها تحصل على `network` (مع الكائن `network`) و `battery` (مع الكائن `battery`)
الأحداث عندما يتغير شيء ما. ولا يتم إرسالها أثناء وجود الصفحة في الخلفية؛ اتصل بـ `status()` على `resume` إذا
أنت بحاجة إلى القيم الحالية.

```js
AntiGem.on('network', (n) => setOffline(!n.online));
AntiGem.on('battery', (b) => (b.saver ? reduceWork() : null));
AntiGem.on('resume', async () => setOffline(!(await AntiGem.device.status()).network.online));
```

## الحدود والأخطاء {#limits-and-errors}

| خطأ | متى |
|---|---|
| `NotFoundError` | `intent.send` مع `path` الذي ليس ملفًا؛ لا يوجد تطبيق يقبل الإجراء واكتب |
| `NotAllowedError` | `intent.send` مع `path` قد لا يقرأ التطبيق |
| `NotSupportedError` | `intent.send` في صفحة الخلفية |

- تستمر منح الملفات لمدة 24 ساعة وتكون للقراءة فقط.
- تتشارك النوايا وأحداث الإشعارات في قائمة انتظار واحدة مكونة من 20 حدث انتظار لكل تطبيق.
- يتم تسليم الملف الأول فقط من مشاركة Android متعددة الملفات.
