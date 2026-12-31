---
title: قم بإعداد مسودة محادثة أو اطلب الرد
sidebar: الوصول إلى الدردشة
description: قم بتوصيل زر إلى AntiGem.chat.draft أو AntiGem.chat.ask، والتعامل مع الإلغاء وإبقاء المستخدم متحكمًا في ما يصل إلى الوكيل والتطبيق.
updated: 3.0.0-beta.11
---

يمكن للتطبيق المصغر أن يقترح مسودة ليرسلها المستخدم أو يطلب إجابة نصية من محادثة مفتوحة مؤهلة. إنها إجراءات وأذونات منفصلة. لا يوفر أي منهما واجهة برمجة تطبيقات لقراءة النصوص.

| الطريقة | إذن مواجهة المستخدم | النتيجة |
| --- | --- | --- |
| `AntiGem.chat.draft({prompt, files})` | **إعداد مسودات الدردشة** | يتم الحل إلى `true` عندما يتم تسليم المسودة إلى AntiGem للمراجعة. يختار المستخدم المحادثة ويرسلها. |
| `AntiGem.chat.ask(prompt)` | **اطلب رد الوكيل** | يتم حل نص الإجابة فقط بعد **اسأل مرة واحدة** وقرار منفصل **مشاركة الرد** |

استخدم مسودة للملفات أو الإجراءات المعتمدة على الموافقة أو المحادثة التي يحتاج المستخدم إلى اختيارها. استخدم سؤالاً للحصول على إجابة نصية مختصرة يريد الشخص إعادتها إلى التطبيق المصغر الحالي. يمكن أن تستهلك طلبات الوكيل عبر الإنترنت الاستخدام المدفوع.

## أعلن فقط عن القدرة التي تحتاجها {#declare-only-the-capability-you-need}

يستخدم المثال التالي كليهما حتى تتمكن من مقارنتهما. قم بإزالة الإذن والزر غير المستخدم في تطبيق حقيقي.

```json
{
  "manifest_version": 1,
  "id": "com.example.chatdemo",
  "name": "Chat demo",
  "version": "1.0.0",
  "permissions": {
    "chat.draft": true,
    "chat.ask": true
  }
}
```

في **index.html** ، قم بتوفير أزرار منفصلة وإظهار ما سيتم طلبه. ضع البرنامج النصي بعد عناصر التحكم.

```html
<label for="question">Question</label>
<textarea id="question" maxlength="12000">What is the next step in this chat?</textarea>
<button type="button" id="draft">Prepare a draft</button>
<button type="button" id="ask">Ask the open chat</button>
<p id="result" role="status"></p>
<script type="module" src="app.js"></script>
```

في **app.js** ، اتصل بكل طريقة مباشرة من خلال النقر على الصفحة المرئية. يمكن أن تستهلك مطالبة الإذن أو العملية البطيئة الإيماءة الحالية، لذا اطلب من المستخدم النقر مرة أخرى بعد منح الإذن المفقود.

```js
const question = document.querySelector('#question')
const result = document.querySelector('#result')
const draft = document.querySelector('#draft')
const ask = document.querySelector('#ask')

async function submit(kind) {
  const prompt = question.value.trim()
  if (!prompt) {
    result.textContent = 'Enter a question first.'
    return
  }
  draft.disabled = ask.disabled = true
  const permission = 'chat.' + kind
  try {
    if (AntiGem.permissions.query(permission) !== 'granted') {
      const state = await AntiGem.permissions.request(permission)
      result.textContent = state === 'granted'
        ? 'Permission granted. Tap the button again to continue.'
        : 'You can continue without chat access.'
      return
    }
    if (kind === 'draft') {
      await AntiGem.chat.draft({ prompt, files: [] })
      result.textContent = 'Draft handed to AntiGem for review.'
    } else {
      result.textContent = await AntiGem.chat.ask(prompt)
    }
  } catch (error) {
    result.textContent = error.name === 'AbortError'
      ? 'No reply was shared.'
      : error.name + ' — ' + error.message
  } finally {
    draft.disabled = ask.disabled = false
  }
}

draft.onclick = () => submit('draft')
ask.onclick = () => submit('ask')
```

التعامل مع الرد كنص غير موثوق به. استخدم `textContent` وتجنب تنفيذ التعليمات المرتجعة أو HTML. اشرح أي تخزين مخطط له أو مشاركة لاحقة قبل أن يصدر المستخدم إجابة.

