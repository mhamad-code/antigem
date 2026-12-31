---
title: "نقل العمل خارج مؤشر ترابط واجهة المستخدم"
sidebar: "الخيوط وعمال الويب"
description: "اختر مهمة مجمعة أو عامل ويب، وقم بنقل البيانات والتعامل مع الأخطاء وفهم واجهات برمجة تطبيقات SDK المتوفرة."
updated: 3.0.0-beta.11
---

استخدم عاملاً لإجراء العمليات الحسابية الثقيلة لوحدة المعالجة المركزية. احتفظ بعناصر التحكم وطلبات الأذونات في الصفحة المرئية. نقل البيانات التي يحتاجها العامل فقط.

يقوم `AntiGem.thread` بتشغيل وظيفة قائمة بذاتها في تجمع العاملين. يعد عمال الويب القياسيون مفيدًا لإجراء محادثات أطول مع العامل. يحصل كل عامل على SDK أصغر مع حدود أذونات الصفحة. يعالج الخيط الرئيسي مدخلات المستخدم بينما تقوم سلاسل الرسائل الأخرى بالحساب. تبادل الرسائل أو نقل المخازن المؤقتة عند انتهاء العمل.

## AntiGem.thread {#antigemthread}

```js
// one call on another core
const sum = await AntiGem.thread.run((a, b) => a + b, [2, 40]);   // 42

// a list spread over all threads; results come back in the same order
const sizes = await AntiGem.thread.map(urls, async (url) => (await (await fetch(url)).arrayBuffer()).byteLength);

// a pool of your own (for example 2 threads for background work), closed when done
const pool = AntiGem.thread.pool(2);
const parsed = await pool.run((text) => JSON.parse(text).items.length, [bigJsonText]);
pool.close();
```

| عضو | عوائد | معنى |
|---|---|---|
| `cores` | رقم | نوى وحدة المعالجة المركزية (`navigator.hardwareConcurrency` ، أو 4 عندما تكون غير معروفة) |
| `run(fn, args?, {transfer?})` | `Promise<result>` | يستدعي `fn(...args)` على مؤشر ترابط مجاني للتجمع المشترك |
| `map(items, fn)` | `Promise<result[]>` | يستدعي `fn(item)` لكل عنصر (أي قابل للتكرار) ، موزعًا على التجمع المشترك |
| `pool(size)` أو `pool({size})` | تجمع | حمام سباحة خاص بك: `{size, run(fn, args?, {transfer?}), map(items, fn), close()}` |

كيف يعمل:

