---
title: "تخزين بيانات التطبيق المصغر"
sidebar: "التخزين وقاعدة البيانات المفهرسة"
description: "اختر بين تخزين القيمة الرئيسية وقاعدة البيانات المفهرسة والملفات وملفات تعريف الارتباط. افهم الثبات وأحداث التخزين والحصص والتنظيف."
updated: 3.0.0-beta.11
---

استخدم `AntiGem.storage` لتفضيلات JSON الصغيرة. بالنسبة للمجموعات المنظمة الأكبر، استخدم IndexedDB. استخدم [الملفات](./12-files.md) للصور والمستندات والبيانات الثنائية الأخرى.

توجد بيانات القيمة الأساسية وIndexedDB والملفات المحلية وملفات تعريف الارتباط خارج دليل مصدر التطوير. تحديث المصدر يترك البيانات المستمرة في مكانها. ينتهي `sessionStorage` الخاص بالصفحة عند إغلاق تلك الصفحة. تخضع ملفات تعريف الارتباط لخدمات الشبكة لوصول المضيف. **مسح البيانات** أو إلغاء تثبيت التطبيق المصغر قد يؤدي إلى مسح معلوماته المحفوظة.

## حيث تعيش البيانات {#where-data-lives}

جميع بيانات التطبيق موجودة في `~/.antigem/mini-apps/<app id>/` ، وليس في مجلد التطبيق نفسه أبدًا:

| ملف / مجلد | يحمل |
|---|---|
| `kv.db` | `localStorage` و `AntiGem.storage` (SQLite) |
| `idb.db` | كل قاعدة بيانات IndexedDB للتطبيق (SQLite) |
| `cookies.db` | جرة البسكويت |
| `files/` | مجلد `data/` الخاص بالتطبيق |
| `net-cache/` | ذاكرة التخزين المؤقت HTTP لطبقة الشبكة الأصلية (حتى 50 ميجابايت) |
| `thumbs/` | الصور المصغرة المخزنة مؤقتًا من `AntiGem.fs.url(path, {thumb})` |
| `console.log` | إخراج وحدة التحكم (راجع [استكشاف الأخطاء وإصلاحها](./08-troubleshooting.md)) |

يتم الاحتفاظ بالتذكيرات ومهام الخلفية بواسطة AntiGem نفسه، وليس في هذا المجلد.

## التخزين المحلي وتخزين الجلسة {#localstorage-and-sessionstorage}

كلاهما واجهة برمجة التطبيقات القياسية (`getItem` ، `setItem` ، `removeItem` ، `clear` ، `key` ، `length` ، والوصول إلى الممتلكات مثل
`localStorage.theme = 'dark'`) ، مدعومًا بالتخزين الأصلي.

-**القراءات متزامنة وفورية.** تتلقى كل صفحة نسخة من المتجر بأكمله عند تحميله.
-**تتم الكتابة خلفًا.** يقوم `setItem` بتحديث نسخة الصفحة مرة واحدة. يتم إرسال عمليات الكتابة لمهمة JavaScript واحدة
إلى الجانب الأصلي معًا، وتطبيقه على نسخة الذاكرة الخاصة به، وكتابته إلى SQLite على مؤشر ترابط الخلفية مباشرة بعد ذلك.
-**تتم مشاركة `localStorage` بواسطة كل صفحة من صفحات التطبيق** ، بما في ذلك الصفحات المدفوعة وصفحة الخلفية. عندما صفحة واحدة
بتغييره، تقوم الصفحات المفتوحة الأخرى بتحديث نسختها والحصول على حدث `storage` القياسي على `window`.
-**`sessionStorage` ينتمي إلى صفحة واحدة.** ويستمر في إعادة تحميل تلك الصفحة ويختفي عند إغلاق الصفحة. دفعت
صفحات لكل منها خاصة بها.
- غير متوفر في Web Workers (لا يوجد متصفح به).

```js
localStorage.setItem('counter', String(Number(localStorage.getItem('counter') ?? 0) + 1));

// another page of the app changed it
window.addEventListener('storage', (e) => {
  if (e.key === 'counter') render(e.newValue);
});
```

## AntiGem.storage {#antigemstorage}