## حدود المسودة والوصول إلى الملفات {#draft-limits-and-file-access}

- استخدم ما يصل إلى 12000 حرفًا وثمانية ملفات محلية قابلة للقراءة. قم بتوفير ملف واحد على الأقل أو بعض النصوص. مثال لملف أنشأه تطبيقك بالفعل: `AntiGem.chat.draft({prompt: 'Explain this chart', files: ['data/chart.png']})`.
- لا يمكن لعنوان URL أن يحل محل الملف. لا تزال المجلدات المشتركة أو الخارجية بحاجة إلى [أذونات الملف](./12-files.md) المناسبة. تأكد من وجود كل ملف قبل عرض الزر.
- يرى المستخدم الرسالة وأسماء الملفات المقترحة، ثم يختار **اختيار الدردشة** ويراجع الوجهة. لا تخبر عملية التسليم الناجحة التطبيق المصغر بما إذا كان قد تم التسليم أم لا.
-**InvalidStateError** يمكن أن يعني أن مشاركة Android السابقة معلقة. قم بإنهائها أو رفضها قبل إعداد مسودة أخرى.

## اسأل الحدود والخصوصية {#ask-limits-and-privacy}

1. افتح مركز Antigravity المدعوم الحالي أو محادثة Claude Code أو OpenCode أو Codex. بالنسبة إلى Codex، قم بإنهاء أو مسح أي محادثة جانبية موجودة أولاً.
2. ارجع إلى التطبيق المصغر المرئي. اضغط على زر السؤال الخاص به، وتحقق من الوكيل والعارضة والدردشة والمطالبة، ثم اختر **اسأل مرة واحدة** فقط إذا كان ذلك مناسبًا.
3. البقاء على الصفحة. **طلب الإيقاف** يلغي الانتظار. يمكن أن تؤدي مهلة دقيقتين أو صفحة مختلفة أو محادثة تم تغييرها أو طلب نشط آخر إلى منع التسليم.
4. اقرأ النتيجة في مربع حوار المراجعة الأصلي. اختر **مشاركة الرد** لتحرير النص إلى JavaScript. يمكن للمستخدم الرفض حتى بعد إجابة الوكيل. قد يكون استخدام النموذج قد حدث بالفعل.

كل سؤال عبارة عن نص فقط، بحد أقصى 12000 حرف. قد يكون هناك طلب واحد معلق على الصفحة. يحدد AntiGem الأسئلة المعتمدة بخمسة أسئلة لكل تطبيق صغير في عشر دقائق. لا يمكن إعادة الرد الذي يتجاوز 32000 حرفًا.

يستخدم Codex محادثة جانبية منفصلة للقراءة فقط. إذا كانت المهمة تتطلب الموافقة، فإنها تتوقف. قم بتقديم مسودة كإجراء مستخدم منفصل. لا تقم بإعادة إرسال السؤال تلقائيًا أو تغيير الوجهة بصمت.

## التعامل مع الفشل {#handle-failures}

| خطأ | كيفية استرداد |
| --- | --- |
| خطأ غير مسموح به | تحقق من الإذن والصفحة المركزة المرئية والنقر الأخير والطلبات المعلقة. قم بتقديم مسودة تمت مراجعتها عندما تكون الأدوات مطلوبة. |
| خطأ غير مدعوم | اطلب من المستخدم فتح محادثة مدعومة أو إعداد مسودة بدلاً من ذلك. |
| TypeError أو NotFoundError | تحقق من طول المطالبة وعدد الملفات وتوافر الملفات المحلية. |
| خطأ إحباط | رفض المستخدم أو غادر الصفحة أو قام بتغيير الدردشات أو كان الرد طويلًا جدًا. العودة إلى النموذج. |
| خطأ في المهلة أو خطأ في التشغيل | أظهر الفشل ودع المستخدم يقرر ما إذا كان سيحاول مرة أخرى أم لا. |
| خطأ تجاوز الحصة | انتظر حتى يسمح حد الطلب بسؤال آخر. |

لمراجعة الأذونات، اضغط لفترة طويلة على التطبيق الصغير في الشبكة وافتح **معلومات التطبيق**. تتطلب إجراءات الدردشة صفحة مرئية. لا يمكنهم التشغيل من مهمة مجدولة أو عامل.
