import { For, type Component } from 'solid-js'
import { A } from '@solidjs/router'
import Smartphone from 'lucide-solid/icons/smartphone'
import Workflow from 'lucide-solid/icons/workflow'
import Bot from 'lucide-solid/icons/bot'
import SquareTerminal from 'lucide-solid/icons/square-terminal'
import Plug from 'lucide-solid/icons/plug'
import Server from 'lucide-solid/icons/server'
import Laptop from 'lucide-solid/icons/laptop'
import Cpu from 'lucide-solid/icons/cpu'
import KeyRound from 'lucide-solid/icons/key-round'
import ShieldCheck from 'lucide-solid/icons/shield-check'
import Lock from 'lucide-solid/icons/lock'
import CodeXml from 'lucide-solid/icons/code-xml'
import ArrowRight from 'lucide-solid/icons/arrow-right'
import { reveal, useTitle } from '~/lib/reveal'
import { t } from '~/lib/i18n'
import '~/styles/pages.css'

interface Layer {
  icon: Component
  name: string
  role: string
  chips: string[]
  link?: string
}

const layers: Layer[] = [
  {
    icon: Smartphone,
    name: t('AntiGem app', 'تطبيق AntiGem'),
    role: t('What you see and touch. Native Android UI built with Jetpack Compose.', 'ما تراه وتلمسه. واجهة Android أصلية مبنية بـ Jetpack Compose.'),
    chips: [t('Chat', 'الدردشة'), t('Code editor', 'محرر الشيفرة'), t('Terminal', 'المحطة الطرفية'), t('Browser', 'المتصفح'), t('Files', 'الملفات'), 'Jarvis'],
  },
  {
    icon: Workflow,
    name: t('Go bridge', 'جسر Go'),
    role: t('Starts the agents, speaks each one’s protocol, and streams their events to the app as one common format.', 'يشغّل الوكلاء، ويتحدث ببروتوكول كل واحد منهم، ويبث أحداثهم إلى التطبيق بصيغة موحّدة.'),
    chips: ['agy_ide_bridge', t('Sessions', 'الجلسات'), t('Approvals', 'الموافقات'), t('Usage', 'الاستخدام')],
  },
  {
    icon: Bot,
    name: t('Agents', 'الوكلاء'),
    role: t('The official CLIs, unchanged. Each chat gets its own agent working in your project folder.', 'واجهات CLI الرسمية، دون تغيير. كل محادثة لها وكيلها الخاص يعمل في مجلد مشروعك.'),
    chips: ['agy', 'claude', 'opencode', 'codex', 'dsh'],
  },
  {
    icon: SquareTerminal,
    name: t('Linux environment', 'بيئة Linux'),
    role: t('Where the agents, your code and your commands run: Termux packages built for AntiGem. No root, no proot.', 'حيث يعمل الوكلاء وشيفرتك وأوامرك: حزم Termux المبنية لـ AntiGem. بلا root وبلا proot.'),
    chips: ['apt / pkg', 'bash', 'Python', 'Node.js', 'Git', 'Go'],
  },
]

const links = [
  t('Your message, model, effort and permission mode', 'رسالتك والنموذج ومستوى الجهد ووضع الأذونات'),
  t('Streaming events: replies, tool calls, diffs, questions', 'أحداث البث: الردود واستدعاءات الأدوات والفروقات والأسئلة'),
  t('Files and commands in your project', 'الملفات والأوامر في مشروعك'),
]

const protocols = [
  { agent: 'Antigravity', runs: t('Google’s agy CLI', 'واجهة agy CLI من Google'), talk: t('The agy hub, over gRPC', 'مركز agy، عبر gRPC') },
  { agent: 'Claude Code', runs: t('Anthropic’s claude CLI, one process per chat', 'واجهة claude CLI من Anthropic، عملية لكل محادثة'), talk: 'stream-json' },
  { agent: 'Codex', runs: t('OpenAI’s codex CLI', 'واجهة codex CLI من OpenAI'), talk: t('app-server, the protocol of the Codex VS Code extension', 'app-server، بروتوكول إضافة Codex لـ VS Code') },
  { agent: 'OpenCode', runs: t('The opencode server', 'خادم opencode'), talk: t('Its server API and event stream', 'واجهة API للخادم وبث الأحداث') },
  { agent: 'DeepSeek Harness', runs: t('DeepSeek’s dsh, one shared process', 'أداة dsh من DeepSeek، عملية مشتركة واحدة'), talk: t('Its SDK protocol (JSON-RPC)', 'بروتوكول SDK الخاص به (JSON-RPC)') },
]

