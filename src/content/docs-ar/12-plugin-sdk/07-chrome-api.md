---
title: "واجهات برمجة تطبيقات ملحق Chrome في AntiGem"
sidebar: "واجهة برمجة تطبيقات Chrome"
description: "ابحث عن أساليب العامل والمحتوى النصي والأحداث والأذونات وعمليات الاسترجاعات وحدود التوافق."
updated: 3.0.0-beta.11
---

يوفر AntiGem واجهة برمجة التطبيقات `chrome` في عامل البرنامج المساعد والبرامج النصية للمحتوى المعزول المدعوم. يستخدم موقع الويب العادي أو التطبيق المصغر بيئة مختلفة. تحقق من كل طريقة قبل نقل الامتداد. تقبل بعض أحداث التوافق المستمعين دون إطلاق أي شيء على الإطلاق.

## اصطلاحات الدعوة {#calling-conventions}

تقوم الأساليب عمومًا بإرجاع وعد أو قبول رد اتصال نهائي ما لم يتم وضع علامة متزامن عليه. مع عمليات الاسترجاعات، اقرأ `chrome.runtime.lastError.message` أثناء رد الاتصال نفسه. الوعد الفاشل يرفض. يتلقى رد الاتصال الفاشل `undefined`. تستخدم واجهة [API الأصلية](./08-antigem-api.md) المنفصلة الوعود فقط.

استخدم قيمًا متوافقة مع JSON للرسائل. لا يمكن إرسال الوظائف وعقد DOM والدورات وBigInts كوسيطات عادية. يعد الحقل `func` لـ `scripting.executeScript` استثناءً محددًا.

تكشف الأحداث `addListener(fn)` و `removeListener(fn)` و `hasListener(fn)` و `hasListeners()` المتزامن. لا تتوفر وسائط التسجيل الإضافية ومرشحات الأحداث. الصف الذي يحمل علامة **خامل** يعني أنه يمكن تسجيل المستمع ولكن لا يتم إرسال الحدث.

على سبيل المثال، يمكن للمكون الإضافي الذي لديه إذن `storage` قراءة القيمة المحفوظة دون فتح أي صفحة ويب.

```js
const { count = 0 } = await chrome.storage.local.get('count')
console.log('Saved count', count)
```

استخدم هذا المقتطف داخل وظيفة غير متزامنة أو وحدة نمطية. راجع [العامل المبتدئ](./01-overview.md) للحصول على مستمع كامل.

## وقت التشغيل والتمديد {#runtime-and-extension}

| الطريقة/الخاصية | الحجج → النتيجة والسلوك |
| --- | --- |
| `runtime.id` | معرف البيان المستقر المتزامن. |
| `runtime.lastError` | نطاق رد الاتصال `{message}` ؛ غائبا بعد رد الاتصال. |
| `runtime.getManifest()` | نسخة JSON متزامنة من بيانات تعريف البيان. |
| `runtime.getURL(path)` | عنوان URL لمورد الحزمة المتزامن. مسارات الحزمة النسبية فقط للوصول الفعلي إلى الموارد. أصل الاسترجاع المميز، **وليس** امتداد chrome://. تم حظر موارد HTML. |
| `runtime.sendMessage(message, options?)` | رسالة JSON → الاستجابة الأولى من سياق آخر غير محتوى في هذا الامتداد. |
| `runtime.sendMessage(extensionId, message, options?)` | معرفات الامتداد نفسه فقط. يتم رفض الرسائل ذات الامتدادات المتقاطعة. يتم قبول الخيارات ولكن لم يتم التصرف بها بطريقة أخرى. يمكن أن تكون رسائل السلسلة التي تحتوي على كائن خيارات غامضة مع هذا التحميل الزائد؛ تفضل رسائل الكائن. |
| `runtime.connect(connectInfo?)` | منفذ متزامن `{name?}`. إنشاء الاتصال غير متزامن؛ المشاركات تنتظر ذلك. |
| `runtime.connect(extensionId, connectInfo?)` | نفس الامتداد فقط؛ لا يوجد اتصال خارجي. |
| `runtime.reload()` | جدولة إعادة تحميل هذا العامل؛ سيتم فقدان الوظائف/المتغيرات الحالية. |
| `runtime.getPlatformInfo()` | `{os:"android",arch,nacl_arch}`. |
| `runtime.getBrowserInfo()` | البيانات التعريفية لـ AntiGem `{name,vendor,version,buildID}` ؛ لا يتم التفاوض على إصدار Chromium. |
| `runtime.getContexts(filter?)` | سياقات الامتداد الحالية `{contextId,contextType,tabId,frameId,documentUrl}[]` ؛ يتم تجاهل عامل التصفية حاليًا. تتضمن أنواع السياق الخلفية والمحتوى وMCP العابر. |
| `runtime.openOptionsPage()` | المرفوضات: ملحق واجهة المستخدم غير مدعوم. |
| `extension.getURL(path)` | الاسم المستعار المتزامن لـ runtime.getURL. |
| `extension.inIncognitoContext` | متزامن `false`. |

