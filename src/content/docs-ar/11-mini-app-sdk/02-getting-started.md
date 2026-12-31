---
title: بناء عداد رصيده من أربعة ملفات
sidebar: البدء
description: أنشئ تطبيقًا صغيرًا صغيرًا غير متصل بالإنترنت في AntiGem، واحفظ عدده بين عمليات التشغيل وأضف مربع حوار تأكيد أصلي.
updated: 3.0.0-beta.11
aliases: ["tally", "mini app tutorial", "mini app example"]
---

ستقوم بإنشاء عداد باستخدام زري **إضافة واحد** و **إعادة الضبط**. يستخدم سمة AntiGem وتخزينها ومربعات الحوار الأصلية. لا يحتاج الإصدار الأول إلى حساب أو موقع ويب خارجي أو تثبيت حزمة أو إذن.

[قم بتنزيل ملفات مصدر Tally الأربعة](/examples/tally.zip) إذا كنت تريد تجربة المثال أولاً. قم باستخراج الملف المضغوط إلى مجلد باسم `tally` داخل `~/mini-apps`. تأكد من أن البيان موجود مباشرة داخل `tally` ، ثم انتقل إلى [فتحه](#7-open-it). هذا هو مشروع التنمية. لتثبيت حزمة موقعة بدلاً من ذلك، راجع [تثبيت تطبيق صغير](../05-power-features/09-mini-apps.md).

## ما تحتاجه {#what-you-need}

1. افتح الشريط الجانبي للدردشة، ثم اضغط على **Mini Apps → `</>`**. قم بتشغيل **وضع المطور** و **قائمة المطورين العائمة**.
2. اختر طريقة لتحرير الملفات على هذا الهاتف. يمكنك استخدام الملفات ومحرر التعليمات البرمجية، أو المحطة المحلية أو [Mini App Developer MCP](./09-developer-mcp.md).
3. استخدم المجلد الرئيسي المحلي الخاص بـ AntiGem. في هذه الأمثلة، يعني `~` ذلك المجلد. إذا كان وكيلك يعمل في مكان آخر، فاطلب منه استخدام أدوات Mini App Developer بالهاتف.

## 1. قم بإنشاء المجلد {#1-create-the-folder}

في **الملفات** ، افتح الصفحة الرئيسية لـ AntiGem، ثم **التطبيقات المصغرة**. قم بإنشاء مجلد يسمى **tally** بداخله. في حالة وجود مجلد بهذا الاسم، استخدم اسمًا مختلفًا ومعرف بيان فريدًا. التصميم النهائي سيكون:

```text
~/mini-apps/tally/
  manifest.json
  index.html
  style.css
  app.js
```

يحتاج كل تطبيق إلى `manifest.json` قابل للقراءة مباشرة داخل المجلد الخاص به. يتم تجاهل المجلدات التي تبدأ بنقطة. يمكنك إبقاء المثال مفتوحًا في المحرر والعودة إلى الشبكة بعد حفظ كل ملف.

## 2.البيان.json {#2-manifestjson}

أنشئ **manifest.json** بالمحتويات التالية. حافظ على استقرار معرف التطبيق. بياناتها تنتمي إلى هذا المعرف.

```json
{
  "manifest_version": 1,
  "id": "com.example.tally",
  "name": "Tally",
  "version": "1.0.0",
  "description": "Count anything with one tap",
  "entry": "index.html",
  "theme_color": "#2E7D32"
}
```

يستخدم هذا البيان بشكل متعمد رمز الحرف الذي تم إنشاؤه ولا يعلن عن أي أذونات. راجع [مرجع البيان](./03-manifest.md) للحصول على الحقول الاختيارية.

## 3.index.html {#3-indexhtml}

قم بإنشاء **index.html**. يقوم AntiGem بإدخال SDK في الصفحة. تقوم ورقة الأنماط الأولى بتحميل مجموعة أدوات واجهة المستخدم المجمعة. تستخدم جميع ملفاتك الخاصة مسارات نسبية.

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Tally</title>
  <link rel="stylesheet" href="/_antigem/ui.css">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <div class="ag-page">
    <header class="ag-appbar">
      <h1 class="ag-appbar-title">Tally</h1>
    </header>
    <main class="ag-content">
      <section class="ag-card ag-card-filled tally">
        <p class="ag-caption">Total taps</p>
        <output id="count" class="ag-display" aria-live="polite">0</output>
      </section>
      <button type="button" class="ag-btn ag-btn-block" id="add">Add one</button>
      <button type="button" class="ag-btn ag-btn-tonal" id="reset">Reset</button>
    </main>
  </div>
  <script type="module" src="app.js"></script>
</body>
</html>
```

## 4.style.css {#4-stylecss}

قم بإنشاء **style.css**. وهذا يجعل من السهل الوصول إلى كلا الإجراءين ويجعل العدد مقروءًا حتى عندما يقوم المستخدم بتبديل السمات.

```css
.ag-content {
  width: min(100%, 32rem);
  margin-inline: auto;
  box-sizing: border-box;
}
.tally {
  margin-block: 1rem;
  padding: 2rem 1rem;
  text-align: center;
}
#count {
  display: block;
  color: var(--ag-primary);
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}
button.ag-btn { min-height: 48px; }
```

## 5.app.js {#5-appjs}

إنشاء **app.js**. يوفر اتصال `get` صفرًا عندما لا يتم حفظ أي شيء حتى الآن. يؤدي الضغط على **إضافة واحد** إلى كتابة العدد الجديد على الفور. تتطلب إعادة الضبط قرارًا منفصلاً.

```js
const AG = window.AntiGem
const display = document.querySelector('#count')
const add = document.querySelector('#add')
const reset = document.querySelector('#reset')
let count = AG.storage.get('count', 0)