- يحتوي التجمع المشترك على مؤشرات ترابط `cores - 1` (1 على الأقل). يتم تثبيت حجم المسبح على 1–16؛ بدون حجم هو عليه
`cores - 1`. تبدأ الخيوط عند الاستخدام الأول ويتم إعادة استخدامها؛ تنتظر الوظائف في قائمة الانتظار عندما تكون كافة سلاسل الرسائل مشغولة.
-**يتم نسخ الوظيفة إلى مؤشر الترابط كرمز مصدر.** ولا يمكنها استخدام متغيرات من خارج جسمها: pass
كل شيء في `args`. استخدم دالة سهم أو تعبير `function` ؛ طريقة مكتوبة باختصار
(`{ f() {} }`) أو لا يمكن إعادة بناء دالة منضمة من مصدرها. يمكنك أيضًا تمرير المصدر كسلسلة.
- قد تكون الوظيفة `async` ، وقد تستخدم `fetch` ، `indexedDB` ، `AntiGem.fs` ، `AntiGem.mcp` وبقية الوظائف
[SDK العامل](#what-workers-have).
- يتم نسخ الوسائط والنتيجة باستخدام نسخة منظمة. تم إرجاع `ArrayBuffer` أو الصفيف المكتوب كنتيجة
يتم نقله وليس نسخه. لنقل الوسائط بدلاً من نسخها، قم بإدراجها في `transfer`:

  ```js
  const pixels = ctx.getImageData(0, 0, w, h).data.buffer;
  const out = await AntiGem.thread.run((buf) => { const p = new Uint8ClampedArray(buf); for (let i = 0; i < p.length; i += 4) p[i] = 255 - p[i]; return buf; },
    [pixels], { transfer: [pixels] });
  ```

- خطأ تم طرحه يرفض الوعد باستخدام `Error` الذي له نفس `name` و `message` و `stack`. نتيجة ذلك
لا يمكن استنساخ الرفض باستخدام `DataCloneError`. إذا أبلغ مؤشر الترابط نفسه عن خطأ خارج وظيفتك، فستتم المهمة
يرفض بهذه الرسالة (أو "تعطل الموضوع").
- `close()` يوقف خيوط التجمع. يتم رفض المهام الموضوعة في قائمة الانتظار باستخدام `AbortError` ، ويتم رفض مكالمات `run` اللاحقة باستخدام
 `InvalidStateError`.

بالنسبة لسلسلة رسائل طويلة الأمد مع بروتوكول الرسائل الخاص بها، استخدم `new Worker('worker.js')` عادي.

## عمال الويب {#web-workers}

على سبيل المثال الأول، استخدم عاملاً لحساب قائمة بدون اتصال بالشبكة. في الصفحة المرئية، ابدأ تشغيل العامل وأرسل قيمة منظمة.

```js
const worker = new Worker('worker.js')
worker.onmessage = event => {
  AntiGem.ui.toast('Item count ' + event.data)
  worker.terminate()
}
worker.onerror = error => console.error(error.message)
worker.postMessage(['Socks', 'Charger', 'Pen'])
```

احفظ هذا الرمز باسم **worker.js** في نفس المجلد.

```js
self.onmessage = event => {
  const items = Array.isArray(event.data) ? event.data : []
  self.postMessage(items.length)
}
```

يجب أن تتلقى الصفحة 3. بالنسبة لوحدة ES، استخدم `new Worker('worker.js', { type: 'module' })`.

-**ملفات التطبيق** (`new Worker('worker.js')` أو Classic أو `{type: 'module'}`) تحصل على SDK المضافة في بداية
الملف بحلول وقت التشغيل، على نفس السطر بحيث تظل أرقام أسطر الخطأ صحيحة (بعد توجيه `'use strict'` إذا
هناك واحد).
-**يحصل عمال `blob:`** على تمهيد صغير يقوم بتحميل SDK أولاً، ثم blob الخاص بك.
- لا تحصل عناوين URL `data:` والأصول الأخرى على SDK.
- تعمل `importScripts()` والوحدة النمطية `import` للملفات الخاصة بالتطبيق.
- يمكن للعمال أن يبدأوا عمالهم؛ هؤلاء يحصلون على SDK أيضًا.
- يصل العامل إلى الكود الأصلي من خلال الصفحة التي أنشأته: عندما تغلق تلك الصفحة، يتوقف العاملون معها.

### ما لدى العمال {#what-workers-have}

| متاح | غير متوفر |
|---|---|
| `fetch` ، `XMLHttpRequest` ، `WebSocket` ، `EventSource` (أصلي، نفس أذونات الصفحة) | `localStorage` ، `sessionStorage` ، `AntiGem.storage` |
| `indexedDB` (نفس قواعد بيانات الصفحة) | مربعات حوار `AntiGem.ui` ، `viewMedia` ، `statusBar` |
| `AntiGem.fs`: `read` ، `readJSON` ، `write` ، `writeJSON` ، `list` ، `stat` ، `exists` ، `mkdir` ، `delete` ، `move` ، `url(path, {thumb?})` ، `folders` | `AntiGem.fs.pick` ، `pickFolder` ، `forgetFolder` |
| `AntiGem.notify`: `show` ، `dismiss` ، `schedule` ، `list` ، `cancel` ، `cancelAll` | `AntiGem.notify.channel` ، `deleteChannel` ، `active` |
| `AntiGem.cookies`: `list` ، `set` ، `delete` | `AntiGem.cookies.get` ، `import` ، `clear` |
| `AntiGem.mcp.list` ، `AntiGem.mcp.call` | `AntiGem.on` / `off` (لا توجد أحداث) ، `AntiGem.onBack` ، `AntiGem.nav` ، `AntiGem.intent` ، `AntiGem.background` |
| `AntiGem.permissions.all` ، `query` | `AntiGem.permissions.request` |
| `AntiGem.ui.toast` ، `AntiGem.device.haptic` ، `copy` ، `info` | `AntiGem.device.share` ، `paste` ، `openUrl` ، `status` |
| `AntiGem.thread` | `AntiGem.dev` ، `AntiGem.theme` ، `AntiGem.page` |
| `AntiGem.app` ، `AntiGem.sdk` ، `AntiGem.worker` (`true`) | `AntiGem.chat` ، `AntiGem.ui.viewFile` |

داخل العمال، يتم تحويل قيم `Date` إلى ميلي ثانية كما في الصفحات: في `notify.show` و `notify.schedule`
(`at` ، `until` ، `repeat.until` ، `countdown` ، `chronometer` ، أوقات الرسائل) وفي ملف تعريف الارتباط `expires`.

## لا يوجد SharedArrayBuffer {#no-sharedarraybuffer}

لا يمنح Android WebView العزلة عبر الأصل، لذا فإن `SharedArrayBuffer` و `Atomics.wait` على الذاكرة المشتركة هما
غير متوفر، مهما كانت الرؤوس التي ترسلها. لن يتم تشغيل المكتبات التي تحتاج إليها (بعض إصدارات WebAssembly التي تحتوي على سلاسل رسائل).
وضع الخيوط الخاصة بهم. نقل البيانات بين المواضيع مع الرسائل، ونقل `ArrayBuffer`s لتجنب النسخ.

## الحدود والأخطاء {#limits-and-errors}

| خطأ | متى |
|---|---|
| `DataCloneError` | لا يمكن استنساخ نتيجة مؤشر الترابط (الوظائف، عقد DOM،...) |
| `TypeError` | القيمة التي تم تمريرها إلى `run` ليست دالة (أو مصدر دالة) |
| `AbortError` | تم إغلاق المجمع أثناء انتظار المهمة |
| `InvalidStateError` | `run` على حمام سباحة مغلق |

- كل مؤشر ترابط عبارة عن مؤشر ترابط حقيقي لنظام التشغيل مع محرك JavaScript الخاص به: بدء تشغيل واحد يكلف الذاكرة وبعض الوقت. إعادة استخدام حمامات السباحة
بدلاً من إنشاء واحدة لكل وظيفة.
- اكتشف الأخطاء داخل العاملين وانشرها على الصفحة إذا كنت تريد رؤيتها في وحدة التحكم الخاصة بالصفحة.