الأحداث:

| الحدث | حجج / حالة المستمع |
| --- | --- |
| `runtime.onMessage` | `(message, sender, sendResponse)`. قم بإرجاع `true` للرد لاحقًا، أو قم بإرجاع وعد بالرد. الرد الأول يفوز لا يوجد مستمعين → خطأ في الاتصال؛ جميع المستمعين غير المعالجين → استجابة غير محددة. مهلة الرسالة 180 ثانية. |
| `runtime.onConnect` | `(port)` للاتصال بنفس الامتداد. |
| `runtime.onInstalled` | `({reason:"install"\|"update",previousVersion?})` عندما تكون النسخة المخزنة جديدة/مختلفة. |
| `runtime.onStartup` | `()` عند كل تحميل عامل ناجح، بما في ذلك إعادة التحميل. |
| `runtime.onMessageExternal` | خامل. الرسائل الخارجية غير مدعومة |
| `runtime.onSuspend` | خامل. المضيف يغلق العمال مباشرة. |

يتضمن `sender` المعرف والأصل وعنوان URL، وبالنسبة لسياقات المحتوى، علامة التبويب/معرف الإطار. أعضاء المنفذ: `name` ، `sender` اختياري، `postMessage(json)` متزامن، `disconnect()` ، `onMessage(message,port)` ، `onDisconnect(port)`. يتم قطع اتصال المنافذ عند إزالة/تنقل السياق. لا يوجد `connectNative` أو `sendNativeMessage`. "المنفذ" هنا هو قناة مراسلة، وليس منفذ TCP للاستماع؛ استخدم عملاء HTTP/WebSocket للاتصال بخدمة محلية.

## التخزين — إذن `storage` {#storage--permission-storage}

كل منطقة هي `chrome.storage.local` أو `.sync` أو `.session`. تستمر المزامنة المحلية/المتزامنة لكل معرف ثابت؛ لا تتم المزامنة مع حساب Google. تتم إعادة تعيين الجلسة عند إعادة تحميل هذا الامتداد. لا تتم محاكاة أي حصص أو أوضاع مستوى وصول موثوقة/غير موثوقة.

| الطريقة (كل منطقة) | الحجج → النتيجة |
| --- | --- |
| `storage.local.get(keys?)` ، `storage.sync.get(keys?)` ، `storage.session.get(keys?)` | سلسلة، سلسلة []، كائن افتراضي أو كائن → فارغ. لا توجد مفاتيح ترجع المنطقة بأكملها. مفاتيح السلسلة المفقودة غائبة؛ يتم دمج الإعدادات الافتراضية. |
| `storage.local.set(items)` ، `storage.sync.set(items)` ، `storage.session.set(items)` | كائن → باطل. قيم JSON فقط. |
| `storage.local.remove(keys)` ، `storage.sync.remove(keys)` ، `storage.session.remove(keys)` | سلسلة أو سلسلة [] → باطلة. |
| `storage.local.clear()` ، `storage.sync.clear()` ، `storage.session.clear()` | → باطلة. |
| `storage.local.getBytesInUse(keys?)` ، `storage.sync.getBytesInUse(keys?)` ، `storage.session.getBytesInUse(keys?)` | → عدد البايتات للمفتاح/القيمة التقريبي. |
| `storage.local.getKeys()` ، `storage.sync.getKeys()` ، `storage.session.getKeys()` | → سلسلة []. |

