---
title: "قراءة وكتابة واختيار الملفات المحلية"
sidebar: "الملفات والمجلدات"
description: "استخدم AntiGem.fs للعمل مع الملفات الخاصة والمجلدات المختارة وعناوين URL للملفات والمحتوى الذي تشاركه التطبيقات الأخرى."
updated: 3.0.0-beta.11
---

ابدأ بدليل `data/` الخاص. لملف واحد اختاره المستخدم، استخدم `AntiGem.fs.pick()`. اطلب مجلدًا فقط عندما يكون الوصول إلى النسخ الأصلية لاحقًا ضروريًا.

تتحقق طبقة الملف الأصلية من كل مسار بعد حل الروابط. استخدم `AntiGem.fs.url()` لعرض عنصر مسموح به في صورة أو عنصر فيديو أو طلب صورة مصغرة أو جلب ملف بدعم نطاق البايت.

## المسارات {#paths}

تأخذ كل طريقة `AntiGem.fs` أحد هذه الأشكال. أي شيء آخر (على سبيل المثال `notes.txt` العاري) يرفض معه
`TypeError`.

| النموذج | يعني | الوصول |
|---|---|---|
| `data` أو `data/…` | المجلد الخاص بالتطبيق (`~/.antigem/mini-apps/<app id>/files/`) | اقرأ واكتب دائمًا |
| `app:<id>/…` | مجلد `data/` لتطبيق آخر في نفس المجموعة `shared_id` | القراءة والكتابة، لا يوجد مطالبة. راجع [البيانات المشتركة](./05-shared-data.md) |
| `~` أو `~/…` | المجلد الرئيسي لـ AntiGem | فقط داخل المجلدات الممنوحة |
| `/…` | مسار مطلق، على سبيل المثال. `/sdcard/Download/x.pdf` | فقط داخل المجلدات الممنوحة |

يتم إنشاء المسارات بشكل أساسي قبل الفحص: `..` ويتم حل كل رابط رمزي إلى الموقع الحقيقي. `/sdcard/…` هو
تم الإبلاغ عنه باعتباره المسار الحقيقي، `/storage/emulated/0/…`.

تعمل نفس النماذج (`app:<id>/…`) مع عناصر `AntiGem.ui.viewMedia` ولصور الإشعارات (`icon` ،
`smallIcon` ، `image`) ، مع نفس الشيكات.

يطبق AntiGem قيودًا إضافية على هذه المواقع.

- المجلد الخاص بـ AntiGem `~/.antigem/` (الإعدادات، ملف تعريف المتصفح، التحميلات، بيانات التطبيقات الأخرى؛ فقط `data/`
يمكن الوصول إلى مجلدات المجموعة المشتركة للتطبيق) ورمز كل تطبيق (`~/mini-apps/`) ،
- المجلدات المخفية مباشرة في الصفحة الرئيسية (`~/.ssh` ، `~/.codex` ،...) ، ما لم يعلن البيان عن هذا المجلد أو مجلد بداخله
ويمنح المستخدم التصريح الضيق. "جميع الملفات" والمجلدات المختارة
لا تفتحها أبدًا. تحتاج التطبيقات غير الموقعة باستخدام مفتاح تطبيقات AntiGem mini الرسمي إلى التأكيد المكتوب لها،
- أي شيء خارج منزل AntiGem ومساحة التخزين المشتركة للهاتف (`/storage/emulated/0`) ، مثل مجلدات النظام أو
بطاقة SD قابلة للإزالة.

## المجلدات الممنوحة {#granted-folders}

تأتي المجلدات من `permissions.storage` الخاص بالبيان (راجع [الأذونات](./04-permissions.md) و
[بيان](./03-manifest.md)):

```json
"permissions": {
  "storage": {
    "folders": [
      { "path": "/sdcard/DCIM", "access": "read" },
      { "path": "/sdcard/Pictures", "access": "readwrite" }
    ],
    "pick": "read"
  }
}
```

كل مجلد له إذنه الخاص (`storage:/sdcard/DCIM`) ، الذي يمنحه المستخدم أو يرفضه. الوصول إليها يأتي من
يظهر:

| الوصول | يسمح |
|---|---|
| `read` | `read`, `readJSON`, `list`, `stat`, `exists`, `url` |
| `write` | `write`, `writeJSON`, `mkdir`, `delete`, `move`, `stat`, `exists` (no reading) |
| `readwrite` | كل شيء |

يغطي المجلد الممنوح أيضًا كل شيء أسفله. يسأل `AntiGem.permissions.request('storage')` عن كل إعلان
المجلد الذي لم يتم منحه بعد؛ `AntiGem.permissions.query('storage:/sdcard/DCIM')` يتحقق من واحد. `query('storage')` هو
`granted` فقط عندما يتم منح كل مجلد معلن، `prompt` عندما لا يتم تحديد أي مجلد، و `denied` بخلاف ذلك.

## القراءة والكتابة {#reading-and-writing}

| الطريقة | عوائد | ملاحظات |
|---|---|---|
| `read(path, {encoding?})` | `Promise<string>` | `encoding: 'utf8'` (افتراضي) أو `'base64'` للملفات الثنائية. يتم رفض الملفات التي يزيد حجمها عن 64 ميجابايت باستخدام `QuotaExceededError` |
| `readJSON(path)` | `Promise<any>` | `read` + `JSON.parse` (رميات JSON غير صالحة `SyntaxError`) |
| `write(path, data, {append?})` | `Promise<void>` | `data`: سلسلة (تم حفظها بتنسيق UTF-8) ، أو `Blob` ، أو `ArrayBuffer` ، أو المصفوفة المكتوبة أو `DataView` ؛ يتم تحويل أي شيء آخر باستخدام `String()`. يقوم بإنشاء المجلدات الأصلية المفقودة. بدون `append` ، يتم استبدال الملف ذريًا (كتابته في ملف مؤقت، ثم إعادة تسميته) |
| `writeJSON(path, value)` | `Promise<void>` | `JSON.stringify(value, null, 2)` |

```js
await AntiGem.fs.write('data/notes.txt', 'Hello');
await AntiGem.fs.write('data/log.txt', `${new Date().toISOString()} started\n`, { append: true });
const text = await AntiGem.fs.read('data/notes.txt');

await AntiGem.fs.writeJSON('data/state.json', { count: 3 });
const state = await AntiGem.fs.readJSON('data/state.json').catch(() => ({ count: 0 }));

// binary
const blob = await (await fetch('https://example.com/a.png')).blob();
await AntiGem.fs.write('data/images/a.png', blob);
const b64 = await AntiGem.fs.read('data/images/a.png', { encoding: 'base64' });
```

يقرأ الملف بأكمله ويكتب السفر عبر الجسر كنص أو Base64. للملفات الكبيرة (مقاطع الفيديو والصور الكبيرة) استخدمها
`AntiGem.fs.url()` لدفقها بدلاً من قراءتها في JavaScript.

## المجلدات ومعلومات الملف {#folders-and-file-info}

| الطريقة | عوائد | ملاحظات |
|---|---|---|
| `list(path)` | `Promise<entry[]>` | المجلدات أولاً، ثم الملفات، بالاسم (غير حساس لحالة الأحرف). `NotFoundError` إذا لم يكن `path` مجلدًا |
| `stat(path)` | `Promise<entry \| null>` | `null` عندما لا يكون هناك شيء |
| `exists(path)` | `Promise<boolean>` | |
| `mkdir(path)` | `Promise<void>` | يخلق الآباء المفقودين. لا يوجد خطأ إذا كان موجودا |
| `delete(path, {recursive?})` | `Promise<void>` | يحتاج المجلد غير الفارغ إلى `recursive: true` (وإلا `InvalidStateError`) |
| `move(from, to)` | `Promise<void>` | إعادة تسمية أو التحركات؛ يقوم بإنشاء المجلدات الأصلية لـ `to`. بين مخازن مختلفة فإنه ينسخ، ثم يحذف |

الإدخال هو `{name, path, type: 'file' | 'dir', size, mtime}`. `size` هو `0` للمجلدات؛ `mtime` هو عصر مللي ثانية. ال
تم إنشاء `path` للإدخال المدرج من المسار الذي قمت بتمريره (`list('data/')` يعطي `data/notes.txt`) ، لذلك يمكن أن يكون
مرت مباشرة إلى أساليب أخرى.