const places: { icon: Component; title: string; text: string; tag: string }[] = [
  { icon: Smartphone, title: t('On the phone', 'على الهاتف'), text: t('The default. A Linux environment inside the app, with full-speed Termux packages.', 'الافتراضي. بيئة Linux داخل التطبيق، مع حزم Termux بكامل سرعتها.'), tag: t('No root', 'بلا root') },
  { icon: Cpu, title: 'Ubuntu chroot', text: t('On rooted phones: a real Ubuntu with apt, glibc and sudo, still at full speed.', 'على الهواتف المزوّدة بصلاحيات root: Ubuntu حقيقية مع apt وglibc وsudo، وبكامل السرعة أيضًا.'), tag: t('Rooted phones', 'هواتف بصلاحيات root') },
  { icon: Server, title: t('Your server', 'خادمك'), text: t('Point the app at a Linux server and let it do the heavy work while the phone stays cool.', 'وجّه التطبيق إلى خادم Linux ودعه يقوم بالعمل الثقيل بينما يبقى الهاتف باردًا.'), tag: t('Remote mode', 'الوضع البعيد') },
  { icon: Laptop, title: t('Your PC', 'حاسوبك'), text: t('With AntiGem for VS Code, the phone becomes a second screen for the same chats.', 'مع AntiGem لـ VS Code، يصبح الهاتف شاشة ثانية للمحادثات نفسها.'), tag: t('Connect to PC', 'الاتصال بالحاسوب') },
]

const life = [
  { title: t('You send a message', 'ترسل رسالة'), text: t('Text, images and files, or your voice through Jarvis.', 'نصًا أو صورًا وملفات، أو صوتك عبر Jarvis.') },
  { title: t('The app hands it to the bridge', 'التطبيق يسلّمها إلى الجسر'), text: t('Along with the chat’s agent, model, effort and permission mode.', 'مع وكيل المحادثة ونموذجها ومستوى الجهد ووضع الأذونات.') },
  { title: t('The agent gets to work', 'يبدأ الوكيل العمل'), text: t('It reads your project, edits files, runs commands and calls tools.', 'يقرأ مشروعك، ويعدّل الملفات، ويشغّل الأوامر، ويستدعي الأدوات.') },
  { title: t('It asks when it should', 'يسأل عندما يجب عليه ذلك'), text: t('Approvals, plans and questions appear in the chat, or Jarvis reads them out.', 'تظهر الموافقات والخطط والأسئلة في المحادثة، أو يقرأها Jarvis بصوت عالٍ.') },
  { title: t('Events stream back', 'تعود الأحداث عبر البث'), text: t('Replies, thinking, tool cards, diffs and token usage, drawn as native UI.', 'الردود والتفكير وبطاقات الأدوات والفروقات واستخدام الرموز، تُرسم كواجهة أصلية.') },
  { title: t('You see the result', 'ترى النتيجة'), text: t('Open it in the browser or the editor, keep chatting, or fork the chat.', 'افتحها في المتصفح أو المحرر، وواصل المحادثة، أو انسخ المحادثة إلى فرع جديد.') },
]

const mcps = [
  [t('Browser', 'المتصفح'), t('Tabs, clicks, typing, JavaScript, DOM, console and screenshots.', 'التبويبات والنقرات والكتابة وJavaScript وDOM ووحدة التحكم ولقطات الشاشة.')],
  [t('Terminal', 'المحطة الطرفية'), t('Sessions, commands, output, processes, theme and font.', 'الجلسات والأوامر والمخرجات والعمليات والسمة والخط.')],
  ['Android', t('The screen’s UI tree, taps, swipes, typing, apps and ADB.', 'شجرة واجهة الشاشة واللمسات والسحبات والكتابة والتطبيقات وADB.')],
  [t('Notes & To-dos', 'الملاحظات والمهام'), t('Read and update your notes and to-do lists.', 'قراءة ملاحظاتك وقوائم مهامك وتحديثها.')],
  [t('Theme', 'السمة'), t('List, switch, create and edit the app’s color themes.', 'عرض سمات ألوان التطبيق وتبديلها وإنشاؤها وتعديلها.')],
  ['Jarvis', t('Drive the app for the voice assistant: tasks, chats, settings.', 'تشغيل التطبيق للمساعد الصوتي: المهام والمحادثات والإعدادات.')],
  [t('Plugins', 'الإضافات'), t('Tools from your installed AntiGem plugins, and a plugin builder.', 'أدوات من إضافات AntiGem المثبتة لديك، ومنشئ إضافات.')],
  ['REA & Stitch', t('Reverse engineering, and Google Stitch UI design.', 'الهندسة العكسية، وتصميم واجهات Google Stitch.')],
]