يتم إطلاق النار على `storage.onChanged(changes,areaName)` و `storage.local.onChanged(changes)` و `storage.sync.onChanged(changes)` و `storage.session.onChanged(changes)` في كل منطقة بعد اختلافات فعلية. يحتوي `changes[key]` على oldValue/newValue عند تعريفه. القراءة والتعديل والكتابة ليست ذرية؛ إجراء تسلسل لتحديثات التخزين المتعارضة في العامل الخاص بك.

## علامات التبويب {#tabs}

معرفات علامات التبويب هي أعداد صحيحة مخصصة للمضيف وتتغير عند إعادة تشغيل المضيف. لا تصر عليها كمعرفات علامات التبويب الأصلية الدائمة. هناك نافذة واحدة، `windowId:1`. يشير `-2` إلى النافذة الحالية. تتضمن بيانات علامة التبويب المعرف، والفهرس، ومعرف النافذة، والنشيط، والمميز، وعنوان URL، والعنوان، والحالة، وحقول توافق سطح المكتب الثابتة (مثبت/مخفي/مسموع=خطأ،معرف المجموعة=-1). يتم تحميل/اكتمال `status`. لا تتطلب عمليات علامة التبويب الأساسية إذن `tabs` هنا؛ لا يزال حقن الصفحة يتطلب الوصول المسموح به للمضيف.

| الطريقة | الحجج → النتيجة / القيود |
| --- | --- |
| `tabs.query(queryInfo)` | `{active?,windowId?,url?:pattern\|patterns[],status?,title?:glob}` → علامة التبويب []. تم تجاهل عوامل التصفية الأخرى. |
| `tabs.get(tabId)` | → علامة التبويب. |
| `tabs.create(properties)` | `{url?,active?}` → علامة التبويب. إنشاء علامة تبويب WebView لتخطيط سطح المكتب. تم تجاهل خصائص أخرى. |
| `tabs.update(tabId?, properties)` | `{url?,active?,...}` → علامة التبويب المحدثة؛ المعرف المحذوف يعني علامة التبويب النشطة. عنوان URL/التنشيط مدعوم؛ حقول سطح المكتب ليست واجهة برمجة تطبيقات Chrome Tab كاملة. |
| `tabs.remove(tabIds)` | عدد صحيح أو عدد صحيح [] → باطل. |
| `tabs.reload(tabId?, reloadProperties?)` | `{bypassCache?}` → باطل؛ إعادة تحميل صريحة فقط. |
| `tabs.goBack(tabId?)` ، `tabs.goForward(tabId?)` | تصفح سجل صفحة المكالمات → باطل. |
| `tabs.duplicate(tabId)` | يفتح نفس عنوان URL في علامة تبويب جديدة؛ لا ينسخ سجل التصفح الكامل → علامة التبويب. |
| `tabs.getZoom(tabId?)` | مقياس إطار العرض المرئي → الرقم. |
| `tabs.setZoom(tabId?, zoomFactor)` | يضبط مقياس علامة التبويب الأصلي → باطل. قد تمنع أقفال الأتمتة التغييرات. |
| `tabs.getZoomSettings(tabId?)` | ثابت `{mode:"automatic",scope:"per-tab",defaultZoomFactor:1}`. |
| `tabs.setZoomSettings(tabId?, settings)` | يقبل الوضع التلقائي؛ أوضاع أخرى ترفض. لا يتم تنفيذ الإعدادات الأخرى. |
| `tabs.captureVisibleTab(windowId?, options?)` | `{format:"png"\|"jpeg",quality?}` → عنوان URL للبيانات من لقطة شاشة WebView النشطة. النافذة 1 فقط أو النافذة الحالية. |
| `tabs.sendMessage(tabId, message, options?)` | `{frameId?}` → استجابة من سياق المحتوى المعزول. تهيئة عالم API الخاص به إذا لزم الأمر؛ لا يخترع مستمع onMessage. يتطلب الوصول إلى الصفحة. |
| `tabs.connect(tabId, connectInfo?)` | `{name?}` → المنفذ إلى سياقات المحتوى الموجودة بالفعل. لا يُدخل المستمع/السياق تلقائيًا. |
| `tabs.executeScript(tabId?, details)` | `{code? or file?}` القديمة → النتيجة [] في عالم الإطار العلوي المعزول. تم تجاهل الخيارات القديمة الأخرى؛ استخدم scripting.executeScript. |
| `tabs.move(...)` | يرفض: غير معتمد. |
| `tabs.detectLanguage(...)` | يرفض: غير معتمد. |