يعمل `stat` و `exists` مع أي وصول (`read` أو `write`) إلى المجلد. يتم رفض المسار الموجود خارج كل مجلد مسموح به
مع `NotAllowedError` بدلاً من إرجاع `false`.

```js
const entries = await AntiGem.fs.list('/sdcard/Download');
for (const e of entries) console.log(e.type, e.name, e.size);
await AntiGem.fs.mkdir('data/exports');
await AntiGem.fs.move('data/draft.txt', 'data/exports/final.txt');
await AntiGem.fs.delete('data/cache', { recursive: true });
```

لا يمكن حذف المجلدات الجذرية أو نقلها بالكامل: مجلد `data` الخاص بالتطبيق، ومجلد `data` الخاص بتطبيق المجموعة المشتركة،
منح المجلد نفسه، المنزل و `/sdcard` (`NotAllowedError`).

### الروابط الرمزية {#symlinks}

- يتم اتباع الارتباط الرمزي إلى هدفه الحقيقي قبل أي فحص. الرابط الموجود داخل المجلد المسموح به والذي يشير إلى خارجه هو
رفض مثل أي طريق خارجي آخر.
- في `list()` ، يظهر الرابط الذي قد يستخدمه التطبيق هدفه كهدف (`type` ، `size` ، `mtime` للهدف)
مع `link: true`. يظهر الرابط الذي لا يُسمح باستهدافه كـ
`{name, path, type: 'link', size: 0, mtime: 0, blocked: true}`; لم يتم الكشف عن أي شيء عن هدفه.
- يقوم `delete(path, {recursive: true})` بإزالة الروابط الموجودة داخل المجلد، وليس ما تشير إليه أبدًا.
- يتخطى `move` عبر المخازن الارتباطات الرمزية عند نسخها.

## عرض الملفات باستخدام AntiGem.fs.url() {#display-files-with-antigemfsurl}

تقوم `AntiGem.fs.url(path, {thumb?})` بإرجاع عنوان URL من نفس المصدر (بشكل متزامن) والذي يقوم بدفق الملف محليًا. استخدمه في
`<img>` أو `<video>` أو `<audio>` أو CSS أو `fetch()`.

```js
img.src = AntiGem.fs.url('data/photo.jpg');
video.src = AntiGem.fs.url('/sdcard/DCIM/Camera/clip.mp4');   // seeking works (Range requests)
grid.append(...photos.map((p) => Object.assign(new Image(), { src: AntiGem.fs.url(p.path, { thumb: 320 }), loading: 'lazy' })));

const blob = await (await fetch(AntiGem.fs.url('data/report.pdf'))).blob();
```

| الخيار | اكتب | الافتراضي | معنى |
|---|---|---|---|
| `thumb` | رقم (بكسل) | لا شيء | صورة مصغرة بتنسيق JPEG تحتوي على عدد كبير من وحدات البكسل على جانبها الطويل على الأكثر، وقد تم إنشاؤها أصلاً للصور وإطارات الفيديو. فرضت على 32-1600. تم تجاهله بالنسبة لأنواع الملفات الأخرى |

- يتم التحقق من الإذن عند تحميل عنوان URL. يجيب المسار المرفوض على `403` ، والملف المفقود `404` ، وa
الصورة المصغرة أو ملف HEIC الذي لا يمكن فك تشفيره `415`.
- يتم الرد على طلبات `Range` باستخدام `206 Partial Content` ، لذلك تسعى مقاطع الفيديو وتقشير الصوت.
- يأتي `Content-Type` من امتداد الملف.
- يتم دائمًا تقديم صور HEIC/HEIF بتنسيق JPEG (لا يمكن أن يعرض WebView HEIC) ، بحد أقصى 4096 بكسل.
- يتم تخزين الصور المصغرة مؤقتًا في مجلد بيانات التطبيق (`thumbs/`) ، مع تحديدها حسب الملف والحجم ووقت التعديل والصورة المصغرة.
مقاس. فهي رخيصة عند الطلب مرة أخرى.
- العمال لديهم `url(path, {thumb?})` أيضًا.