function render() {
  display.textContent = String(count)
  reset.disabled = count === 0
}

function save(next) {
  AG.storage.set('count', next)
  count = next
  render()
}

add.addEventListener('click', () => {
  save(count + 1)
  AG.device.haptic('light')
})

reset.addEventListener('click', async () => {
  try {
    const confirmed = await AG.ui.confirm({
      title: 'Reset the tally?',
      message: 'The count goes back to zero.',
      ok: 'Reset',
      cancel: 'Cancel',
      destructive: true
    })
    if (confirmed) {
      save(0)
      AG.ui.toast('Tally reset')
    }
  } catch (error) {
    console.error(error)
    AG.ui.toast('Could not reset the tally')
  }
})

render()
```

## 6. قم بإضافة أيقونة اختيارية {#6-add-an-optional-icon}

يمكنك تخطي هذه الخطوة. للحصول على الأيقونة الخاصة بك، ضع مربع PNG باسم **icon.png** داخل **tally**. استخدم حجمًا لا يقل عن 192 × 192 بكسل. أدخل `"icon": "icon.png",` في سطر جديد قبل الحقل `theme_color`. إذا لم يتمكن Android من فك تشفير الصورة، فيمكن لـ AntiGem رسم مربع الحروف.

## 7. افتحه {#7-open-it}

1. احفظ جميع الملفات الأربعة. ارجع إلى **التطبيقات المصغرة** ثم اضغط على **تحديث**. ابحث عن **Tally** مع **DEV** والإصدار **1.0.0**. توضح رسالة حمراء بجانب المجلد وجود بيان سيئ أو معرف مكرر.
2. اضغط **تالي**. يجب أن تظهر الشاشة الأولى صفرًا وزر **إعادة الضبط** معطل.
3. اضغط على **إضافة واحدة** ثلاث مرات. توقع 3. اضغط على **إعادة تعيين → إلغاء**. توقع 3 مرة أخرى.
4. افتح الزر العائم **`</>`** واختر **Reload**. يجب أن يظل العدد المحفوظ 3. اضغط على **إعادة تعيين** ، وقم بالموافقة على التأكيد وتأكد من عودة العدد إلى الصفر.
5. العودة من خلال الأخيرة في Android. اضغط لفترة طويلة على Tally في شبكة Mini Apps لفحص **معلومات التطبيق** والأذونات والتخزين.

إذا أظهر المتصفح العادي خطأً بشأن `window.AntiGem` ، فأعد فتح التطبيق من شبكة التطبيقات المصغرة. يتم توفير SDK داخل وقت التشغيل الخاص بـ AntiGem.

:::gallery
![تحدد علامة DEV مجلد تطوير قابل للتحرير.](/screens/b11-mini-tally.webp "phone")

![بعد ثلاث نقرات، يصبح العداد 3 وتصبح إعادة الضبط متاحة.](/screens/b11-mini-three.webp "phone")

![إلغاء يحفظ العدد. تؤدي إعادة الضبط إلى مسحها.](/screens/b11-mini-reset.webp "phone")
:::

## 8. إعادة التحميل السريع {#8-hot-reload}

قم بتغيير نص الزر في **index.html** أو المساحة المتروكة في **style.css** ، ثم احفظ. يتم إعادة تحميل صفحات التطوير المفتوحة بعد كتابة الملف المجمع. يمكن لتغيير ورقة الأنماط فقط تبديل أوراق الأنماط دون إعادة بناء الصفحة الحالية. البيانات المحفوظة تبقى على قيد الحياة عند إعادة التحميل.

يؤدي تحرير **manifest.json** إلى إعادة تطبيق الاسم والموضوع والأذونات. أغلق التطبيق وأعد فتحه إذا قمت بتغيير معرفه. يتم تجاهل الملفات المخفية، `node_modules` والملفات المؤقتة للمحرر. يتغير التطبيق المثبت الموقع من خلال تحديث موقع.

## 9. أدوات وحدة التحكم والمطور {#9-console-and-developer-tools}

في تطبيق التطوير، اسحب الزر العائم **`</>`** إذا كان يغطي عنصر تحكم. اضغط عليه لفتح قائمة المطور.

| العمل | ما الذي يجب فحصه |
| --- | --- |
| إعادة تحميل | قم بإعادة تحميل الصفحة الحالية بعد التعديل |
| وحدة التحكم | قراءة السجلات والأخطاء والرفض غير المعالج. **قم بتشغيل JavaScript...** بتقييم التعليمات البرمجية في هذا التطبيق. |
| أدوات التطوير (العناصر، الشبكة، التخزين) | افحص الصفحة باستخدام Eruda |
| معلومات التطبيق والأذونات | تحقق من معرف التطبيق والوصول والبيانات المحلية |
| أضف إلى الشاشة الرئيسية | اطلب من Android تثبيت اختصار |
| إغلاق التطبيق | أغلق تطبيق التطوير وبطاقة الأحداث الأخيرة الخاصة به |

بالنسبة لهذا العرض التوضيحي، أدخل `AntiGem.storage.get('count', 0)` في **وحدة التحكم** لفحص القيمة المحفوظة. في حالة حدوث خطأ، ابدأ باسم الملف الأول ورقم السطر. السجل المحلي المكافئ هو `~/.antigem/mini-apps/com.example.tally/console.log`.

:::gallery
![تتضمن قائمة التطوير العائمة معلومات التحديث ووحدة التحكم والتطبيق.](/screens/b11-mini-menu.webp "phone")

![استخدم وحدة التحكم لفحص تطبيق التطوير الخاص بك. يوجد حقل الأمر في الأسفل.](/screens/b11-tally-console.webp "phone")
:::

## 10. إعادة ضبط بيانات التطبيق {#10-reset-the-apps-data}

استخدم **إعادة الضبط** في Tally عندما تريد مسح العداد فقط. لإجراء اختبار بيانات جديدة، اضغط لفترة طويلة على Tally في **Mini Apps** ، واختر **معلومات التطبيق → مسح البيانات** واقرأ التأكيد. يؤدي هذا إلى إزالة البيانات والسجلات المحفوظة في التطبيق، بما في ذلك أي قواعد بيانات أو ملفات قمت بإضافتها. **إعادة تعيين الأذونات** هو إجراء منفصل. انظر [التخزين](./11-storage.md).

## 11. قم بإضافة تذكير اختياري {#11-add-an-optional-reminder}

أضف هذا فقط إذا كنت تريد تجربة تذكير Android حقيقي. أدخل `"permissions": { "notifications": true },` مباشرة قبل `"theme_color"` في **manifest.json**. أضف هذين الزرين داخل **main** في **index.html**.

```html
<button type="button" class="ag-btn ag-btn-tonal" id="remind">Remind me daily at 20:00</button>
<button type="button" class="ag-btn ag-btn-text" id="cancelReminder">Cancel reminder</button>
```

قم بإلحاق هذا بـ **app.js**. يبقى المتغير `AG` الموجود في النطاق. تتم جدولة التذكير فقط بعد النقر المتعمد والمنحة.

```js
document.querySelector('#remind').onclick = async () => {
  try {
    const state = await AG.permissions.request('notifications')
    if (state !== 'granted') {
      AG.ui.toast('Reminders are off. You can keep counting.')
      return
    }
    await AG.notify.schedule({
      id: 'daily',
      title: 'Tally',
      body: 'Time to count',
      at: '20:00',
      repeat: 'daily'
    })
    AG.ui.toast('Daily reminder scheduled')
  } catch (error) {
    AG.ui.toast(error.message)
  }
}