الأحداث: يتم إنشاء `tabs.onCreated(tab)` ، و `tabs.onUpdated(tabId,changeInfo,tab)` ، و `tabs.onRemoved(tabId,{windowId,isWindowClosing:false})` ، و `tabs.onActivated({tabId,windowId})` بواسطة استطلاع ~300 مللي ثانية؛ يمكن الجمع بين التحولات المتوسطة القصيرة. `tabs.onMoved` ، `tabs.onZoomChange` ، `tabs.onReplaced` خاملة.

## البرمجة النصية - إذن `scripting` ومضيف الصفحة المسموح به {#scripting--permission-scripting-and-permitted-page-host}

| الطريقة | الحجج → النتيجة / القيود |
| --- | --- |
| `scripting.executeScript(injection)` | `{target:{tabId,allFrames?,frameIds?},func?,files?,args?,world?}` → `{frameId,result}[]`. بالضبط واحد من func أو الملفات. يتم إجراء تسلسل لـ Func، لذلك يتم فقدان عمليات الإغلاق. نتائج غير متزامنة في انتظار. العالم الافتراضي معزول؛ يعمل MAIN في الصفحة. `documentIds` يرفض؛ تم تجاهل `injectImmediately`. انظر حدود الإطار أدناه. |
| `scripting.insertCSS(injection)` | `{target:{tabId},css? or files?}` → باطل. يضيف عقدة النمط المكررة في المستند العلوي. تم تجاهل الأصل/جميع الإطارات. |
| `scripting.removeCSS(injection)` | نفس CSS/الملفات → يزيل عقد النمط المطابقة. |
| `scripting.registerContentScripts(scripts)` | صفيف `{id,matches,exclude_matches?,js?,css?,world?,run_at?,all_frames?}` → باطل. يتم رفض المعرفات المكررة. الذاكرة فقط. |
| `scripting.getRegisteredContentScripts(filter?)` | `{ids?}` → النص الديناميكي الحالي []. يستبعد محتوى البيان. |
| `scripting.updateContentScripts(scripts)` | الدمج حسب المعرف؛ يقبل التنفيذ الحالي أيضًا معرفات جديدة. تنطبق التغييرات من خلال الاستطلاع التحضيري التالي. |
| `scripting.unregisterContentScripts(filter?)` | `{ids?}` → باطل؛ تؤدي المعرفات المحذوفة إلى إزالة كافة البرامج النصية الديناميكية. |

بالنسبة لاستهداف الإطارات الصريحة، تكون معرفات الإطارات عبارة عن مؤشرات مؤقتة في مسار شجرة إطارات CDP ذات العمق الأول، وليست معرفات الإطارات المستمرة في Chrome. يمكن أن يستهدف التنفيذ المعزول الإطارات الفرعية؛ يقوم MAIN حاليًا بتقييم المستند العلوي. تعداد قيم معرف الإطار التي تم إرجاعها النتائج ولا ينبغي استخدامها كمعرفات ثابتة. الإطار العلوي الافتراضي (`0`) هو الحالة التي يمكن الاعتماد عليها. لا تطلب جميع الإطارات للأتمتة عبر الأصل المصادق عليها دون التحقق من متطلبات الوصول لكل هدف؛ التحقق من الإذن الحالي مقابل المستند العلوي.