بالنسبة لملف PDF أو ملف صوتي، استخدم [`AntiGem.ui.viewFile`](./14-ui.md#preview-a-pdf-or-play-audio) مع المسار المحلي مباشرة من الصنبور. للحصول على مرفق محادثة تمت مراجعته، استخدم [`AntiGem.chat.draft`](./20-chat.md). لا يمكن لعنوان URL للملف أن يحل محل المسار في أي من الاستدعاءين.

## اختيار الملفات {#picking-files}

### AntiGem.fs.pick() {#antigemfspick}

يفتح منتقي ملفات Android. يتم نسخ الملفات المختارة إلى `data/imports/` (لا يحصل التطبيق على النسخة الأصلية أبدًا) ؛
الاسم الموجود بالفعل يحصل على ` (1)` ، ` (2)`... تمت إضافته.

```js
const files = await AntiGem.fs.pick({ accept: 'image/*', multiple: true });
// [{name: 'IMG_1.jpg', path: 'data/imports/IMG_1.jpg', size: 204800, type: 'image/jpeg'}]
for (const f of files) addPhoto(AntiGem.fs.url(f.path));
```

| الخيار | اكتب | الافتراضي | معنى |
|---|---|---|---|
| `accept` | سلسلة | `'*/*'` | نمط نوع MIME واحد للمنتقي، على سبيل المثال. `'image/*'` ، `'application/pdf'` |
| `multiple` | منطقية | `false` | السماح بعدة ملفات |

يتم حل الإلغاء باستخدام `[]`. يتم استبعاد الملف الذي لا يمكن قراءته. ليس هناك حاجة إلى إذن.

### `<input type="file">` {#}

يفتح إدخال الملف نفس المنتقي الأصلي. يتم استخدام النوع الأول في `accept` (يتم تشغيل امتدادات نمط `.pdf`
إلى أنواع MIME) ويعمل `multiple`. تحصل الصفحة على كائنات `File` عادية؛ لا يتم نسخ أي شيء إلى `data/`.

باستخدام السمة `capture` و `accept="image/*"` (أو `video/*`) ، يفتح الإدخال تطبيق الكاميرا بدلاً من ذلك، عندما
يعلن التطبيق عن إذن `camera` ويسمح به المستخدم (يلزم أيضًا الحصول على إذن كاميرا Android لـ AntiGem).
تعود الصورة أو الفيديو كملف في الإدخال. بدون إذن، يتم فتح منتقي الملفات العادي ويتم حفظ ملف
تسجل وحدة التحكم تحذيرًا.

```html
<input type="file" accept="image/*" capture>
```

### AntiGem.fs.pickFolder() {#antigemfspickfolder}

يختار المستخدم أي مجلد في مستكشف الملفات الخاص بـ AntiGem (مساحة تخزين الهاتف أو منزل AntiGem) ، ويحصل التطبيق على
يتم الاحتفاظ بإمكانية وصول `pick` للبيان إلى أن يعيده التطبيق. يجب أن يسمح البيان بذلك
`"storage": {"pick": "read" | "write" | "readwrite"}` (`true` تعني `read`).

```js
const picked = await AntiGem.fs.pickFolder();   // {path: '/storage/emulated/0/Music', access: 'read'} or null
if (picked) render(await AntiGem.fs.list(picked.path));
```

- حل مشكلة `null` عندما يقوم المستخدم بالإلغاء.
- اختيار الصفحة الرئيسية أو جذر التخزين المشترك أو المجلد الموجود فوقها يطلب من المستخدم كتابة عبارة تأكيد ضمن ملف
تحذير أولا.
- يتم الرفض باستخدام `NotAllowedError` عندما لا يحتوي البيان على `pick` ، أو عندما يكون المجلد محميًا، أو عندما يختار المستخدم ملفًا
المجلد الموجود على جانب الكمبيوتر/الخادم من المستكشف.
- يحتفظ المجلد المختار بحق الوصول الذي تم اختياره به، ولكن ليس أكثر مما يسمح به `pick` الحالي للبيان:
التحديث الذي يغير `pick` من `read` إلى `write` لا يجعل المجلدات المختارة للقراءة قابلة للكتابة. عندما الاثنان
ليس لديهم أي شيء مشترك (`read` و `write`) ، ولم يعد المجلد مهمًا. تم تعطيل إزالة `pick` من البيان
كافة المجلدات المختارة.

### AntiGem.fs.folders () وgetFolder () {#antigemfsfolders-and-forgetfolder}

يسرد `folders()` كل المجلدات التي قد يستخدمها التطبيق الآن:

| المجال | معنى |
|---|---|
| `path` | `'data'` أو `'app:<id>'` أو المسار المطلق الحقيقي |
| `access` | `'read'` أو `'write'` أو `'readwrite'` |
| `source` | `'own'` (`data/`) ، `'shared'` (`data/` لتطبيق مجموعة مشتركة) ، `'manifest'` (مجلد البيان الممنوح) أو `'picked'` (`pickFolder`) |
| `app` | بالنسبة إلى `'shared'` فقط: `{id, name}` للتطبيق الآخر |

تظهر مجلدات البيان فقط عند منحها مسارها الحقيقي (`/storage/emulated/0/DCIM` ، وليس `/sdcard/DCIM`).
يظهر `"storage": true` (جميع الملفات) كمدخلين: home و `/storage/emulated/0`.

يقوم `forgetFolder(path?)` بإرجاع مجلد واحد منتقى (تمرير `path` الذي أعاده `pickFolder()` أو `folders()`) ، أو
جميع المجلدات المختارة عند استدعائها بدون مسار. يمكن للمستخدم أيضًا إزالتها في معلومات التطبيق.

```js
for (const f of await AntiGem.fs.folders()) {
  if (f.source === 'picked') await AntiGem.fs.forgetFolder(f.path);
}
```

## الملفات المرسلة بواسطة تطبيقات أخرى {#files-sent-by-other-apps}

عندما يرسل تطبيق صغير آخر ملفًا باستخدام `AntiGem.intent.send({path})` ، يحصل التطبيق المتلقي على ** منحة قراءة لمدة يوم واحد
بالنسبة لهذا الملف الواحد **: تعمل `read` و `stat` و `exists` و `url` على `path` بالضبط من حدث `intent` ، ولا شيء آخر
في مجلده، وليس يكتب. انسخه إلى `data/` إذا كنت تريد الاحتفاظ به:

```js
AntiGem.on('intent', async (it) => {
  if (!it.path) return;
  const blob = await (await fetch(AntiGem.fs.url(it.path))).blob();
  await AntiGem.fs.write(`data/inbox/${it.path.split('/').pop()}`, blob);
});
```

يتم نسخ الملفات التي تمت مشاركتها من ورقة مشاركة Android إلى `data/inbox/` قبل أن يراها التطبيق، لذا فهي خاصة به.
انظر [المقاصد](./17-intents.md).

## الحدود والأخطاء {#limits-and-errors}

| خطأ | متى |
|---|---|
| `TypeError` | لا يبدأ المسار بـ `data` أو `app:<id>` أو `~` أو `/` ؛ معرف `app:` ليس معرف تطبيق صالح |
| `NotAllowedError` | المسار محمي، خارج كل مجلد مسموح به، أو أن الوصول إلى المجلد لا يسمح بالعملية ("قد يقرأ التطبيق هناك فقط") ؛ حذف أو نقل المجلد الجذر؛ `pickFolder` غير مسموح به بواسطة البيان |
| `NotFoundError` | `read` لشيء ليس ملفًا؛ `list` لشيء ليس مجلدًا؛ `delete`/`move` لشيء مفقود |
| `InvalidStateError` | `write` إلى مسار المجلد؛ `delete` لمجلد غير فارغ بدون `recursive` ؛ حذف رفض النظام |
| `QuotaExceededError` | `read` لملف يزيد حجمه عن 64 ميجابايت |
| `NotSupportedError` | `pick` أو `pickFolder` في صفحة الخلفية |

- لا تتوفر `pick` و `pickFolder` و `forgetFolder` في العمال.
- الوصول للكتابة إلى مجلد لا يعني مطلقًا الوصول للقراءة: يمكن للتطبيق الذي يحتوي على `write` إنشاء الملفات واستبدالها هناك ولكن
لا أستطيع قراءتها أو إدراجها.
- لا توجد حصة على `data/` ؛ فهو محدود بالمساحة الحرة للهاتف. "مسح البيانات" وإلغاء التثبيت وحذفها.