document.querySelector('#cancelReminder').onclick = async () => {
  try {
    await AG.notify.cancel('daily')
    AG.ui.toast('Reminder cancelled')
  } catch (error) {
    AG.ui.toast(error.message)
  }
}
```

تحقق من التذكير التالي في **معلومات التطبيق → الخلفية** ، ثم استخدم **إلغاء التذكير** لإيقاف التكرار. يمكن أن تؤثر إعدادات الإشعارات والتنبيهات في Android على التسليم. راجع [الإشعارات](./15-notifications.md).

## قواعد للتطبيقات الجيدة {#rules-for-good-apps}

- احفظ الحالة المهمة قبل الاعتماد على Android لإبقاء الصفحة حية.
- اجعل واجهة المستخدم الأساسية قابلة للاستخدام دون اتصال بالإنترنت وتعامل مع رفض الأذونات الاختيارية.
- استخدم أدوار السمات والنص المقروء وأهداف اللمس المُصنفة وسلوك الرجوع المعقول.
- احتفظ ببيانات الاعتماد خارج الملفات المصدر ولقطات الشاشة وبيانات الاختبار والسجلات.
- احتفظ بنفس معرف التطبيق ومفتاح التوقيع للحصول على التحديثات. رفع الإصدار لكل إصدار.

## حلقة التطوير مع Mini App Developer MCP {#the-dev-loop-with-the-mini-app-developer-mcp}

قم بتوصيل **مطور التطبيقات المصغرة** بوكيل التأليف. اطلب من الوكيل البدء بـ `miniapp_guide` ، وإنشاء مسودة باستخدام `miniapp_create` وكتابة ملفاته باستخدام `miniapp_write_files`. اطلب منه فحص نتائج **miniapp_validate** قبل فتح التطبيق. استخدم **miniapp_console** و **miniapp_screenshot** و **miniapp_eval** لفحص نسخة التطوير الجاري تشغيلها. قم بمراجعة الخطأ الأول وإصلاحه قبل تكرار المهمة.

راجع [مرجع الأداة](./09-developer-mcp.md) للحصول على الوسائط الدقيقة و [التوقيع والتوزيع](./06-signing-and-distribution.md) عندما تكون جاهزًا للتصدير. يحتاج التثبيت الموقع إلى معرف تطبيق منفصل أو جهاز بدون مجلد التطوير المتعارض.