تدعم أنماط المطابقة مخططات `<all_urls>` وhttp/https/file/ftp وأحرف البدل http+https وحدود `*.host`. تتطابق مسارات الأنماط مع اسم المسار بالإضافة إلى الاستعلام، وليس الجزء. يظل الوصول إلى ملف WebView خاضعًا لإعدادات/أذونات Android.

## مصحح الأخطاء — إذن `debugger` والوصول إلى مضيف الصفحة {#debugger--permission-debugger-and-page-host-access}

| الطريقة | الحجج → النتيجة |
| --- | --- |
| `debugger.attach(target, requiredVersion)` | `{tabId}` وسلسلة إصدار التوافق → باطلة. قد يمتلك أحد الإضافات مصحح أخطاء علامات التبويب. |
| `debugger.detach(target)` | `{tabId}` → باطل. |
| `debugger.sendCommand(target, method, commandParams?)` | نتيجة CDP للمحرك الخام؛ يتطلب إرفاق. يتضمن Runtime.evaluate الكائنات/الوعود البعيدة وDOM.setFileInputFiles وأوامر الصفحة والإدخال المدعومة بواسطة WebView المثبت. تنتشر أخطاء المحرك. الموعد النهائي 180 ثانية. |
| `debugger.getTargets()` | → `{id,tabId,type:"page",title,url,attached}[]`. الأهداف هي علامات تبويب المتصفح فقط. |

الأحداث: `debugger.onEvent(source,method,params)` ، `debugger.onDetach(source,reason)`. يتم توفير اللمس الأصلي الموثوق به لنظام Android بواسطة `chrome.antigem.automation` ، الموصوف بشكل منفصل؛ ليس لدى JS element.click سلوك ثقة مماثل لموقع الويب.

## ويندوز {#windows}

| الطريقة | الحجج → النتيجة |
| --- | --- |
| `windows.get(windowId,getInfo?)` | → نافذة واحدة؛ النافذة 1 فقط أو النافذة الحالية. |
| `windows.getAll(getInfo?)` | → [نافذة]. |
| `windows.getCurrent(getInfo?)` ، `windows.getLastFocused(getInfo?)` | → نافذة. |
| `windows.update(windowId,updateInfo)` | → نافذة؛ تحديثات الهندسة/التركيز هي عمليات محظورة للتوافق. |
| `windows.create(createData?)` | `{url?:string\|string[]}` → نافذة مملوءة بعلامات التبويب؛ ينشئ علامات تبويب في نافذة موجودة، وليس نافذة Android جديدة. |
| `windows.remove(windowId)` | يرفض؛ استخدم علامات التبويب.إزالة. |

النافذة هي `{id:1,focused:true,incognito:false,type:"normal",state:"normal",alwaysOnTop:false,tabs?}`. `{populate:true}` يطلب علامات التبويب. `windows.onCreated` ، `windows.onRemoved` ، `windows.onFocusChanged` خاملة.

## ملفات تعريف الارتباط - إذن `cookies` بالإضافة إلى إذن المضيف {#cookies--permission-cookies-plus-host-permission}

| الطريقة | الحجج → النتيجة / القيود |
| --- | --- |
| `cookies.get(details)` | `{url,name}` → ملف تعريف الارتباط أو فارغ. |
| `cookies.getAll(details)` | `{url?,name?,domain?}` → ملف تعريف الارتباط []. بدون عنوان URL، يقرأ عناوين URL المسموح بها لعلامة التبويب المفتوحة، وليس متجر WebView بأكمله. تم تنفيذ هذه المرشحات فقط. |
| `cookies.set(details)` | `{url,name,value,domain?,path?,secure?,httpOnly?,expirationDate?}` → ملف تعريف الارتباط أو الرفض. لم تتم كتابة SameSite/partitionKey. |
| `cookies.remove(details)` | `{url,name}` → `{url,name,storeId:"0"}`. |
| `cookies.getAllCookieStores()` | → `[{id:"0",tabIds}]`. |