واجهة برمجة تطبيقات صغيرة ذات قيمة رئيسية في نفس المتجر الأصلي، في مساحة الاسم الخاصة بها (مفاتيحها لا تتعارض أبدًا مع `localStorage`).
يتم حفظ القيم بتنسيق JSON، لذا تعود الكائنات والمصفوفات ككائنات ومصفوفات.

| الطريقة | عوائد | معنى |
|---|---|---|
| `get(key, fallback?)` | القيمة | القيمة المحللة، أو `fallback` عندما يكون المفتاح مفقودًا. القيمة المخزنة غير الصالحة JSON تعود كسلسلة |
| `set(key, value)` | `undefined` | يحفظ `JSON.stringify(value)` ؛ يتم حفظ `undefined` كـ `null` |
| `remove(key)` | `undefined` | يحذف المفتاح |
| `keys()` | `string[]` | مفاتيح `AntiGem.storage` فقط |
| `clear()` | `undefined` | يحذف كافة مفاتيح `AntiGem.storage` (وليس `localStorage`) |

```js
const settings = AntiGem.storage.get('settings', { units: 'metric', alerts: true });
settings.alerts = false;
AntiGem.storage.set('settings', settings);

// another page of the app changed AntiGem.storage
AntiGem.on('storage', ({ key }) => { if (key === 'settings' || key === null) reload(); });
```

تعمل تغييرات `AntiGem.storage` التي أجرتها الصفحات الأخرى على تنشيط `AntiGem.on('storage', …)` باستخدام `{key}` (`key` هو `null` بعد
`clear()`) ، وليس الحدث `window` `storage`. مثل `localStorage` ، فهو متزامن، وقابل للكتابة في الخلف، وغير متاح
في العمال.

## مفهرسةDB {#indexeddb}

يتم استبدال فئات `indexedDB` و `IDB*` بتطبيق مخزن في SQLite الأصلي. المكتبات المبنية على
تعمل واجهة برمجة التطبيقات القياسية (على سبيل المثال `idb`). توجد كل قاعدة بيانات للتطبيق في `idb.db`. الصفحات وصفحة الخلفية و
يرى العاملون في نفس التطبيق نفس قواعد البيانات.

```js
const db = await new Promise((resolve, reject) => {
  const req = indexedDB.open('todos', 1);
  req.onupgradeneeded = () => {
    const store = req.result.createObjectStore('todos', { keyPath: 'id', autoIncrement: true });
    store.createIndex('done', 'done'); // 0 or 1: booleans are not valid keys
  };
  req.onsuccess = () => resolve(req.result);
  req.onerror = () => reject(req.error);
});

const tx = db.transaction('todos', 'readwrite');
tx.objectStore('todos').add({ text: 'Buy milk', done: 0, created: Date.now() });
tx.oncomplete = () => console.log('saved');
```

### ما هو مدعوم {#what-is-supported}

- `indexedDB.open` ، `deleteDatabase` ، `databases()` ، `cmp()`.
- ترقيات الإصدار مع `upgradeneeded` (`oldVersion` ، `newVersion`) ، `createObjectStore` ، `deleteObjectStore` ،
`createIndex` ، `deleteIndex` ، إعادة تسمية المخازن والفهارس (إعداد `name` أثناء الترقية).
- مسارات المفاتيح (المنقطة والمصفوفات) ، ومولدات المفاتيح `autoIncrement` ، والمفاتيح خارج الخط، وفهارس `unique` و `multiEntry`.
يتم ملء فهرس جديد من السجلات المخزنة بالفعل؛ انتهاك فريد يجهض الترقية.
- `get` ، `getKey` ، `getAll(query, count)` ، `getAllKeys(query, count)` ، `count` ، `put` ، `add` ، `delete` ، `clear` على
المخازن والفهارس.
- المؤشرات: `openCursor` ، `openKeyCursor` ، الاتجاهات `next` ، `nextunique` ، `prev` ، `prevunique` ، `continue(key)` ،
`advance(n)` ، `continuePrimaryKey` ، `cursor.update` ، `cursor.delete`.
- `IDBKeyRange` (`only`, `lowerBound`, `upperBound`, `bound`, `includes`).
- المعاملات مع الأحداث `complete` و `error` و `abort` و `abort()` و `commit()` والالتزام التلقائي وأحداث الخطأ التي
طلب الفقاعة → المعاملة → قاعدة البيانات (`preventDefault()` يحافظ على استمرار المعاملة).
- الكود الذي ينتظر نتيجة الطلب ثم يقدم الطلب التالي في نفس المعاملة (كما هو الحال مع `idb`
مكتبة). كما هو الحال في المتصفحات، فإن انتظار أي شيء آخر (مؤقت `fetch`) يسمح بتنفيذ المعاملة.

