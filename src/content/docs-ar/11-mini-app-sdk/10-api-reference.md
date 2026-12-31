---
title: "مرجع Mini App JavaScript API"
sidebar: "مرجع واجهة برمجة التطبيقات"
description: "ابحث عن أساليب SDK والأحداث وأسماء الأذونات ودعم العاملين والبدائل الأصلية لواجهات برمجة تطبيقات الويب ومعالجة الأخطاء."
updated: 3.0.0-beta.11
---

يقوم AntiGem بإدخال `window.AntiGem` في صفحات تطبيقك المصغر قبل تشغيل البرامج النصية الخاصة بك. اتصل بـ SDK من تطبيق صغير مفتوح على الهاتف. لا توفر علامة تبويب المتصفح العادية واجهات برمجة التطبيقات هذه.

استخدم [البرنامج التعليمي للعداد](./02-getting-started.md) لصفحة أولى فعالة. قبل إضافة الميزات المحمية، قم بمراجعة [الإعلانات الواضحة](./03-manifest.md) و [الأذونات](./04-permissions.md).

## حيث يتم تشغيل SDK {#where-the-sdk-runs}

| السياق | ما فيه |
|---|---|
| صفحة (`index.html` ، الصفحات المدفوعة) | كائن `AntiGem` الكامل أدناه |
| صفحة الخلفية (البرنامج النصي `background` للبيان) | SDK موجود. لا يمكن فتح مربعات الحوار والمنتقيات التفاعلية. تتطلب طلبات الدردشة ومعاينات الملفات المقدمة. انظر [الخلفية](./16-background.md) |
| عامل الويب أو مؤشر ترابط `AntiGem.thread` | `AntiGem` أصغر (انظر [في العمال](#in-workers)). انظر [المواضيع](./18-threads.md) |

بالنسبة للوعد المرفوض، قم بفحص `error.name` و `error.message`. تستخدم بعض حالات الفشل `DOMException` الأصلي، والبعض الآخر خطأ JavaScript مثل `TypeError`. الطرق التي تحمل علامة **لا وعد** تعود على الفور. تحقق من وحدة التحكم بحثًا عن الأخطاء. راجع [أسماء الأخطاء](#error-names).

## أعضاء على أعلى مستوى {#top-level-members}

| عضو | اكتب | معنى | صفحة |
|---|---|---|---|
| `AntiGem.sdk` | رقم | إصدار SDK، حاليًا `1` | |
| `AntiGem.app` | كائن (مجمد) | `{id, name, version, origin}` من هذا التطبيق | [البدء](./02-getting-started.md) |
| `AntiGem.page` | كائن (مجمد) | `{id, path, params, root, background}` من هذه الصفحة. `params` = سلسلة استعلام الصفحة ككائن (القيم هي سلاسل). `root` هو `true` في الصفحة الأولى، و `false` في الصفحات المدفوعة. `background` هو `true` في صفحة الخلفية | [ui](./14-ui.md#pages-and-navigation) |
| `AntiGem.ready` | وعد | يتم حله بمجرد إجابة الجانب الأصلي. لا تحتاج إلى الانتظار قبل الاتصال بواجهات برمجة التطبيقات | |
| `AntiGem.theme` | كائن | `{dark, colors, appColor}` ، يتم تحديثه في كل حدث `theme` | [ui](./14-ui.md#theme-and-dark-mode) |
| `AntiGem.on(event, fn)` | وظيفة | يستمع إلى أحد [الأحداث](#events). يتم تجاهل أسماء الأحداث غير المعروفة | |
| `AntiGem.off(event, fn)` | وظيفة | يزيل المستمع | |
| `AntiGem.onBack(fn)` | وظيفة → وظيفة | يضيف المعالج الخلفي. تقوم `fn()` بإرجاع `true` (بشكل متزامن) عند معالجتها مرة أخرى. إرجاع دالة تزيل المعالج | [ui](./14-ui.md#back-button) |
| `AntiGem.reload()` | لا وعد | يعيد تحميل هذه الصفحة | |
| `AntiGem.storage` | مساحة الاسم | تخزين القيمة الرئيسية بقيم JSON | [تخزين](./11-storage.md#antigemstorage) |
| `AntiGem.fs` | مساحة الاسم | ملفات | [ملفات](./12-files.md) |
| `AntiGem.permissions` | مساحة الاسم | حالات الإذن والمطالبات | [أذونات](./04-permissions.md) |
| `AntiGem.ui` | مساحة الاسم | مربعات الحوار الأصلية، والخبز المحمص، وعارض الوسائط، وشريط الحالة | [ui](./14-ui.md) |
| `AntiGem.device` | مساحة الاسم | اللمس والحافظة والمشاركة والروابط ومعلومات الجهاز والحالة | [ui](./14-ui.md#device-helpers) ، [المقاصد](./17-intents.md#device-status) |
| `AntiGem.notify` | مساحة الاسم | الإخطارات والتذكيرات | [الإخطارات](./15-notifications.md) |
| `AntiGem.nav` | مساحة الاسم | الصفحات الأصلية | [ui](./14-ui.md#pages-and-navigation) |
| `AntiGem.cookies` | مساحة الاسم | جرة ملفات تعريف الارتباط الخاصة بالتطبيق | [تخزين](./11-storage.md#cookies) |
| `AntiGem.background` | مساحة الاسم | مهام الخلفية | [الخلفية](./16-background.md) |
| `AntiGem.intent` | مساحة الاسم | مشاركة / فتح مع تطبيقات أخرى | [النوايا](./17-intents.md) |
| `AntiGem.chat` | مساحة الاسم | قم بإعداد مسودة أو طلب نص من المحادثة المفتوحة بعد مراجعة المستخدم | [دردشة](./20-chat.md) |
| `AntiGem.mcp` | مساحة الاسم | اتصل بخوادم أداة MCP الخاصة بـ AntiGem | [mcp](./19-mcp.md) |
| `AntiGem.dev` | مساحة الاسم | أدوات المطور | [استكشاف الأخطاء وإصلاحها](./08-troubleshooting.md) |
| `AntiGem.thread` | مساحة الاسم | تشغيل الوظائف على مراكز وحدة المعالجة المركزية الأخرى | [المواضيع](./18-threads.md) |

## الأحداث {#events}

استمع مع `AntiGem.on(name, fn)`. يتم قبول هذه الأسماء فقط.

| الحدث | البيانات | متى | صفحة |
|---|---|---|---|
| `theme` | `{dark, colors, appColor}` | تم تغيير سمة AntiGem أو الوضع الفاتح/المظلم | [ui](./14-ui.md#theme-and-dark-mode) |
| `resume` | `null` | عادت هذه الصفحة إلى الظهور على الشاشة بعد `pause` (تطبيق آخر، الصفحة الرئيسية، شاشة القفل، مرة أخرى من صفحة مدفوعة). لم ترسل على أول فتح | [نوايا](./17-intents.md#lifecycle-events) |
| `pause` | `null` | شاشة هذه الصفحة غادرت الواجهة | [النوايا](./17-intents.md#lifecycle-events) |
| `storage` | `{key}` (`key` هو `null` بعد `clear()`) | صفحة أخرى من التطبيق غيرت `AntiGem.storage`. تؤدي التغييرات التي تم إجراؤها على `localStorage` إلى إطلاق الحدث `window` `storage` القياسي بدلاً من ذلك | [التخزين](./11-storage.md) |
| `permission` | `{name, state}` | تم تغيير حالة الإذن | [أذونات](./04-permissions.md) |
| `notification` | `{id, action, reply?, queued?}` | نقرة أو زر أو رد مضمّن أو تمرير سريع بعيدًا على أحد إشعارات التطبيق | [الإشعارات](./15-notifications.md#events) |
| `intent` | `{action, type?, text?, url?, path?, title?, data?, params?, from}` | أرسل تطبيق آخر أو ورقة مشاركة Android أو رابط شيئًا ما إلى هذا التطبيق | [النوايا](./17-intents.md#receiving) |
| `network` | `{online, type, metered}` | تم تغيير الاتصال أثناء ظهور الصفحة على الشاشة | [النوايا](./17-intents.md#device-status) |
| `battery` | `{level, charging, saver}` | تغيرت حالة البطارية أثناء ظهور الصفحة على الشاشة | [النوايا](./17-intents.md#device-status) |

```js
AntiGem.on('theme', (t) => console.log('dark mode:', t.dark));
AntiGem.on('notification', (e) => { if (e.action === 'pause') pauseTimer(); });
```

## AntiGem.storage {#antigemstorage}

متزامن. يتم تخزين القيم كـ JSON. لا حاجة إلى إذن. انظر [التخزين](./11-storage.md#antigemstorage).

| الطريقة | عوائد | معنى |
|---|---|---|
| `get(key, fallback?)` | القيمة | القيمة المخزنة (التي تم تحليلها من JSON) ، أو `fallback` عندما يكون المفتاح مفقودًا |
| `set(key, value)` | `undefined` | المتاجر `JSON.stringify(value)` (يتم تخزين `undefined` كـ `null`) |
| `remove(key)` | `undefined` | يحذف مفتاح |
| `keys()` | `string[]` | جميع مفاتيح `AntiGem.storage` (وليست `localStorage`) |
| `clear()` | `undefined` | يحذف كل مفتاح `AntiGem.storage` |

## AntiGem.fs {#antigemfs}

استخدم `data/…` للملفات الخاصة و `app:<id>/…` لمجموعة مشتركة. تتطلب المسارات الرئيسية والمسارات المطلقة الوصول. انظر [الملفات](./12-files.md).

| الطريقة | عوائد | إذن |
|---|---|---|
| `read(path, {encoding?: 'utf8' \| 'base64'})` | `Promise<string>` | قراءة الوصول إلى المجلد |
| `readJSON(path)` | `Promise<any>` | الوصول للقراءة |
| `write(path, data, {append?})` | `Promise<void>`. `data`: سلسلة أو `Blob` أو `ArrayBuffer` أو مصفوفة مكتوبة | الوصول للكتابة |
| `writeJSON(path, value)` | `Promise<void>` (مطبوعة بشكل جميل، مسافتان) | الوصول للكتابة |
| `list(path)` | `Promise<[{name, path, type: 'file'\|'dir'\|'link', size, mtime, link?, blocked?}]>` | الوصول للقراءة |
| `stat(path)` | `Promise<{name, path, type, size, mtime} \| null>` | أي الوصول إلى المجلد |
| `exists(path)` | `Promise<boolean>` | أي الوصول إلى المجلد |
| `mkdir(path)` | `Promise<void>` (يخلق الوالدين) | الوصول للكتابة |
| `delete(path, {recursive?})` | `Promise<void>` | الوصول للكتابة |
| `move(from, to)` | `Promise<void>` | حق الوصول إلى كل من |
| `url(path, {thumb?})` | `string` (متزامن) | تم التحقق منه عند تحميل عنوان URL |
| `pick({accept?, multiple?})` | `Promise<[{name, path, size, type}]>` | لا شيء (يتم نسخ الملفات إلى `data/imports/`) |
| `pickFolder()` | `Promise<{path, access} \| null>` | بيان `storage.pick` |
| `folders()` | `Promise<[{path, access, source, app?}]>` | لا شيء |
| `forgetFolder(path?)` | `Promise<void>` | لا شيء |

## AntiGem.permissions {#antigempermissions}

راجع [الأذونات](./04-permissions.md).

| الطريقة | عوائد | معنى |
|---|---|---|
| `all()` | `{name: state}` | كل إذن معلن وحالته |
| `query(name)` | `'granted' \| 'denied' \| 'prompt' \| 'undeclared'` | إذن واحد، بشكل متزامن |
| `request(name)` | `Promise<'granted' \| 'denied' \| 'prompt' \| 'undeclared'>` | يُظهر الموجه الأصلي عند الإعلان عن الإذن وعدم منحه. في صفحة الخلفية تقوم فقط بإرجاع الحالة الحالية |

تتضمن أسماء الأذونات `chat.draft` ، و `chat.ask` ، و `network` ، و `localhost` ، و `notifications` ، و `background` ، و `clipboard` ، و `camera` ، و `microphone` ،
`storage:<path>` (واحد لكل مجلد معلن) ، `storage:all` ، `mcp:<server>` و `mcp:<server>/<tool>`. `request('storage')` يسأل عن كل شيء
المجلد المعلن الذي لم يتم منحه بعد. `query('storage')` (الصفحات والعاملون) هو `granted` فقط عند الإعلان عن كل منها
تم منح المجلد، `prompt` بينما لم يتم تحديد أي مجلد، وإلا `denied`.

## AntiGem.ui {#antigemui}

استخدم أساليب واجهة المستخدم على صفحة مرئية. في الخلفية، لا يمكن فتح مربعات الحوار والمنتقيات، وتحتاج معاينة الملف إلى نقرة في المقدمة ولا يفعل `toast` و `statusBar` أي شيء. راجع [UI](./14-ui.md).

| الطريقة | عوائد | معنى |
|---|---|---|
| `toast(text, {long?})` | لا وعد | أندرويد نخب |
| `alert(message \| {title?, message, ok?})` | `Promise<void>` | التنبيه الأصلي |
| `confirm(message \| {title?, message?, ok?, cancel?, destructive?})` | `Promise<boolean>` | `false` عند الإلغاء أو الرفض |
| `prompt(message \| {title?, message?, value?, placeholder?, ok?, cancel?})` | `Promise<string \| null>` | `null` عند الإلغاء |
| `sheet({title?, items: [{id, label, icon?, destructive?}]})` | `Promise<string \| null>` | العنصر المختار `id` |
| `pickDate({value?: 'YYYY-MM-DD', title?})` | `Promise<string \| null>` | `'YYYY-MM-DD'` |
| `pickTime({value?: 'HH:MM'})` | `Promise<string \| null>` | `'HH:MM'` (24 ساعة) |
| `viewFile(src)` | `Promise<void>` | بعد النقر، افتح ملف PDF أو ملف صوتي محلي قابل للقراءة في العارض الأصلي. يتم حلها عند الإطلاق. |
| `viewMedia(items \| {items, index?})` | `Promise<{index}>` | عارض الصور/الفيديو الأصلي؛ يتم حله عند إغلاقه باستخدام الفهرس الأخير المعروض |
| `statusBar({color?})` | لا وعد | لون شريط الحالة (قيمة لون CSS، `var(--name)` أيضًا) ؛ لا يوجد لون، أو قيمة ليست لونًا = العودة إلى الوضع الافتراضي |

## AntiGem.device {#antigemdevice}

راجع [ui](./14-ui.md#device-helpers) و [المقاصد](./17-intents.md#device-status).

| الطريقة | عوائد | إذن | معنى |
|---|---|---|---|
| `haptic(kind?)` | لا وعد | لا شيء | `'light'` (افتراضي) ، `'medium'` ، `'heavy'` ، `'selection'` ، `'success'` ، `'warning'` ، `'error'` |
| `share({title?, text?, url?})` | `Promise<void>` | لا شيء | ورقة مشاركة Android مع النص |
| `copy(text)` | `Promise<void>` | النقر الأخير أو `clipboard` | اكتب ما يصل إلى 250.000 حرفًا في الحافظة |
| `paste()` | `Promise<string>` | `clipboard` | يقرأ الحافظة (`''` عندما تكون فارغة) |
| `openUrl(url)` | `Promise<void>` | لا شيء (يسأل المستخدم عندما لا يتم منح `network`) | يفتح رابط `http(s)` أو `mailto` أو `tel` خارج AntiGem |
| `info()` | `Promise<{manufacturer, model, android, sdk, dark, locale}>` | لا شيء | حقائق الجهاز |
| `status()` | `Promise<{network: {online, type, metered}, battery: {level, charging, saver}}>` | لا شيء | الاتصال والبطارية الآن |

## AntiGem.notify {#antigemnotify}

راجع [الإشعارات](./15-notifications.md).

| الطريقة | عوائد | إذن |
|---|---|---|
| `show(options)` | `Promise<{id}>` | `notifications` |
| `channel({id, name?, description?, importance?, sound?, vibrate?, lights?, badge?})` | `Promise<{id, importance}>` | `notifications` |
| `deleteChannel(id)` | `Promise<void>` | لا شيء |
| `active()` | `Promise<[{id, title, body, ongoing, posted}]>` | لا شيء |
| `dismiss(id?)` | `Promise<void>` (بدون معرف = جميع إشعارات التطبيق المعروضة) | لا شيء |
| `schedule(options)` | `Promise<{id, at, repeat}>` | `notifications` |
| `list()` | `Promise<[{id, title, body, repeat, at}]>` | لا شيء |
| `cancel(id)` | `Promise<void>` (يلغي التذكير ويزيل إشعاره) | لا شيء |
| `cancelAll()` | `Promise<void>` | لا شيء |

## AntiGem.nav {#antigemnav}

راجع [ui](./14-ui.md#pages-and-navigation). الثلاثة لا يعودون بشيء.

| الطريقة | معنى |
|---|---|
| `push(path, params?)` | يفتح `path` (بالنسبة لمجلد التطبيق) كصفحة أصلية جديدة. `params` تصبح سلسلة الاستعلام؛ قيم الكائنات مشفرة بـ JSON |
| `back()` | يغلق هذه الصفحة. في الصفحة الجذرية، يرسل التطبيق إلى الخلفية |
| `close()` | يغلق التطبيق بالكامل (جميع صفحاته) |

## AntiGem.cookies {#antigemcookies}

فقط للمضيفين الذين قد يصل إليهم التطبيق. انظر [التخزين](./11-storage.md#cookies).

| الطريقة | عوائد |
|---|---|
| `list(url?)` | `Promise<[{name, value, domain, path, expires, session, secure, httpOnly, hostOnly}]>`: ملفات تعريف الارتباط التي سيتم إرسالها إلى `url` ، أو كافة ملفات تعريف الارتباط |
| `get(url, name)` | `Promise<cookie \| null>` |
| `set({url, name, value, path?, domain?, expires?, maxAge?, secure?, httpOnly?})` | `Promise<cookie>` |
| `import(url, header, {days?})` | `Promise<number>`: كم عدد الذين تم حفظهم |
| `delete({url?, name?, path?})` | `Promise<number>`: كم تمت إزالته |
| `clear(url?)` | `Promise<number>` |

## AntiGem.background {#antigembackground}

انظر [الخلفية](./16-background.md).

| عضو | عوائد | إذن |
|---|---|---|
| `isBackground` | منطقي: `true` داخل صفحة الخلفية | |
| `register(name, {every} \| {delay} \| {at, repeat?}, plus network?, charging?, batteryNotLow?)` | `Promise<{name, schedule, next}>` | `background` |
| `list()` | `Promise<[{name, schedule, next, lastRun?}]>` | لا شيء |
| `cancel(name?)` | `Promise<void>` (بدون اسم = جميع المهام) | لا شيء |
| `run(name)` | `Promise<void>`: يقوم بتشغيل المهمة الآن | `background` |
| `on(name, fn)` | `undefined`: في البرنامج النصي للخلفية، معالج المهمة `name` (`'*'` = أي) | |

## AntiGem.intent {#antigemintent}

انظر [المقاصد](./17-intents.md).

| عضو | عوائد |
|---|---|
| `send({action?, type?, text?, url?, path?, title?, data?})` | `Promise<{to} \| null>`: `to` هو معرف التطبيق المتلقي أو `'android'` ؛ `null` عندما ألغى المستخدم |
| `current` | آخر حدث `intent` تلقته هذه الصفحة، أو `null` |

## AntiGem.mcp {#antigemmcp}

يتطلب الخادم المقابل أو منحة الأداة الفردية. تتم تصفية الاكتشاف وقد تتطلب الإجراءات مزيدًا من التأكيد. انظر [mcp](./19-mcp.md).

| الطريقة | عوائد |
|---|---|
| `list(server)` | `Promise<tool[]>` |
| `call(server, tool, args?)` | `Promise<result>` (نتيجة MCP `tools/call`) |

## AntiGem.dev {#antigemdev}

كلاهما لا يعودان بشيء. راجع [استكشاف الأخطاء وإصلاحها](./08-troubleshooting.md).

| الطريقة | معنى |
|---|---|
| `console()` | يفتح لوحة وحدة التحكم الأصلية (السجلات والأخطاء وإدخال JS) |
| `devtools()` | يفتح Eruda DevTools في هذه الصفحة |

## AntiGem.thread {#antigemthread}

راجع [المواضيع](./18-threads.md).

| عضو | عوائد |
|---|---|
| `cores` | عدد نوى وحدة المعالجة المركزية (`navigator.hardwareConcurrency` ، 4 عندما تكون غير معروفة) |
| `run(fn, args?, {transfer?})` | `Promise<result>`: `fn(...args)` على خيط تجمع |
| `map(items, fn)` | `Promise<result[]>`: `fn(item)` لكل عنصر بالترتيب |
| `pool(size \| {size})` | `{size, run, map, close}`: مجموعة خاصة بك (من 1 إلى 16 موضوعًا) |

## في العمال {#in-workers}

داخل Web Worker أو مؤشر ترابط `AntiGem.thread` ، يحتوي `AntiGem` على هؤلاء الأعضاء فقط. `AntiGem.worker` هو `true` هناك.

| عضو | طرق |
|---|---|
| `sdk` ، `app` ، `worker` | كما في الصفحات |
| `fs` | `read` ، `readJSON` ، `write` ، `writeJSON` ، `list` ، `stat` ، `exists` ، `mkdir` ، `delete` ، `move` ، `url(path, {thumb?})` ، `folders` |
| `permissions` | `all`, `query` |
| `ui` | `toast` |
| `device` | `haptic`, `copy`, `info` |
| `notify` | `show`, `dismiss`, `schedule`, `list`, `cancel`, `cancelAll` |
| `cookies` | `list`, `set`, `delete` |
| `mcp` | `list`, `call` |
| `thread` | `run`, `map`, `pool`, `cores` |

في العمال، يتم تحويل قيم `Date` إلى ميلي ثانية كما في الصفحات: `notify.show` / `notify.schedule` (`at` ،
`until` ، `repeat.until` ، `countdown` ، `chronometer` ، أوقات الرسائل) وملف تعريف الارتباط `expires`.

## واجهات برمجة تطبيقات الويب القياسية التي يستبدلها SDK {#standard-web-apis-the-sdk-replaces}

| واجهة برمجة التطبيقات | ماذا يحدث | صفحة |
|---|---|---|
| `localStorage` ، `sessionStorage` | أصلي، متزامن؛ تتم مشاركة `localStorage` بواسطة كل صفحة من صفحات التطبيق | [تخزين](./11-storage.md) |
| فئات `indexedDB` و `IDB*` | SQLite الأصلي | [تخزين](./11-storage.md#indexeddb) |
| `fetch` ، `XMLHttpRequest` ، `WebSocket` ، `EventSource` ، `navigator.sendBeacon` | مكدس الشبكة الأصلي، لا يوجد CORS، تم التحقق من الإذن | [شبكة](./13-network.md) |
| `Worker` | يحصل على SDK داخل | [المواضيع](./18-threads.md) |
| `alert()` ، `confirm()` ، `prompt()` | مربعات الحوار الأصلية بعنوان اسم التطبيق. في مهمة الخلفية يعودون مرة واحدة (`confirm()` → `false`, `prompt()` → `null`) | [ui](./14-ui.md#native-dialogs) |
| `<input type="file">` | منتقي الملفات الأصلي؛ مع `capture` ، تطبيق الكاميرا (يحتاج إلى `camera`) | [ملفات](./12-files.md#picking-files) |
| `RTCPeerConnection` ، `webkitRTCPeerConnection` ، `RTCDataChannel` | تمت الإزالة (`undefined`) | [شبكة](./13-network.md#not-supported) |
| `navigator.serviceWorker.register` | يرفض مع `NotSupportedError` | [شبكة](./13-network.md#not-supported) |
| `navigator.geolocation` | نفى دائما | [ui](./14-ui.md#device-helpers) |

## أسماء الأخطاء {#error-names}

| الاسم | سبب نموذجي |
|---|---|
| `NotAllowedError` | لم يتم الإعلان عن الإذن أو لم يتم منحه، المسار خارج المجلدات المسموح بها، المضيف ليس في البيان، رفض المستخدم |
| `NotFoundError` | لا يوجد مثل هذا الملف أو المجلد أو القناة أو خادم MCP أو لا يوجد تطبيق يقبل نية |
| `NotSupportedError` | استدعاء واجهة المستخدم في صفحة الخلفية؛ طريقة غير معروفة عمال الخدمة |
| `TypeError` | الوسائط غير الصحيحة: المسار أو عنوان URL أو المدة أو القناة أو اسم المهمة غير صالح؛ فشل الشبكة في `fetch` |
| `InvalidStateError` | الكتابة إلى مسار المجلد، وحذف مجلد غير فارغ بدون `recursive` ، ولا يوجد برنامج نصي `background` في البيان |
| `QuotaExceededError` | عدد كبير جدًا من الإشعارات أو القنوات أو التذكيرات أو المهام؛ `fs.read` لملف يزيد حجمه عن 64 ميجابايت |
| `AbortError` | تم إحباط طلب أو مهمة تجمع سلاسل المحادثات، أو تم رفض طلب محادثة أو تم تغيير الصفحة |
| `DataError` | تعذر نسخ بيانات الحافظة |
| `TimeoutError` | سؤال الوكيل الذي تمت مراجعته تجاوز الدقيقتين |
| `SecurityError` | فشل الملف الموقع في التحقق من تكامله |
| `OperationError` | أرجع خادم MCP خطأ |
| `DataCloneError` | لا يمكن تخزين القيمة في IndexedDB أو إرسالها مرة أخرى من سلسلة رسائل |

## الوصول إلى الدردشة من خلال تطبيق صغير مرئي {#chat-access-from-a-visible-mini-app}

| الطريقة | النتيجة | إذن |
| --- | --- | --- |
| `AntiGem.chat.draft({prompt, files})` | `Promise<true>` عند التسليم الناجح لمراجعة المستخدم. يقبل ما يصل إلى 12000 حرف وثمانية ملفات محلية قابلة للقراءة. | `chat.draft` |
| `AntiGem.chat.ask(prompt)` | `Promise<string>` يحتوي على الإجابة التي تمت مراجعتها بعد قرارين منفصلين للمستخدم. يقبل ما يصل إلى 12000 حرفًا من النص. | `chat.ask` |

يتطلب كلاهما نقرة حديثة في الصفحة الأمامية المركزة. احتفظ بمكالمة واحدة معلقة في كل مرة. يمكن أن تستهلك الأسئلة الاعتمادات وتنتهي المهلة بعد دقيقتين. راجع [الوصول إلى الدردشة](./20-chat.md) للحصول على مثال عملي ومتطلبات الجلسة والحدود ومعالجة الإلغاء.