يلزم وجود اتصال مسموح به للصفحة/CDP لعمليات القراءة/الكتابة. يتم استخدام متجر WebView المشترك 0 فقط. `cookies.onChanged` خامل. تضيف نتائج ملفات تعريف الارتباط hostOnly وsession وexpirationDate وstoreId وقيمة SameSite صغيرة إلى حقول CDP؛ لا تفترض التهجئة الدقيقة لتعداد Chrome.

## التنزيلات - إذن `downloads` {#downloads--permission-downloads}

| الطريقة | الحجج → النتيجة / القيود |
| --- | --- |
| `downloads.download(options)` | `{url,filename?:relativePath,conflictAction?:"overwrite"}` → معرف عدد صحيح على الفور. يستمر الجلب بشكل غير متزامن. التعارضات الافتراضية غير موحدة. لم يتم تنفيذ saveAs/headers/method/body. |
| `downloads.search(query)` | `{id?,state?,query?:string[],limit?}` → DownloadItem[] الموجود في الذاكرة لهذا الامتداد. يتطابق الاستعلام مع سلاسل URL/اسم الملف الفرعية الحساسة لحالة الأحرف. تم تجاهل عوامل التصفية/الترتيب الأخرى. |
| `downloads.cancel(downloadId)` | إحباط النقل → باطل؛ لا استئناف. |
| `downloads.erase(query)` | `{id?}` → إزالة المعرفات؛ يزيل التاريخ، وليس ملف القرص. تم تجاهل عوامل تصفية الاستعلام الأخرى حاليًا. |
| `downloads.removeFile(downloadId)` | يزيل الملف → باطل. |
| `downloads.open(...)` ، `downloads.show(...)` ، `downloads.getFileIcon(...)` | الرفض: لا توجد واجهة مستخدم لملف سطح المكتب. |

يتم تخزين الملفات تحت `<parent of host root>/Downloads/<extension ID>/` بشكل افتراضي. باستخدام الجذر الخاص للتطبيق، يكون هذا `files/Downloads/<ID>/` خاصًا، وليس بالضرورة تطبيق التنزيلات العام لنظام Android. لا يمكن أن تحتوي المسارات النسبية على `..` أو أن تكون مطلقة. يوفر `chrome.antigem.download` مسارًا نهائيًا واضحًا للمحطة الرئيسية بدلاً من ذلك.

الأحداث: `downloads.onCreated(item)` ، `downloads.onChanged(delta)` (الاكتمال/الانقطاع) ، `downloads.onErased(id)`. `downloads.onDeterminingFilename` خامل. يمكن قراءة بايتات التقدم باستخدام البحث؛ ليس كل قطعة تنبعث حدثا. سجل التنزيل هو ذاكرة مضيفة فقط. لا يقوم جلب العقدة بمشاركة ملفات تعريف الارتباط WebView المصادق عليها.

## الإنذارات - إذن `alarms` {#alarms--permission-alarms}

| الطريقة | الحجج → النتيجة |
| --- | --- |
| `alarms.create(name?,alarmInfo)` | `{when?:epochMs,delayInMinutes?,periodInMinutes?}` → باطل. يستبدل نفس الاسم |
| `alarms.get(name?)` | → `{name,scheduledTime,periodInMinutes?}` أو غير محدد. |
| `alarms.getAll()` | → إنذار []. |
| `alarms.clear(name?)` | → تمت إزالة القيمة المنطقية. |
| `alarms.clearAll()` | → صحيح. |

يتم إطلاق `alarms.onAlarm(alarm)` فقط عندما يكون المضيف على قيد الحياة. تستمر الجداول الزمنية، وليس تنبيهات نظام التشغيل. يتم استخدام مؤقتات JS بالميلي ثانية، وليس قواعد التحكم في تنبيهات Chrome.