### المفاتيح والقيم {#keys-and-values}

-**المفاتيح:** الأرقام والسلاسل والمصفوفات `Date` و `ArrayBuffer` / المصفوفات المكتوبة والمصفوفات من هذه المصفوفات. القيم المنطقية و `null` والكائنات
ليست مفاتيح (A `DataError` ، كما هو الحال في المتصفحات). قم بتخزين الأعلام كـ `0` / `1` إذا كنت تريد فهرستها.
-**القيم:** `undefined` ، `null` ، القيم المنطقية، الأرقام (بما في ذلك `NaN` ، `Infinity` ، `-0`) ، السلاسل، `BigInt` ، المصفوفات،
الكائنات العادية، `Date` ، `RegExp` ، `ArrayBuffer` ، `DataView` ، المصفوفات المكتوبة، `Blob` ، `File` ، `Map` ، `Set` ، `Error` ، و
البدائيات محاصر.
- وظائف ورموز رمي `DataCloneError`. كذلك تفعل القيم مع **الدورات** (كائن يحتوي على نفسه) ، والذي
تسمح المتصفحات.
- يتم تخزين مثيلات الفئة ككائنات عادية (خصائصها القابلة للإحصاء). مرجعين لنفس الكائن
يتم تخزينها كنسختين.
- يتم تخزين محتويات `Blob` و `File` داخل صف قاعدة البيانات. احتفظ بالوسائط الكبيرة في الملفات (`AntiGem.fs`) وقم بتخزينها
المسار بدلا من ذلك.

### الحدود المعروفة {#known-limits}

| الحد | ماذا يحدث |
|---|---|
| معاملة واحدة في كل مرة لكل تطبيق | يتم تشغيل المعاملات الخاصة بجميع صفحات التطبيق واحدة تلو الأخرى (أيضًا تلك التي تحمل عنوان `readonly`). صفقة طويلة تجعل الآخرين ينتظرون |
| المعاملات الخاملة | يتم التراجع عن المعاملة التي لا ترسل أي شيء لمدة 30 ثانية؛ فشل طلبه التالي مع `TimeoutError` |
| إغلاق صفحة | تم التراجع عن معاملتها المفتوحة |
| `versionchange` و `blocked` | لم تطلق النار قط. صفحة أخرى مع قاعدة بيانات مفتوحة لا تمنع الترقية، ولا يتم إخبارها عنها |
| حدث `close` على قاعدة البيانات | لم تطلق النار قط. `db.close()` يوقف المعاملات الجديدة فقط على هذا الاتصال |
| `durability` | دائما `'default'` |
| مولد المفتاح | ما يصل إلى 2 ^ 53؛ بعد ذلك، `ConstraintError` |
| فهرس تم إنشاؤه في نفس ترقية السجلات ذات المفاتيح المضمنة التي تم إنشاؤها | لا يمكن رؤية هذه المفاتيح التي تم إنشاؤها بواسطة الفهرس الجديد |

تستخدم الأخطاء الأسماء القياسية: `ConstraintError` ، `DataError` ، `DataCloneError` ، `InvalidStateError` ،
`NotFoundError`, `ReadOnlyError`, `TransactionInactiveError`, `VersionError`, `AbortError`, `TimeoutError`,
`UnknownError`.

## ملفات تعريف الارتباط {#cookies}

