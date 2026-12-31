---
title: "تشغيل مهمة في الخلفية"
sidebar: "المهام الخلفية"
description: "قم بتسجيل المعالج واختيار جدول والتعامل مع إجراءات الإعلام وفحص حدود التشغيل أو العمل الذي تم تخطيه."
updated: 3.0.0-beta.11
---

قم بتعريف البرنامج النصي والإذن `background`. احصل على المنحة من الصفحة المرئية قبل تسجيل العمل. استخدم [تذكير](./15-notifications.md#reminders) عندما يكون كل ما تحتاجه هو إشعار في وقت معين.

عندما يحين موعد مهمة محددة، يقوم AntiGem بتحميل البرنامج النصي الخاص بك في صفحة بدون شاشة مرئية، ويستدعي المعالج المسجل ويغلق الصفحة عندما يستقر وعد المعالج. أكمل أعمال الشبكة والتخزين قبل تنفيذ هذا الوعد. كل شوط له 60 ثانية. يسمح AntiGem بما يصل إلى 48 عملية تشغيل لكل تطبيق خلال 24 ساعة ويقوم بتشغيل مهمة تطبيق صغير واحدة في المرة الواحدة عبر التطبيقات.

## يثبت {#setup}

1. قم بتعريف البرنامج النصي والإذن في `manifest.json`:

   ```json
   {
     "background": "background.js",
     "permissions": { "background": true, "network": { "hosts": ["api.example.com"] }, "notifications": true }
   }
   ```

`"background"` هو مسار متعلق بمجلد التطبيق، أو `{"script": "bg.js", "type": "module"}` لتحميله كملف ES
وحدة. يتم تجاهل المسارات ذات `..` أو المقاطع المخفية.

2. في `background.js` ، قم بتسجيل معالج لكل مهمة، في المستوى الأعلى من البرنامج النصي:

   ```js
   AntiGem.background.on('sync', async (task) => {
     const items = await (await fetch('https://api.example.com/new')).json();
     if (items.length) await AntiGem.notify.show({ id: 'sync', title: `${items.length} new items` });
   });
   ```

3. من التطبيق، اطلب الإذن وقم بتسجيل الجدول الزمني. التسجيل في كل بداية أمر جيد: موجود
المهمة تحافظ على توقيتها.

   ```js
   if (await AntiGem.permissions.request('background') === 'granted') {
     await AntiGem.background.register('sync', { every: '1h', network: 'any' });
   }
   ```

## واجهة برمجة التطبيقات {#api}

| عضو | عوائد | إذن | معنى |
|---|---|---|---|
| `register(name, options)` | `Promise<{name, schedule, next}>` | `background` | إنشاء مهمة أو تحديثها. `schedule` هو وصف (`'every 1h'` ، `'once in 10m'` ، `'daily at 07:30'`) ، `next` هو التشغيل التالي المتوقع (عصر مللي ثانية) |
| `list()` | `Promise<task[]>` | لا شيء | `[{name, schedule, next, lastRun?}]`; `lastRun` هو `{at, ms, status: 'ok' \| 'error' \| 'skipped', detail, reason}` |
| `cancel(name?)` | `Promise<void>` | لا شيء | يزيل مهمة؛ بدون اسم جميع مهام التطبيق |
| `run(name)` | `Promise<void>` | `background` | يقوم بتشغيل المعالج لـ `name` الآن (السبب `'manual'`). يتم حله بمجرد وضع التشغيل في قائمة الانتظار، وليس عند انتهائه |
| `on(name, fn)` | `undefined` | | في البرنامج النصي للخلفية: معالج المهمة `name`. يتعامل `'*'` مع أي مهمة بدون معالج خاص به. معالج واحد لكل اسم (يحل `on` الثاني محل الأول) |
| `isBackground` | منطقية | | `true` في صفحة الخلفية، `false` في الصفحات العادية |

تتكون أسماء المهام من 1 إلى 64 حرفًا أو رقمًا أو `.` أو `_` أو `-`.

## الجداول الزمنية {#schedules}

قم بتمرير واحد بالضبط من `every` أو `at` أو `delay`:

| الخيار | اكتب | معنى |
|---|---|---|
| `every` | المدة (`'15m'` ، `'1h'` ، `'1d'`) أو مللي ثانية | بشكل دوري، على الأقل كل 15 دقيقة. الجولة الأولى هي فترة كاملة بعد التسجيل. يقوم Android بتشغيله في الوقت المحدد تقريبًا وقد يجمعه مع أعمال أخرى |
| `at` | `Date` ، عصر مللي ثانية، `'HH:MM'` أو `'YYYY-MM-DDTHH:MM'` | وقت محدد، مع `repeat` اختياري (`'daily'` ، `'weekly'` ، `'weekdays'` ، `'hourly'` ، فاصل زمني 15 دقيقة أو أكثر، `{days, time}` ، بالإضافة إلى `until` و `count`). نفس قواعد [التذكيرات](./15-notifications.md#reminders) |
| `delay` | المدة أو مللي | مرة واحدة، منذ فترة طويلة من الآن. بمجرد انتهاء هذا التشغيل (أو تم تخطيه) ، تترك المهمة `list()` ولن يتم احتسابها ضمن حد المهمة |

الشروط، لـ `every` و `delay` فقط (يتم تشغيل مهمة `at` في وقتها بغض النظر):

| الخيار | القيم | الافتراضي | معنى |
|---|---|---|---|
| `network` | `'any'` (أو `'connected'`) ، `'unmetered'` (أو `'wifi'`) | لا شيء | انتظر حتى يكون هناك اتصال/اتصال غير محدود |
| `charging` | منطقية | `false` | انتظر حتى يتم شحن الهاتف |
| `batteryNotLow` | منطقية | `false` | انتظر حتى تكون البطارية منخفضة |

```js
await AntiGem.background.register('rain-check', { every: '1h', network: 'any' });
await AntiGem.background.register('digest', { at: '07:30', repeat: 'daily' });
await AntiGem.background.register('cleanup', { delay: '10m' });
await AntiGem.background.register('backup', { every: '1d', network: 'unmetered', charging: true });
```

يؤدي تسجيل اسم المهمة مرة أخرى إلى استبدال خياراتها. إعادة تسجيل مهمة `every` بنفس نوع الجدول الزمني
يحافظ على توقيته؛ يؤدي التبديل بين `every` و `at` و `delay` إلى بدء جدول زمني جديد. تم تسجيل مهمة `delay` مرة أخرى
يبدأ تأخيره من جديد.

## المعالج {#the-handler}

```js
AntiGem.background.on('hn-digest', async (task) => {
  // task = {name, reason, runId, data}
  const [topId] = await (await fetch('https://hacker-news.firebaseio.com/v0/topstories.json')).json();
  if (localStorage.getItem('hn.top') === String(topId)) return;
  localStorage.setItem('hn.top', String(topId));
  await AntiGem.notify.show({ id: 'hn', title: 'New #1 on Hacker News' });
  console.log(`hn-digest (${task.reason}): ${topId}`);
});
```

| المجال | معنى |
|---|---|
| `name` | اسم المهمة |
| `reason` | `'schedule'` (مهمة `every` أو `delay`) ، `'alarm'` (مهمة `at`) ، `'manual'` (`run()` أو "التشغيل الآن" في معلومات التطبيق) ، `'notification'` (زر إعلام، انظر أدناه) |
| `runId` | معرف فريد لهذا التشغيل |
| `data` | بالنسبة لتشغيل `'notification'` ، حدث الإعلام؛ وإلا `null` |

-**وعد المعالج هو التشغيل.** قم بتنفيذ كل العمل، و `await` ، قبل عودة المعالج. عند الوعد
يحل يتم تسجيل التشغيل كـ `ok` ؛ يسجل الرفض أو الخطأ `error` برسالته. ثم الصفحة
مغلق.
- قم بتسجيل المعالجات في المستوى الأعلى من البرنامج النصي للخلفية، بشكل متزامن. يبحث AntiGem عن المعالج عندما يكون
تم تحميل الصفحة؛ تفشل المهمة التي لا تحتوي على معالج مع "لا يوجد معالج".
- قد يقوم البرنامج النصي بتحميل المزيد من التعليمات البرمجية: `importScripts` غير متاح (إنها صفحة) ، ولكن تمت إضافة علامات `<script>` إلى
تعمل عمليات الاستيراد الثابتة `document` و `import()` ومع `"type": "module"`.
- قد يتم إبطاء المؤقتات (`setTimeout`) في الصفحة غير المرئية. انتظر الوعود بدلاً من انتظار الموقتات.

## أزرار الإخطار {#notification-buttons}

يؤدي الضغط على زر الإشعارات مع `open: false` ، أو الرد المضمن أثناء عدم وجود التطبيق على الشاشة، إلى تشغيل
البرنامج النصي للخلفية باسم المهمة `notification` (عندما يحتوي التطبيق على برنامج نصي للخلفية و `background`
إذن). الحدث في `task.data`:

```js
AntiGem.background.on('notification', async (task) => {
  const e = task.data;                     // {id, action, reply?}
  if (e.id === 'timer' && e.action === 'pause') await pauseTimerFromStoredState();
  if (e.reply) localStorage.setItem('lastReply', e.reply);
});
```

تستخدم عمليات التشغيل هذه نفس حدود عمليات التشغيل الأخرى، باستثناء أنها تعمل أيضًا في وضع توفير طاقة البطارية. بدون السيناريو الخلفية
أو إذن، ينتظر الحدث حتى يتم فتح التطبيق بدلاً من ذلك. إذا تم تخطي التشغيل (تم الوصول إلى الحد اليومي،
تم إيقاف وضع المطور، والإذن المطلوب مفقود، وتم إيقاف تشغيل إذن `background` ،...) ، الحدث
لم يضيع أيضًا: يحصل التطبيق عليه كحدث `notification` مع `queued: true` عند فتحه في المرة التالية. يرى
[الإخطارات](./15-notifications.md#events).

## ما يعمل في صفحة الخلفية {#what-works-in-the-background-page}

احتفظ بمعاينات ومكالمات `AntiGem.chat.draft` و `AntiGem.chat.ask` وملفات PDF المحلية والصوتية التي تحتاج إلى موافقة لكل استخدام في الصفحة المرئية. لا يمكن لمهمة الخلفية توفير مربع حوار النقر أو المراجعة المطلوب. الكتابة في الحافظة بدون نقرة أخيرة تحتاج إلى منحة الحافظة.

صفحة الخلفية هي صفحة عادية للتطبيق لا تظهر أبدًا. لها نفس الأصل ونفس التخزين و
نفس الأذونات مثل صفحات التطبيق.

| يعمل | لا |
|---|---|
| `fetch` ، `XMLHttpRequest` ، `WebSocket` ، `EventSource` | مربعات الحوار: رفض `AntiGem.ui.alert/confirm/prompt/sheet/pickDate/pickTime/viewMedia` باستخدام `NotSupportedError` |
| `localStorage` ، `sessionStorage` ، `AntiGem.storage` ، IndexedDB | `AntiGem.fs.pick` ، `AntiGem.fs.pickFolder` (`NotSupportedError`) |
| `AntiGem.fs` (القراءة والكتابة) ، `AntiGem.cookies` | `AntiGem.device.share` ، `AntiGem.device.openUrl` ، `AntiGem.intent.send` (`NotSupportedError`) |
| `AntiGem.notify` (عرض، جدول زمني، …) | لا يظهر `AntiGem.permissions.request` أي مطالبة؛ تقوم بإرجاع الحالة الحالية |
| `AntiGem.mcp` ، `AntiGem.thread` ، عمال الويب | `AntiGem.ui.toast` و `AntiGem.ui.statusBar` لا يفعلان شيئًا |
| `AntiGem.background.register/list/cancel/run` | يعود `alert()` مرة واحدة، ويعود `confirm()` إلى `false` ويعود `prompt()` إلى `null` ، مع وجود تحذير في وحدة التحكم |
| `AntiGem.device.copy/info/status` ، `console.*` | لا يتم إرسال أحداث `resume` و `pause` و `network` و `battery` |

تغييرات `localStorage` و `AntiGem.storage` التي تم إجراؤها هنا تصل إلى الصفحات المفتوحة من التطبيق كأحداث `storage` ، كالعادة.
`AntiGem.page.background` و `AntiGem.background.isBackground` هما `true`.

## حدود {#limits}

| الحد | القيمة |
|---|---|
| المهام لكل تطبيق | 10 (زكسق0قزكس). تتوقف مهمة `delay` عن العد بمجرد الانتهاء من تشغيلها |
| أقصر `every` (وفاصل التكرار) | 15 دقيقة (`NotAllowedError`) |
| يعمل لكل تطبيق | 48 في أي 24 ساعة. عدد مرات التشغيل الناجحة والفاشلة؛ تلك التي تم تخطيها لا تفعل ذلك. يتم تخطي المزيد من عمليات التشغيل |
| الوقت لكل تشغيل | 60 ثانية، ثم يتم إيقاف التشغيل وتسجيله كخطأ ("توقف بعد 60 ثانية") |
| التزامن | يتم تشغيل خلفية واحدة في كل مرة عبر جميع التطبيقات المصغرة؛ والبعض الآخر ينتظر دوره |
| موفر البطارية | يتم تخطي عمليات التشغيل المجدولة (`'schedule'`) والدقيقة (`'alarm'`). لا يزال يتم تشغيل `'manual'` و `'notification'` |
| التشغيل الأول لمهمة `every` | فترة كاملة بعد تسجيله |
| أعطال الشبكة | تتم إعادة محاولة التشغيل الذي يفشل بسبب خطأ في الشبكة (لا يمكن حله أو الاتصال به، انتهاء المهلة) في محاولته الأولى مرة واحدة، بعد حوالي 30 ثانية |
| أشواط غاب `at` | بعد إعادة التشغيل، يستمر تشغيل `at` الذي يتأخر لمدة ساعة واحدة على الأكثر؛ ينتقل كبار السن إلى المرة القادمة |

يتم أيضًا تخطي التشغيل (المسجل باستخدام `status: 'skipped'` والسبب) عندما لا يكون إذن `background`
تم منحه، وكان الإذن المطلوب مفقودًا، وكان التطبيق عبارة عن تطبيق تطوير ووضع المطور متوقف عن التشغيل، أو تم تثبيته
ملفات التطبيق لم تعد تتطابق مع توقيعه. يحتفظ تشغيل `notification` الذي تم تخطيه بحدثه: حيث يتم تسليمه إلى التطبيق،
مع `queued: true` ، عند فتح التطبيق في المرة التالية.

قد يقوم Android بتأخير أو تخطي العمل في الخلفية أثناء تحسين استخدام بطارية AntiGem (تعرض معلومات التطبيق تحذيرًا مع علامة
زر "السماح") ، والأوقات المحددة تحتاج إلى الوصول إلى "التنبيهات والتذكيرات" الخاصة بـ AntiGem على نظام التشغيل Android 12+. قوة إيقاف AntiGem
يوقف جميع الأعمال المجدولة حتى يتم فتح AntiGem مرة أخرى.

## رؤية ما حدث {#seeing-what-happened}

- تقوم `AntiGem.background.list()` بإرجاع كل مهمة مع `lastRun` الخاصة بها.
- معلومات التطبيق → الخلفية تسرد المهام، آخر تشغيل لها (الوقت، الحالة، المدة، الخطأ) ، كم عدد المهام اليومية الـ 48
تم استخدام عمليات التشغيل وزر "التشغيل الآن".
- كل تشغيل يكتب سطرًا في سجل وحدة التحكم الخاصة بالتطبيق، مثل `Background task "sync" (schedule) finished in 812 ms`
(أو `failed in … ms: <error>`) ، وكل شيء يسجله البرنامج النصي يذهب إلى هناك أيضًا. يرى
[استكشاف الأخطاء وإصلاحها](./08-troubleshooting.md).

## أخطاء {#errors}

| خطأ | متى |
|---|---|
| `NotAllowedError` | `register` أو `run` بدون إذن `background` ؛ فاصل زمني أقل من 15 دقيقة |
| `InvalidStateError` | `register` أو `run` عندما لا يحتوي البيان على برنامج نصي `background` |
| `TypeError` | اسم المهمة غير صالح؛ لا شيء من `every` ، `at` ، `delay` ؛ مدة أو وقت سيئ؛ `at` في الماضي |
| `QuotaExceededError` | أكثر من 10 مهام |