const trust: { icon: Component; title: string; text: string }[] = [
  { icon: KeyRound, title: t('Your sign-ins stay on the phone', 'تبقى بيانات تسجيل دخولك على الهاتف'), text: t('Each agent signs in with its own official CLI, inside the app’s Linux environment.', 'كل وكيل يسجّل الدخول بواجهة CLI الرسمية الخاصة به، داخل بيئة Linux في التطبيق.') },
  { icon: ShieldCheck, title: t('You approve what runs', 'أنت توافق على ما يعمل'), text: t('Permission modes and per-command approvals, for every agent, in the chat.', 'أوضاع أذونات وموافقات لكل أمر، لكل وكيل، داخل المحادثة.') },
  { icon: Lock, title: t('Locked-down PC pairing', 'اقتران محمي بالحاسوب'), text: t('SSH with the phone’s own key. The pairing code is checked with SPAKE2, so nobody on the Wi-Fi learns it.', 'SSH بمفتاح الهاتف الخاص. يُتحقق من رمز الاقتران بـ SPAKE2، فلا يتعرّف عليه أحد على شبكة Wi-Fi.') },
  { icon: CodeXml, title: t('Open source', 'مفتوح المصدر'), text: t('GPLv3. Read every line, build it yourself, or send a fix.', 'GPLv3. اقرأ كل سطر، أو ابنِه بنفسك، أو أرسل إصلاحًا.') },
]