يحتوي كل تطبيق على جرة ملفات تعريف الارتباط الدائمة الخاصة به، مثل ملف تعريف المتصفح. ترسل طبقة الشبكة الأصلية ملفات تعريف الارتباط الخاصة بها على كل طبقة
طلب HTTP (`fetch` ، و `XMLHttpRequest` ، و `EventSource` ، و `sendBeacon` ، ومصافحات WebSocket، وصور الإشعارات، و
`https` (صور وأنماط وخطوط ونصوص `https`) ويخزن كل `Set-Cookie` الذي يتلقاه، بما في ذلك عمليات إعادة التوجيه. وبالتالي فإن ملف تعريف ارتباط تسجيل الدخول يستمر في العمل بعد ذلك
تتم إعادة تشغيل AntiGem. راجع [network](./13-network.md#cookies-and-credentials) لمعرفة كيفية استخدام الطلبات لها.

يقوم `AntiGem.cookies` بقراءة الجرة وتغييرها. يجب أن يكون كل `url` مضيفًا قد يصل إليه التطبيق (مضيفو `network` ، أو
`localhost` بهذا الإذن) ؛ يرفض الآخرون مع `NotAllowedError`.

| الطريقة | عوائد | معنى |
|---|---|---|
| `list(url?)` | `Promise<cookie[]>` | ملفات تعريف الارتباط التي سيتم إرسالها إلى `url` (تطابق المجال والمسار و `secure`) ؛ بدون `url` ، كل ملف تعريف الارتباط في الجرة |
| `get(url, name)` | `Promise<cookie \| null>` | ملف تعريف الارتباط الأول المسمى `name` لـ `url` |
| `set(options)` | `Promise<cookie>` | يحفظ ملف تعريف ارتباط واحد (الخيارات أدناه) |
| `import(url, header, {days?})` | `Promise<number>` | يحفظ رأس `Cookie:` المنسوخ من المتصفح (`"a=1; b=2"` ، تتم إزالة بادئة `Cookie:` الاختيارية) كملفات تعريف ارتباط للمضيف فقط لمضيف `url` بالمسار `/`. إنها آخر أيام `days` (الافتراضي 400) |
| `delete({url?, name?, path?})` | `Promise<number>` | يزيل ملفات تعريف الارتباط المطابقة. يقتصر `url` على ملفات تعريف الارتباط التي يكون مجالها هو ذلك المضيف أو المجال الأصلي لها |
| `clear(url?)` | `Promise<number>` | يزيل كل ملف تعريف الارتباط الذي قد يطابقه `delete({url})` ، أو الجرة بأكملها |

كائن ملف تعريف الارتباط هو `{name, value, domain, path, expires, session, secure, httpOnly, hostOnly}`. `expires` هو عصر
مللي ثانية، أو `null` لملف تعريف ارتباط الجلسة.

خيارات `set`:

| الخيار | اكتب | الافتراضي | معنى |
|---|---|---|---|
| `url` | سلسلة | مطلوب | يقرر المضيف (`TypeError` بدونه) |
| `name` | سلسلة | مطلوب | |
| `value` | سلسلة | `''` | |
| `path` | سلسلة | `'/'` | |
| `domain` | سلسلة | لا شيء (المضيف فقط) | يجب أن يكون هو مضيف عنوان URL أو أصله، وإلا `NotAllowedError`. قم بتعيينه لمشاركة ملف تعريف الارتباط مع النطاقات الفرعية |
| `expires` | `Date` ، أو Epoch ms، أو سلسلة تاريخ ISO أو HTTP | | وقت انتهاء الصلاحية. يتم رفض القيمة التي لا يمكن قراءتها باستخدام `TypeError` |
| `maxAge` | ثواني | | يفوز على `expires`. `0` أو أقل يحذف ملف تعريف الارتباط |
| `secure` | منطقية | `false` | يتم إرسالها فقط عبر `https` |
| `httpOnly` | منطقية | `false` | مخزنة كعلم فقط |

بدون `expires` أو `maxAge` ، يستمر ملف تعريف الارتباط الذي يحدده التطبيق لمدة 400 يوم.

```js
// a token the user pasted from a browser session
const n = await AntiGem.cookies.import('https://api.example.com/', userPastedHeader);

await AntiGem.cookies.set({ url: 'https://api.example.com/', name: 'lang', value: 'en', maxAge: 30 * 86400 });
const all = await AntiGem.cookies.list('https://api.example.com/');
await AntiGem.cookies.clear('https://api.example.com/');
```

قواعد الجرة:

- يتم الاحتفاظ بملفات تعريف الارتباط الخاصة بالجلسة من الخوادم (بدون انتهاء الصلاحية) في الذاكرة حتى تنتهي عملية AntiGem.
- يتم إسقاط ملف تعريف الارتباط الذي يزيد طول اسمه وقيمته عن 4096 حرفًا. بحد أقصى 180 ملف تعريف ارتباط لكل مجال و3000 لكل نطاق
برنامج؛ الأقدم يذهب أولا.
- يقوم ملف تعريف الارتباط الخاص بالخادم بتاريخ سابق بحذف ملف تعريف الارتباط، كما هو الحال في المتصفحات.
- لا تتم مشاركة الجرار مطلقًا بين التطبيقات، ولا حتى داخل مجموعة [بيانات مشتركة](./05-shared-data.md).

## الحصص {#quotas}

لا توجد حصة ثابتة على `localStorage` أو `AntiGem.storage` أو IndexedDB أو الملفات. الحدود العملية هي حدود الهاتف
المساحة الحرة وهذه:

| ماذا | الحد |
|---|---|
| `localStorage` + `AntiGem.storage` | لا توجد حصة، ولكن يتم نسخ المتجر بأكمله في كل صفحة عند تحميله: احتفظ به صغيرًا (الإعدادات، الحالة الصغيرة) ثم ضع البيانات المجمعة في IndexedDB أو الملفات |
| `AntiGem.fs.read` | 64 ميجابايت لكل مكالمة (`QuotaExceededError`) ؛ قم ببث الملفات الأكبر حجمًا باستخدام `AntiGem.fs.url()` |
| ذاكرة التخزين المؤقت HTTP | 50 ميجابايت لكل تطبيق |
| ملفات تعريف الارتباط | 4096 حرفًا لكل ملف تعريف ارتباط، 180 لكل نطاق، 3000 لكل تطبيق |

## مسح البيانات {#clearing-data}

-**مسح البيانات** (معلومات التطبيق → مسح البيانات) يحذف مجلد بيانات التطبيق بالكامل: التخزين، وIndexedDB، وملفات تعريف الارتباط، والملفات،
مخابئ وسجلات. كما أنه يلغي التذكيرات والمهام الخلفية والإشعارات. التطبيق نفسه يبقى.
يتم الاحتفاظ بالأذونات ("إعادة تعيين الأذونات" هو زر منفصل). عندما تقوم بمسح البيانات من معلومات التطبيق الخاصة بالتطبيق
(قائمة المطور) ، يتم إعادة تحميل تلك الصفحة؛ الصفحات الأخرى التي لا تزال مفتوحة تحتفظ بنسختها الموجودة في الذاكرة من `localStorage`
حتى يتم إعادة التحميل.
-**إلغاء تثبيت** التطبيق المثبت يؤدي إلى إزالة التطبيق وكل ما سبق. يرى
[التوقيع والتوزيع](./06-signing-and-distribution.md).
- من الكود امسح ما تملكه: `localStorage.clear()`, `AntiGem.storage.clear()`, `indexedDB.deleteDatabase(name)`,
`AntiGem.cookies.clear()` ، `AntiGem.fs.delete('data/x', {recursive: true})`.

## الحدود والأخطاء {#limits-and-errors}

- تكون عمليات الكتابة إلى `localStorage` و `AntiGem.storage` غير متزامنة على القرص. فهي آمنة عبر عمليات إعادة تحميل الصفحة و
يتم إغلاق التطبيق العادي، ولكن قد يتم فقدان الكتابة في اللحظة الأخيرة قبل إنهاء العملية. احتفظ بالبيانات المهمة بداخلك
IndexedDB (تلتزم معاملاتها بـ SQLite قبل تشغيل `complete`) أو في الملفات.
- لا تتوفر `localStorage` و `sessionStorage` و `AntiGem.storage` في العمال. IndexedDB والملفات وملفات تعريف الارتباط
نكون.
- يرفض `AntiGem.cookies` باستخدام `NotAllowedError` للمضيفين الذين قد لا يصل إليهم التطبيق ومع `TypeError` لخطأ غير صالح
أو مفقود `url` أو `expires` لا يمكنه قراءته.