## الأذونات {#permissions}

| الطريقة | الحجج → النتيجة |
| --- | --- |
| `permissions.getAll()` | → بيان `{permissions,origins:host_permissions}`. |
| `permissions.contains(request)` | `{permissions?,origins?}` → منطقي؛ عضوية السلسلة الدقيقة، وليس مطابقة النمط الضمني. |
| `permissions.request(request)` | يتحقق مما تم الإعلان عنه بالفعل. لا يظهر أي مربع حوار ولا يتم إنشاء منح إضافية. |
| `permissions.remove(request)` | يرفض؛ تحرير البيان وتحديث/إعادة تحميل الامتداد. |

`permissions.onAdded` ، `permissions.onRemoved` خاملة. هذا نموذج ذو إذن معلن، وليس واجهة مستخدم ذات إذن اختياري في Chrome.

## i18n {#i18n}

| الطريقة | الحجج → النتيجة |
| --- | --- |
| `i18n.getUILanguage()` | متزامن `"en"`. |
| `i18n.getMessage(name,substitutions?)` | رسالة متزامنة من default_locale؛ يستبدل $1،$2 وما إلى ذلك. مفقود → سلسلة فارغة. لم يتم تنفيذ توسيع العنصر النائب المسمى. |
| `i18n.getAcceptLanguages()` | → ["en"]. |
| `i18n.detectLanguage(text)` | كعب التوافق → `{isReliable:false,languages:[]}`. |

## الإجراء والمتصفحAction واللوحة الجانبية {#action-browseraction-and-sidepanel}

لا يتم دعم أي شريط أدوات أو نافذة منبثقة أو لوحة جانبية أو واجهة مستخدم لصفحة الخيارات. `chrome.browserAction` الأسماء المستعارة `chrome.action`. تحتفظ الطرق الموضحة أدناه فقط بالبيانات التعريفية الموجودة في الذاكرة وعلى مستوى الامتداد؛ لم يتم تنفيذ الحالة الخاصة بـ tabId ولم يتم رسم أي شيء في المتصفح.

| الطريقة | العقد |
| --- | --- |
| `action.setBadgeText({text})` ، `action.getBadgeText(details?)` | تخزين/قراءة السلسلة؛ الافتراضي فارغ |
| `action.setBadgeBackgroundColor({color})` ، `action.getBadgeBackgroundColor(details?)` | تخزين/قراءة اللون المرفق؛ كائن فارغ افتراضي. |
| `action.setTitle({title})` ، `action.getTitle(details?)` | تخزين/قراءة العنوان؛ الإعدادات الافتراضية action.default_title/name. |
| `action.setIcon(details)` | يحتفظ بالتفاصيل، ولا يوجد رمز مرئي. |
| `action.enable(tabId?)` ، `action.disable(tabId?)` ، `action.isEnabled(tabId?)` | تخزين/قراءة القيمة المنطقية على مستوى الامتداد. |
| `action.setPopup(...)` ، `action.getPopup(...)` ، `action.openPopup(...)` | الرفض: واجهة المستخدم الملحقة غير مدعومة. |
| `sidePanel.open(...)` ، `sidePanel.close(...)` ، `sidePanel.setOptions(...)` ، `sidePanel.getOptions(...)` ، `sidePanel.setPanelBehavior(...)` ، `sidePanel.getPanelBehavior(...)` | الرفض: واجهة المستخدم الملحقة غير مدعومة. |

`action.onClicked` خامل. تم توثيق `chrome.antigem` بالكامل في [مرجع API الأصلي](./08-antigem-api.md).

تتضمن مساحات الأسماء غير المدعومة webRequest وdeclarativeNetRequest والتنقل/السجل/الإشارات المرجعية/قوائم السياق/الإشعارات والأوامر والهوية والإدارة والمراسلة الأصلية. لا تستنتج الدعم لمجرد تحميل ملحق Chrome مماثل. يجب استبدال واجهات برمجة تطبيقات واجهة المستخدم التي تواجه المستخدم بأدوات MCP.