export default function HowItWorks() {
  useTitle(t('How it works · AntiGem', 'كيف يعمل · AntiGem'))
  return (
    <>
      <section class="page-hero">
        <div class="glow" aria-hidden="true" />
        <div class="container">
          <span class="eyebrow">{t('How it works', 'كيف يعمل')}</span>
          <h1>
            {t('Real agents,', 'وكلاء حقيقيون،')} <span class="grad-text">{t('a real Linux,', 'وLinux حقيقية،')}</span> {t('a native app', 'وتطبيق أصلي')}
          </h1>
          <p class="lead">
            {t(
              'AntiGem doesn’t scrape terminal text. It runs each agent’s official CLI and talks to it in its own structured protocol, so every reply, approval and file change becomes proper app UI.',
              'لا يستخرج AntiGem نص المحطة الطرفية. بل يشغّل واجهة CLI الرسمية لكل وكيل ويتحدث معها ببروتوكولها المنظم الخاص، فتتحول كل استجابة وموافقة وتغيير ملف إلى واجهة تطبيق حقيقية.',
            )}
          </p>
        </div>
      </section>

      <section class="section arch-section">
        <div class="container">
          <div class="arch">
            <For each={layers}>
              {(l, i) => (
                <>
                  <div class="layer" ref={reveal}>
                    <div class="layer-icon">
                      <l.icon />
                    </div>
                    <div class="layer-body">
                      <h3>{l.name}</h3>
                      <p>{l.role}</p>
                      <div class="chips">
                        <For each={l.chips}>{(c) => <span>{c}</span>}</For>
                      </div>
                    </div>
                  </div>
                  {i() < layers.length - 1 && (
                    <div class="link" aria-hidden="true">
                      <span class="wire">
                        <i />
                      </span>
                      <span class="link-label">{links[i()]}</span>
                    </div>
                  )}
                </>
              )}
            </For>
            <aside class="arch-side" ref={reveal}>
              <div class="layer-icon small">
                <Plug />
              </div>
              <div>
                <h3>{t('MCP tools', 'أدوات MCP')}</h3>
                <p>{t('Built-in servers every agent can use: the browser, the terminal, your phone, your notes, themes and plugins.', 'خوادم مدمجة يستطيع كل وكيل استخدامها: المتصفح، والمحطة الطرفية، وهاتفك، وملاحظاتك، والسمات، والإضافات.')}</p>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section class="section alt-section">
        <div class="container two-col">
          <div class="section-head" ref={reveal}>
            <span class="eyebrow">{t('Structured, not scraped', 'منظّم، لا مستخرَج')}</span>
            <h2 class="h2">{t('Each agent, in its own language', 'كل وكيل، بلغته الخاصة')}</h2>
            <p class="lead">
              {t(
                'The bridge speaks every agent’s native protocol. That is how the app can show live thinking, ask you to approve a command, show a subagent’s progress or a diff, and know exactly how many tokens a reply used.',
                'يتحدث الجسر البروتوكول الأصلي لكل وكيل. وهكذا يستطيع التطبيق عرض التفكير المباشر، وطلب موافقتك على أمر، وعرض تقدم وكيل فرعي أو فرق (diff)، ومعرفة عدد الرموز التي استخدمها كل رد بدقة.',
              )}
            </p>
          </div>
          <div class="proto-table" ref={reveal}>
            <table>
              <thead>
                <tr>
                  <th>{t('Agent', 'الوكيل')}</th>
                  <th>{t('What runs', 'ما يعمل')}</th>
                  <th>{t('How the app talks to it', 'كيف يتحدث التطبيق معه')}</th>
                </tr>
              </thead>
              <tbody>
                <For each={protocols}>
                  {(p) => (
                    <tr>
                      <td>
                        <strong>{p.agent}</strong>
                      </td>
                      <td>{p.runs}</td>
                      <td>{p.talk}</td>
                    </tr>
                  )}
                </For>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="section-head center" ref={reveal}>
            <span class="eyebrow">{t('Where agents run', 'أين يعمل الوكلاء')}</span>
            <h2 class="h2">{t('Your phone, or something bigger', 'هاتفك، أو شيء أكبر')}</h2>
            <p class="lead">{t('Switch any time in Settings → Where agents run. Your chats look and work the same everywhere.', 'بدّل في أي وقت من الإعدادات ← أين يعمل الوكلاء. تبدو محادثاتك وتعمل بالطريقة نفسها في كل مكان.')}</p>
          </div>
          <div class="places">
            <For each={places}>
              {(p) => (
                <article class="place" ref={reveal}>
                  <div class="place-top">
                    <div class="layer-icon small">
                      <p.icon />
                    </div>
                    <span class="tag">{p.tag}</span>
                  </div>
                  <h3>{p.title}</h3>
                  <p>{p.text}</p>
                </article>
              )}
            </For>
          </div>
        </div>
      </section>

      <section class="section alt-section">
        <div class="container two-col">
          <div class="section-head sticky-head" ref={reveal}>
            <span class="eyebrow">{t('Life of a prompt', 'رحلة الطلب')}</span>
            <h2 class="h2">{t('What happens when you hit send', 'ما يحدث عند الضغط على إرسال')}</h2>
            <p class="lead">{t('Six steps, a few seconds, all on your phone.', 'ست خطوات، بضع ثوانٍ، كلها على هاتفك.')}</p>
          </div>
          <ol class="timeline">
            <For each={life}>
              {(s, i) => (
                <li ref={reveal}>
                  <span class="dot">{i() + 1}</span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </li>
              )}
            </For>
          </ol>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="section-head center" ref={reveal}>
            <span class="eyebrow">{t('Tools', 'الأدوات')}</span>
            <h2 class="h2">{t('Agents that can use your phone', 'وكلاء يستطيعون استخدام هاتفك')}</h2>
            <p class="lead">{t('Turn on a preset in Settings → MCP Servers and every agent gets the tools.', 'فعّل إعدادًا مسبقًا في الإعدادات ← خوادم MCP ليحصل كل وكيل على الأدوات.')}</p>
          </div>
          <div class="mcp-grid">
            <For each={mcps}>
              {([name, text]) => (
                <div class="mcp" ref={reveal}>
                  <strong>{name}</strong>
                  <span>{text}</span>
                </div>
              )}
            </For>
          </div>
        </div>
      </section>

      <section class="section alt-section">
        <div class="container">
          <div class="section-head center" ref={reveal}>
            <span class="eyebrow">{t('Trust', 'الثقة')}</span>
            <h2 class="h2">{t('Safe by design', 'آمن بالتصميم')}</h2>
          </div>
          <div class="trust">
            <For each={trust}>
              {(item) => (
                <article ref={reveal}>
                  <div class="layer-icon small">
                    <item.icon />
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </article>
              )}
            </For>
          </div>
          <div class="center-link">
            <A class="btn btn-primary" href="/docs/getting-started/installation">
              {t('Install AntiGem', 'ثبّت AntiGem')} <ArrowRight />
            </A>
          </div>
        </div>
      </section>
    </>
  )
}
