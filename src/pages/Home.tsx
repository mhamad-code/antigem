import { createSignal, For, Index, onMount, Show, type Component } from 'solid-js'
import { A } from '@solidjs/router'
import ArrowRight from 'lucide-solid/icons/arrow-right'
import Download from 'lucide-solid/icons/download'
import BookOpen from 'lucide-solid/icons/book-open'
import Orbit from 'lucide-solid/icons/orbit'
import Asterisk from 'lucide-solid/icons/asterisk'
import Braces from 'lucide-solid/icons/braces'
import Hexagon from 'lucide-solid/icons/hexagon'
import Waves from 'lucide-solid/icons/waves-horizontal'
import History from 'lucide-solid/icons/rotate-ccw-clock'
import Bot from 'lucide-solid/icons/bot'
import MessageSquareText from 'lucide-solid/icons/message-square-text'
import SquareTerminal from 'lucide-solid/icons/square-terminal'
import CodeXml from 'lucide-solid/icons/code-xml'
import Globe from 'lucide-solid/icons/globe'
import AudioLines from 'lucide-solid/icons/audio-lines'
import Check from 'lucide-solid/icons/check'
import Layers from 'lucide-solid/icons/layers'
import Plug from 'lucide-solid/icons/plug'
import MonitorSmartphone from 'lucide-solid/icons/monitor-smartphone'
import Server from 'lucide-solid/icons/server'
import Hammer from 'lucide-solid/icons/hammer'
import Puzzle from 'lucide-solid/icons/puzzle'
import Network from 'lucide-solid/icons/network'
import Users from 'lucide-solid/icons/users'
import PawPrint from 'lucide-solid/icons/paw-print'
import LockKeyhole from 'lucide-solid/icons/lock-keyhole'
import AppWindow from 'lucide-solid/icons/app-window'
import Cpu from 'lucide-solid/icons/cpu'
import LayoutGrid from 'lucide-solid/icons/layout-grid'
import Languages from 'lucide-solid/icons/languages'
import Radar from 'lucide-solid/icons/radar'
import MousePointerClick from 'lucide-solid/icons/mouse-pointer-click'
import Bug from 'lucide-solid/icons/bug'
import Palette from 'lucide-solid/icons/palette'
import PanelsTopLeft from 'lucide-solid/icons/panels-top-left'
import MessageCircle from 'lucide-solid/icons/message-square'
import Archive from 'lucide-solid/icons/archive'
import Cloud from 'lucide-solid/icons/cloud'
import Mic from 'lucide-solid/icons/mic'
import ShieldCheck from 'lucide-solid/icons/shield-check'
import Play from 'lucide-solid/icons/play'
import { Discord, GitHub, WhatsApp } from '~/components/Brand'
import { reveal, useTitle } from '~/lib/reveal'
import { shotSet, shotSrc, SHOT_H, SHOT_W } from '~/lib/screens'
import { site } from '~/lib/site'
import { themes } from '~/lib/theme'
import { t } from '~/lib/i18n'
import { loadVersion, newestRelease, type VersionInfo } from '~/lib/version'
import '~/styles/home.css'

/** A framed phone screenshot (the image already includes the phone). */
const Phone = (p: { name: string; alt: string; class?: string; eager?: boolean; sizes?: string }) => (
  <img
    class={p.class}
    src={shotSrc(p.name)}
    srcset={shotSet(p.name)}
    sizes={p.sizes ?? '(max-width: 600px) 64vw, 320px'}
    width={SHOT_W}
    height={SHOT_H}
    alt={p.alt}
    loading={p.eager ? 'eager' : 'lazy'}
    decoding="async"
    fetchpriority={p.eager ? 'high' : 'auto'}
  />
)

export default function Home() {
  useTitle(t(
    'AntiGem · AI coding agents, a Linux terminal and an IDE on your Android phone',
    'AntiGem · وكلاء ذكاء اصطناعي لكتابة الشيفرة، ومحطة Linux طرفية، وبيئة تطوير على هاتف Android',
  ))
  return (
    <>
      <Hero />
      <Agents />
      <Tour />
      <Bento />
      <Flow />
      <GetStarted />
      <Community />
    </>
  )
}

/* ------------------------------------------------------------------ Hero */

function Hero() {
  // The badge shows the newest release: the beta only when it is newer (higher version_code) than the stable one.
  // Until it loads, it just says "What's new".
  const [version, setVersion] = createSignal<VersionInfo>()
  onMount(() => loadVersion().then(setVersion))
  const newest = () => newestRelease(version())
  return (
    <section class="hero">
      <div class="hero-bg" aria-hidden="true" />
      <div class="hero-grid" aria-hidden="true" />
      <div class="container hero-copy">
        <a class="pill" href={site.releases} target="_blank" rel="noopener">
          <span class="pill-tag">{t('New', 'جديد')}</span>
          <span>{newest() ? t(`v${newest()} is out`, `الإصدار v${newest()} متوفر`) : t('See what’s new', 'اكتشف الجديد')}</span>
          <ArrowRight />
        </a>
        <h1>
          {t('Code with AI agents,', 'اكتب الشيفرة مع وكلاء الذكاء الاصطناعي،')} <span class="grad-text">{t('right on your phone.', 'على هاتفك مباشرة.')}</span>
        </h1>
        <p class="lead">
          {t(
            'AntiGem runs Antigravity, Claude Code, OpenCode, Codex and DeepSeek Harness on Android, with a real Linux terminal, a code editor and a browser the agent can drive. No root, and no PC needed.',
            'يشغّل AntiGem كلا من Antigravity وClaude Code وOpenCode وCodex وDeepSeek Harness على Android، مع محطة Linux طرفية حقيقية، ومحرر شيفرة، ومتصفح يستطيع الوكيل التحكم فيه. بلا root وبلا حاجة إلى حاسوب.',
          )}
        </p>
        <div class="hero-cta">
          <a class="btn btn-primary btn-lg" href={site.releases} target="_blank" rel="noopener">
            <Download /> {t('Download the APK', 'نزّل APK')}
          </a>
          <A class="btn btn-ghost btn-lg" href="/docs">
            <BookOpen /> {t('Read the docs', 'اقرأ الوثائق')}
          </A>
        </div>
        <ul class="hero-meta">
          <li>
            <Check /> {t('Free and open source', 'مجاني ومفتوح المصدر')}
          </li>
          <li>
            <Check /> {site.minAndroid}
          </li>
          <Show when={version()?.version_name}>
            <li>
              <Check /> {t(`Stable v${version()!.version_name}`, `الإصدار المستقر v${version()!.version_name}`)}
            </li>
          </Show>
        </ul>
      </div>
      <div class="hero-stage" aria-label={t('AntiGem screenshots', 'لقطات شاشة AntiGem')}>
        <div class="seam" aria-hidden="true" />
        <Phone class="hero-phone side left" name="code_editor" alt={t("AntiGem's code editor", 'محرر الشيفرة في AntiGem')} eager sizes="(max-width: 600px) 48vw, 280px" />
        <Phone class="hero-phone side right" name="terminal_fastfetch" alt={t("AntiGem's Linux terminal", 'محطة Linux الطرفية في AntiGem')} eager sizes="(max-width: 600px) 48vw, 280px" />
        <Phone class="hero-phone center" name="chat_agent_working" alt={t("Claude Code writing a weather app in AntiGem's chat", 'Claude Code يكتب تطبيق طقس في محادثة AntiGem')} eager sizes="(max-width: 600px) 62vw, 330px" />
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------- Agents */

const agents: { name: string; by: string; icon: Component<{ class?: string }>; tone: string; text: string; tags: string[] }[] = [
  {
    name: 'Antigravity',
    by: 'Google · agy CLI',
    icon: Orbit,
    tone: 'a',
    text: t(
      'Gemini and Claude models on your Google plan, with live quota, security presets and cloud agents.',
      'نماذج Gemini وClaude في خطة Google الخاصة بك، مع الحصة المباشرة وإعدادات الأمان المسبقة والوكلاء السحابيين.',
    ),
    tags: [t('Google sign-in', 'تسجيل الدخول بـ Google'), t('Cloud agents', 'وكلاء سحابيون')],
  },
  {
    name: 'Claude Code',
    by: 'Anthropic · claude CLI',
    icon: Asterisk,
    tone: 'b',
    text: t(
      'Your Claude subscription or Console account, or OpenRouter, Kimi, DeepSeek and GLM with your own key.',
      'اشتراك Claude أو حساب Console، أو OpenRouter وKimi وDeepSeek وGLM بمفتاحك الخاص.',
    ),
    tags: [t('Plan usage', 'استخدام الخطة'), t('Plugins & MCP', 'الإضافات وMCP')],
  },
  {
    name: 'OpenCode',
    by: t('Open source', 'مفتوح المصدر'),
    icon: Braces,
    tone: 'c',
    text: t(
      '200+ providers with your own keys, local models with Ollama or LM Studio, and free models with no account.',
      'أكثر من 200 موفر بمفاتيحك الخاصة، ونماذج محلية مع Ollama أو LM Studio، ونماذج مجانية بلا حساب.',
    ),
    tags: [t('200+ providers', '+200 موفر'), t('Free models', 'نماذج مجانية')],
  },
  {
    name: 'Codex',
    by: 'OpenAI · codex CLI',
    icon: Hexagon,
    tone: 'd',
    text: t(
      'Sign in with ChatGPT. Plan mode, /review of your changes, and messages queued while it works.',
      'سجّل الدخول بحساب ChatGPT. وضع التخطيط، و/review لتغييراتك، ورسائل تُصطف أثناء عمله.',
    ),
    tags: [t('ChatGPT sign-in', 'تسجيل الدخول بـ ChatGPT'), t('Plan mode', 'وضع التخطيط')],
  },
  {
    name: 'DeepSeek Harness',
    by: 'DeepSeek · dsh',
    icon: Waves,
    tone: 'e',
    text: t(
      'DeepSeek, OpenRouter, OpenAI, Anthropic, Google or your own endpoint, with your key. Plan mode, subagents, skills and plugins.',
      'DeepSeek أو OpenRouter أو OpenAI أو Anthropic أو Google أو نقطة نهاية خاصة بك، بمفتاحك. وضع التخطيط ووكلاء فرعيون ومهارات وإضافات.',
    ),
    tags: [t('24 providers', '24 موفرًا'), t('Your own endpoints', 'نقاط نهاية خاصة بك')],
  },
]

const stats = [
  { n: '5', l: t('coding agents', 'وكلاء برمجة') },
  { n: '200+', l: t('model providers', 'موفرو نماذج') },
  { n: '14', l: t('built-in MCP servers', 'خادم MCP مدمج') },
  { n: '0', l: t('root or proot needed', 'حاجة إلى root أو proot') },
]

function Agents() {
  return (
    <section class="section agents" id="agents">
      <div class="container">
        <div class="section-head center" ref={reveal}>
          <span class="eyebrow">{t('The agents', 'الوكلاء')}</span>
          <h2 class="h2">{t('Five real agents. Not wrappers.', 'خمسة وكلاء حقيقيون. لا أغلفة.')}</h2>
          <p class="lead">
            {t(
              "Each agent is its own official CLI, running in the app's Linux environment. AntiGem reads their structured output, so replies, approvals, questions, subagents and diffs show up as a proper chat, not terminal text.",
              'كل وكيل هو واجهة CLI الرسمية الخاصة به، تعمل داخل بيئة Linux في التطبيق. يقرأ AntiGem مخرجاتها المنظمة، فتظهر الردود والموافقات والأسئلة والوكلاء الفرعيون والفروقات كمحادثة حقيقية، لا كنص محطة طرفية.',
            )}
          </p>
        </div>
        <div class="agent-grid">
          <For each={agents}>
            {(a) => (
              <article class={`agent-card tone-${a.tone}`} ref={reveal}>
                <div class="agent-icon">
                  <a.icon />
                </div>
                <h3>{a.name}</h3>
                <div class="agent-by">{a.by}</div>
                <p>{a.text}</p>
                <div class="agent-tags">
                  <For each={a.tags}>{(tag) => <span>{tag}</span>}</For>
                </div>
              </article>
            )}
          </For>
        </div>
        <dl class="stats" ref={reveal}>
          <For each={stats}>
            {(s) => (
              <div>
                <dt class="grad-text">{s.n}</dt>
                <dd>{s.l}</dd>
              </div>
            )}
          </For>
        </dl>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ Tour */

const tour = [
  {
    id: 'agents',
    label: t('Agents', 'الوكلاء'),
    icon: Bot,
    shot: 'agent_picker',
    title: t('Pick the right agent for every chat', 'اختر الوكيل المناسب لكل محادثة'),
    text: t('Turn on any mix of Antigravity, Claude Code, OpenCode, Codex and DeepSeek Harness, then choose one when you start a chat.', 'فعّل أي مزيج من Antigravity وClaude Code وOpenCode وCodex وDeepSeek Harness، ثم اختر واحدًا عند بدء محادثة.'),
    points: [
      t('Models from every agent in one picker', 'نماذج كل الوكلاء في منتقٍ واحد'),
      t('5-hour and weekly plan limits at a glance', 'حدود الخطة كل 5 ساعات والأسبوعية بنظرة واحدة'),
      t('Switch model, effort and thinking mid chat', 'بدّل النموذج والجهد والتفكير أثناء المحادثة'),
    ],
  },
  {
    id: 'chat',
    label: t('Chat', 'الدردشة'),
    icon: MessageSquareText,
    shot: 'chat_agent_working',
    title: t('Watch it think, plan and build', 'شاهده يفكر ويخطط ويبني'),
    text: t('Live replies with collapsible thinking, to-do lists, tool cards and file diffs, all as native UI.', 'ردود مباشرة مع تفكير قابل للطي، وقوائم مهام، وبطاقات أدوات، وفروقات ملفات، كلها كواجهة أصلية.'),
    points: [
      t('Approve commands and plans inside the chat', 'وافق على الأوامر والخطط داخل المحادثة'),
      t('Attach images and files, or dictate', 'أرفق صورًا وملفات، أو أمِل صوتيًا'),
      t('Fork, rename, share and export chats', 'انسخ المحادثة وأعد تسميتها وشاركها وصدّرها'),
    ],
  },
  {
    id: 'terminal',
    label: t('Terminal', 'المحطة الطرفية'),
    icon: SquareTerminal,
    shot: 'terminal_fastfetch',
    title: t('A real Linux terminal', 'محطة Linux طرفية حقيقية'),
    text: t('A full Linux environment with apt, bash, Python, Node.js, Git and Go. No root, and no proot slowdown.', 'بيئة Linux كاملة مع apt وbash وPython وNode.js وGit وGo. بلا root وبلا بطء proot.'),
    points: [
      t('Several sessions, themes and quick keys', 'عدة جلسات وسمات ومفاتيح سريعة'),
      t('Keeps builds and servers running in the background', 'تُبقي عمليات البناء والخوادم تعمل في الخلفية'),
      t('ADB over Wireless debugging and an X11 desktop', 'ADB عبر التصحيح اللاسلكي وسطح مكتب X11'),
    ],
  },
  {
    id: 'editor',
    label: t('Editor', 'المحرر'),
    icon: CodeXml,
    shot: 'code_editor',
    title: t('An editor made for touch', 'محرر مصمم للمس'),
    text: t('Tabs, syntax highlighting for every common language, find and replace, and a file explorer.', 'تبويبات، وتلوين لغوي لكل اللغات الشائعة، وبحث واستبدال، ومستكشف ملفات.'),
    points: [
      t('Run commands from a terminal sheet', 'شغّل الأوامر من لوحة طرفية'),
      t('Git: clone, diff, commit, pull and push', 'Git: استنساخ وفرق (diff) وحفظ والتقاط ودفع'),
      t('Sign in to GitHub and browse your repos', 'سجّل الدخول إلى GitHub وتصفح مستودعاتك'),
    ],
  },
  {
    id: 'browser',
    label: t('Browser', 'المتصفح'),
    icon: Globe,
    shot: 'browser_live_preview',
    title: t('Preview it. Let the agent click around.', 'عاينه. ودع الوكيل ينقر ويتجول.'),
    text: t('The built-in browser shows your local dev server, and the Browser MCP lets the agent use it like you would.', 'يعرض المتصفح المدمج خادم التطوير المحلي لديك، ويتيح MCP الخاص بالمتصفح للوكيل استخدامه كما تستخدمه أنت.'),
    points: [
      t('Desktop and mobile modes', 'وضعا الحاسوب والجوال'),
      t('Eruda DevTools built in', 'أدوات Eruda للمطورين مدمجة'),
      t('Screenshots, console logs and DOM for the agent', 'لقطات شاشة وسجلات وحدة التحكم وDOM للوكيل'),
    ],
  },
  {
    id: 'jarvis',
    label: 'Jarvis',
    icon: AudioLines,
    shot: 'jarvis_settings',
    title: t('The whole app, by voice', 'التطبيق كله، بالصوت'),
    text: t('Jarvis drives AntiGem hands-free on top of any agent: open projects, start tasks, answer approvals.', 'يشغّل Jarvis تطبيق AntiGem دون استخدام اليدين فوق أي وكيل: افتح المشاريع، وابدأ المهام، وأجب على الموافقات.'),
    points: [
      t('Hand over big jobs, get told when they finish', 'سلّمه المهام الكبيرة وأخبرك عند انتهائها'),
      t('Wake phrase, headset button or Quick Settings tile', 'عبارة تنبيه أو زر السماعة أو بلاطة الإعدادات السريعة'),
      t('Device or online voices, your own phrases', 'أصوات الجهاز أو أصوات عبر الإنترنت، وعباراتك الخاصة'),
    ],
  },
]

function Tour() {
  const [active, setActive] = createSignal(0)
  // Only screenshots that were opened once are loaded.
  const [opened, setOpened] = createSignal<Set<number>>(new Set([0]))
  const select = (i: number) => {
    setActive(i)
    if (!opened().has(i)) setOpened(new Set([...opened(), i]))
  }
  const item = () => tour[active()]

  return (
    <section class="section tour-section lazy-section" id="tour">
      <div class="container">
        <div class="section-head" ref={reveal}>
          <span class="eyebrow">{t('Showcase', 'معرض الصور')}</span>
          <h2 class="h2">{t('A whole studio, in one app', 'استوديو كامل، في تطبيق واحد')}</h2>
          <p class="lead">{t('Chat, terminal, editor and browser share one workspace, so the agent can write the code, run it and show you the result.', 'تتشارك الدردشة والمحطة الطرفية والمحرر والمتصفح مساحة عمل واحدة، فيستطيع الوكيل كتابة الشيفرة وتشغيلها وعرض النتيجة عليك.')}</p>
        </div>
        <div class="tour" ref={reveal}>
          <div class="tour-tabs" role="tablist" aria-label={t('Features', 'الميزات')}>
            <Index each={tour}>
              {(tab, i) => (
                <button role="tab" id={`tab-${tab().id}`} aria-selected={active() === i} aria-controls="tour-panel" classList={{ active: active() === i }} onClick={() => select(i)}>
                  {(() => {
                    const Icon = tab().icon
                    return <Icon />
                  })()}
                  {tab().label}
                </button>
              )}
            </Index>
          </div>
          <div class="tour-stage">
            <div class="tour-glow" aria-hidden="true" />
            <Index each={tour}>
              {(tab, i) => (
                <Show when={opened().has(i)}>
                  <Phone class={active() === i ? 'tour-phone active' : 'tour-phone'} name={tab().shot} alt={tab().title} sizes="(max-width: 600px) 64vw, 300px" eager={active() === i} />
                </Show>
              )}
            </Index>
          </div>
          <div class="tour-panel" id="tour-panel" role="tabpanel" aria-labelledby={`tab-${item().id}`}>
            <Show when={item()} keyed>
              {(it) => (
                <div class="tour-copy">
                  <h3>{it.title}</h3>
                  <p>{it.text}</p>
                  <ul>
                    <For each={it.points}>
                      {(p) => (
                        <li>
                          <Check /> {p}
                        </li>
                      )}
                    </For>
                  </ul>
                </div>
              )}
            </Show>
            <A href="/showcase" class="link-arrow">
              {t('See every screen', 'شاهد كل الشاشات')} <ArrowRight />
            </A>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ----------------------------------------------------------------- Bento */

const providers = ['OpenRouter', 'Ollama', 'LM Studio', 'DeepSeek', 'Kimi', 'Z.ai GLM', 'GitHub Copilot', 'xAI', 'vLLM', 'LiteLLM', 'OpenCode Zen', 'Any OpenAI API']
const mcps = [
  t('Browser', 'المتصفح'),
  t('Terminal', 'المحطة الطرفية'),
  'Android',
  t('Notes & To-dos', 'الملاحظات والمهام'),
  t('Theme', 'السمة'),
  'Jarvis',
  t('Language', 'اللغة'),
  t('Network Interceptor', 'معترض الشبكة'),
  t('Pets', 'الحيوانات الأليفة'),
  'Stitch',
  'REA',
  t('Plugin Developer', 'مطوّر الإضافات'),
  t('Mini App Developer', 'مطوّر التطبيقات المصغرة'),
  t('Custom Plugin', 'إضافة مخصصة'),
]

const small: { icon: Component; title: string; text: string; href?: string; badge?: string }[] = [
  { icon: Server, title: 'Ubuntu chroot', text: t('Rooted? Run the agents in a real Ubuntu with apt, glibc and sudo, at full speed.', 'هل لديك صلاحيات root؟ شغّل الوكلاء في Ubuntu حقيقية مع apt وglibc وsudo، بكامل السرعة.') },
  { icon: Hammer, title: t('Build Android apps', 'ابنِ تطبيقات Android'), text: t('Kotlin / Compose, Flutter and React Native, built on the phone itself.', 'Kotlin / Compose وFlutter وReact Native، تُبنى على الهاتف نفسه.') },
  { icon: Puzzle, title: t('Plugins', 'الإضافات'), text: t('Add MCP tools with a manifest and a JS worker. Chrome extension APIs work too.', 'أضف أدوات MCP بملف وصف وعامل JS. وواجهات إضافة Chrome تعمل أيضًا.') },
  { icon: Bug, title: t('Reverse engineering', 'الهندسة العكسية'), text: t('REA lets agents unpack and decompile APKs, Flutter, React Native and native code.', 'يتيح REA للوكلاء فك حزم APK وتفكيك Flutter وReact Native والشيفرة الأصلية.') },
  { icon: PanelsTopLeft, title: t('Linux desktop', 'سطح مكتب Linux'), text: t('Run an XFCE or LXQt desktop and Linux GUI apps through Termux:X11.', 'شغّل سطح مكتب XFCE أو LXQt وتطبيقات Linux الرسومية عبر Termux:X11.') },
  { icon: MessageCircle, title: t('Floating bubble', 'فقاعة عائمة'), text: t('Chat with your agent, and keep notes, on top of any other app.', 'تحدث مع وكيلك، واحتفظ بالملاحظات، فوق أي تطبيق آخر.') },
  { icon: Archive, title: t('Backups', 'النسخ الاحتياطية'), text: t('Back up the Linux environment, projects and chats, and restore them on a new phone.', 'انسخ بيئة Linux والمشاريع والمحادثات احتياطيًا، واستعدها على هاتف جديد.') },
  { icon: Cloud, title: t('Cloud agents', 'وكلاء سحابيون'), text: t('Run Antigravity chats on a Google cloud machine instead of the phone.', 'شغّل محادثات Antigravity على جهاز Google السحابي بدل الهاتف.') },
  // newer features, each with its docs page
  { icon: Network, title: t('Network Interceptor', 'معترض الشبكة'), text: t('See what the apps on your phone send and receive, edit and replay requests, and let agents read the traffic.', 'شاهد ما ترسله تطبيقات هاتفك وتستقبله، وعدّل الطلبات وأعد تشغيلها، ودع الوكلاء يقرؤون حركة الشبكة.'), href: '/docs/power-features/network-interceptor' },
  { icon: Users, title: t('Teams', 'الفرق'), text: t('AI members you work with like colleagues: roles, memory, tasks and team chats.', 'أعضاء ذكاء اصطناعي تعمل معهم كزملاء: أدوار وذاكرة ومهام ومحادثات جماعية.'), href: '/docs/power-features/teams' },
  { icon: PawPrint, title: t('Pets', 'الحيوانات الأليفة'), text: t('Gemmy and friends react to your agents, show which chats need you, and live over other apps. More in the Pet Store.', 'يتفاعل Gemmy وأصدقاؤه مع وكلائك، ويظهرون المحادثات التي تحتاجك، ويعيشون فوق التطبيقات الأخرى. المزيد في متجر الحيوانات الأليفة.'), href: '/docs/power-features/pets' },
  { icon: LockKeyhole, title: t('Private Space', 'المساحة الخاصة'), text: t('Passwords, API keys and 2FA codes, encrypted and out of reach of AI agents.', 'كلمات المرور ومفاتيح API ورموز التحقق الثنائي، مشفرة وبعيدة عن متناول وكلاء الذكاء الاصطناعي.'), href: '/docs/power-features/private-space' },
  { icon: AppWindow, title: t('Mini apps', 'التطبيقات المصغرة'), text: t('Small apps that run like real Android apps. Get them from the store, or let an agent build one.', 'تطبيقات صغيرة تعمل كتطبيقات Android حقيقية. احصل عليها من المتجر، أو دع وكيلًا يبني واحدًا.'), href: '/docs/power-features/mini-apps' },
  { icon: Cpu, title: t('On-device models', 'نماذج على الجهاز'), text: t("Chat offline with a model that runs on your phone's GPU. No account, no internet.", 'تحدث دون اتصال مع نموذج يعمل على معالج الرسومات في هاتفك. بلا حساب وبلا إنترنت.'), href: '/docs/power-features/on-device-models' },
  { icon: LayoutGrid, title: t('Home screen', 'الشاشة الرئيسية'), text: t('Widgets for your chats and scripts, any chat as its own icon, and your files in other apps.', 'عناصر واجهة لمحادثاتك وسكربتاتك، وأي محادثة بأيقونتها الخاصة، وملفاتك في تطبيقات أخرى.'), href: '/docs/power-features/home-screen' },
  { icon: Languages, title: t('Your language', 'لغتك'), text: t('Use the app in a language made by the community, or let an agent translate it for you.', 'استخدم التطبيق بلغة يصنعها المجتمع، أو دع وكيلًا يترجمه لك.'), href: '/docs/settings/language' },
  { icon: Radar, title: t('Virtual screen', 'شاشة افتراضية'), badge: t('Beta', 'تجريبي'), text: t('The AI uses apps on a hidden second screen while you keep using your phone.', 'يستخدم الذكاء الاصطناعي تطبيقات على شاشة ثانية مخفية بينما تواصل استخدام هاتفك.'), href: '/docs/power-features/android-automation' },
  { icon: Server, title: t('Run on a server', 'شغّله على خادم'), text: t('Move the agents to your own VPS: they keep working while the phone sleeps.', 'انقل الوكلاء إلى خادم VPS خاص بك: يواصلون العمل بينما ينام الهاتف.'), href: '/docs/power-features/server-mode' },
  { icon: History, title: t('Checkpoints', 'نقاط الحفظ'), text: t('A hidden copy of your project before every message, so you can undo what an agent did.', 'نسخة مخفية من مشروعك قبل كل رسالة، لتتراجع عمّا فعله الوكيل.'), href: '/docs/power-features/project-checkpoints' },
  { icon: MousePointerClick, title: t('Browser automation', 'أتمتة المتصفح'), text: t('Playwright, Puppeteer and other DevTools scripts can drive the built-in browser.', 'تستطيع Playwright وPuppeteer وسكربتات DevTools الأخرى قيادة المتصفح المدمج.'), href: '/docs/using-the-app/browser' },
]

function Bento() {
  return (
    <section class="section bento-section lazy-section">
      <div class="container">
        <div class="section-head center" ref={reveal}>
          <span class="eyebrow">{t('Power features', 'ميزات قوية')}</span>
          <h2 class="h2">{t("There's a lot more in your pocket", 'هناك المزيد بكثير في جيبك')}</h2>
          <p class="lead">{t('Bring your own models, give agents new tools, run a real Ubuntu, or keep working with the agents on your PC.', 'أحضر نماذجك الخاصة، وامنح الوكلاء أدوات جديدة، وشغّل Ubuntu حقيقية، أو واصل العمل مع الوكلاء على حاسوبك.')}</p>
        </div>
        <div class="bento">
          <article class="tile wide" ref={reveal}>
            <div class="tile-icon"><Layers /></div>
            <h3>{t('Bring your own models', 'أحضر نماذجك الخاصة')}</h3>
            <p>{t('OpenCode connects to 200+ providers, Claude Code to any Anthropic-compatible API, and DeepSeek Harness to OpenAI, Anthropic and Gemini-compatible ones. Local and on-device models work too.', 'يتصل OpenCode بأكثر من 200 موفر، ويتصل Claude Code بأي واجهة API متوافقة مع Anthropic، ويتصل DeepSeek Harness بالمتوافقة مع OpenAI وAnthropic وGemini. النماذج المحلية وعلى الجهاز تعمل أيضًا.')}</p>
            <div class="chips">
              <For each={providers}>{(p) => <span>{p}</span>}</For>
            </div>
          </article>
          <article class="tile wide" ref={reveal}>
            <div class="tile-icon"><Plug /></div>
            <h3>{t('14 built-in MCP servers', '14 خادم MCP مدمج')}</h3>
            <p>{t('One tap gives every agent a browser to drive, a terminal, control of your phone, your notes and more.', 'لمسة واحدة تمنح كل وكيل متصفحًا يقوده، ومحطة طرفية، وتحكمًا في هاتفك، وملاحظاتك والمزيد.')}</p>
            <div class="chips">
              <For each={mcps}>{(p) => <span>{p}</span>}</For>
            </div>
          </article>
          <article class="tile wide connect" ref={reveal}>
            <div class="tile-icon"><MonitorSmartphone /></div>
            <h3>{t('Connect to your PC', 'اتصل بحاسوبك')}</h3>
            <p>{t('Pair with AntiGem for VS Code and continue the same chats on your phone. Replies stream live on both.', 'اقترن مع AntiGem لـ VS Code وواصل المحادثات نفسها على هاتفك. تُبث الردود مباشرة على الجهازين.')}</p>
            <div class="pair" aria-hidden="true">
              <div class="pair-device phone-d">
                <span />
              </div>
              <div class="pair-line">
                <i />
                <ShieldCheck />
                <i />
              </div>
              <div class="pair-device laptop-d">
                <span />
              </div>
            </div>
            <div class="pair-note">{t('SSH with its own key · 6-digit code checked with SPAKE2', 'SSH بمفتاح خاص · رمز من 6 أرقام يُتحقق منه بـ SPAKE2')}</div>
          </article>
          <For each={small.slice(0, 2)}>{(s) => <SmallTile {...s} />}</For>
          <For each={small.slice(2, 4)}>{(s) => <SmallTile {...s} />}</For>
          <article class="tile wide themes-tile" ref={reveal}>
            <div class="tile-icon"><Palette /></div>
            <h3>{t('Make it yours', 'اجعله لك')}</h3>
            <p>{t('Light, dark and custom themes, with drawn wallpapers or your own picture, in the app and in the terminal. Ask an agent to design one with the Theme MCP.', 'سمات فاتحة وداكنة ومخصصة، مع خلفيات مرسومة أو صورتك الخاصة، في التطبيق وفي المحطة الطرفية. اطلب من وكيل تصميم سمة بأداة Theme MCP.')}</p>
            <div class="theme-dots">
              <For each={themes}>
                {(theme) => (
                  <span style={{ background: theme.swatch[0] }} title={t(theme.name, theme.nameAr)}>
                    <i style={{ background: theme.swatch[1] }} />
                    <i style={{ background: theme.swatch[2] }} />
                  </span>
                )}
              </For>
            </div>
          </article>
          <For each={small.slice(4)}>{(s) => <SmallTile {...s} />}</For>
        </div>
      </div>
    </section>
  )
}

const SmallTile = (s: { icon: Component; title: string; text: string; href?: string; badge?: string }) => {
  const body = () => (
    <>
      <div class="tile-icon">
        <s.icon />
      </div>
      <div>
        <h3>
          {s.title}
          <Show when={s.badge}>
            <span class="tile-badge">{s.badge}</span>
          </Show>
        </h3>
        <p>{s.text}</p>
      </div>
    </>
  )
  // a tile with a docs page is a link to it
  return s.href ? (
    <A class="tile small tile-link" href={s.href} ref={reveal}>
      {body()}
    </A>
  ) : (
    <article class="tile small" ref={reveal}>
      {body()}
    </article>
  )
}

/* ------------------------------------------------------------------ Flow */

const flow = [
  { icon: Mic, title: t('Ask', 'اطلب'), text: t('Type it, attach a screenshot, or just say it to Jarvis.', 'اكتبه، أو أرفق لقطة شاشة، أو قلّه لـ Jarvis فقط.') },
  { icon: Bot, title: t('The agent works', 'الوكيل يعمل'), text: t('It plans, edits files and runs commands in the Linux environment on your phone.', 'يخطط ويعدّل الملفات ويشغّل الأوامر في بيئة Linux على هاتفك.') },
  { icon: ShieldCheck, title: t('You stay in control', 'تبقى أنت المتحكم'), text: t('Approve commands, answer its questions and review every diff in the chat.', 'وافق على الأوامر، وأجب عن أسئلته، وراجع كل فرق (diff) في المحادثة.') },
  { icon: Play, title: t('See it live', 'شاهده مباشرة'), text: t('Open the result in the built-in browser, or let the agent test it for you.', 'افتح النتيجة في المتصفح المدمج، أو دع الوكيل يجرّبها لك.') },
]

function Flow() {
  return (
    <section class="section flow-section lazy-section">
      <div class="container">
        <div class="section-head center" ref={reveal}>
          <span class="eyebrow">{t('How it works', 'كيف يعمل')}</span>
          <h2 class="h2">{t('From a prompt to a running app', 'من طلب إلى تطبيق يعمل')}</h2>
          <p class="lead">{t('Everything happens on the phone: the agent, the files, the commands and the preview.', 'كل شيء يحدث على الهاتف: الوكيل والملفات والأوامر والمعاينة.')}</p>
        </div>
        <ol class="flow">
          <For each={flow}>
            {(f, i) => (
              <li ref={reveal} style={{ 'transition-delay': `${i() * 70}ms` }}>
                <div class="flow-icon">
                  <f.icon />
                  <span>{i() + 1}</span>
                </div>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </li>
            )}
          </For>
        </ol>
        <div class="center-link" ref={reveal}>
          <A href="/how-it-works" class="link-arrow">
            {t('See how AntiGem works inside', 'شاهد كيف يعمل AntiGem من الداخل')} <ArrowRight />
          </A>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------ Get started */

const steps = [
  { title: t('Download the APK', 'نزّل APK'), text: t('Get the latest AntiGem from GitHub Releases and install it. It is free.', 'احصل على أحدث إصدار من AntiGem من إصدارات GitHub وثبّته. إنه مجاني.') },
  { title: t('Pick your agents', 'اختر وكلاءك'), text: t('Antigravity, Claude Code, OpenCode, Codex, DeepSeek Harness, or any mix. You can change this later.', 'Antigravity أو Claude Code أو OpenCode أو Codex أو DeepSeek Harness، أو أي مزيج. يمكنك تغيير ذلك لاحقًا.') },
  { title: t('Set up Linux', 'أعدّ Linux'), text: t('The full environment (~350 MB) or a minimal one (~33 MB). It installs in the background.', 'البيئة الكاملة (~350 ميجابايت) أو بيئة مصغرة (~33 ميجابايت). تُثبّت في الخلفية.') },
  { title: t('Sign in and ask', 'سجّل الدخول واطلب'), text: t("Sign in to your agent's account or add an API key, then ask for anything.", 'سجّل الدخول إلى حساب وكيلك أو أضف مفتاح API، ثم اطلب أي شيء.') },
]

function GetStarted() {
  return (
    <section class="section start-section lazy-section">
      <div class="container start">
        <div>
          <div class="section-head" ref={reveal}>
            <span class="eyebrow">{t('Get started', 'ابدأ الآن')}</span>
            <h2 class="h2">{t('Up and running in minutes', 'جاهز للعمل خلال دقائق')}</h2>
          </div>
          <ol class="start-steps">
            <For each={steps}>
              {(s, i) => (
                <li ref={reveal}>
                  <span class="num">{i() + 1}</span>
                  <div>
                    <h3>{s.title}</h3>
                    <p>{s.text}</p>
                  </div>
                </li>
              )}
            </For>
          </ol>
          <div class="start-cta" ref={reveal}>
            <a class="btn btn-primary" href={site.releases} target="_blank" rel="noopener">
              <Download /> {t('Download', 'تنزيل')}
            </a>
            <A class="btn btn-ghost" href="/docs/getting-started/installation">
              {t('Step-by-step guide', 'دليل خطوة بخطوة')} <ArrowRight />
            </A>
          </div>
        </div>
        <div class="start-visual" ref={reveal}>
          <div class="start-glow" aria-hidden="true" />
          <Phone name="agent_picker" alt={t('Choosing agents in AntiGem', 'اختيار الوكلاء في AntiGem')} sizes="(max-width: 600px) 64vw, 320px" />
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------- Community */

function Community() {
  return (
    <section class="section community-section lazy-section">
      <div class="container">
        <div class="community" ref={reveal}>
          <div class="community-glow" aria-hidden="true" />
          <h2 class="h2">
            {t('Built in the open,', 'بُني علنًا،')} <span class="grad-text">{t('with its community.', 'مع مجتمعه.')}</span>
          </h2>
          <p class="lead">{t('Get help, share what you build, ask for features and hear about new releases first.', 'احصل على المساعدة، وشارك ما تبنيه، واطلب ميزات، وكن أول من يعرف بالإصدارات الجديدة.')}</p>
          <div class="community-cta">
            <a class="btn btn-primary btn-lg" href={site.discord} target="_blank" rel="noopener">
              <Discord /> {t('Join the Discord', 'انضم إلى Discord')}
            </a>
            <a class="btn btn-ghost btn-lg" href={site.whatsapp} target="_blank" rel="noopener">
              <WhatsApp /> WhatsApp
            </a>
            <a class="btn btn-ghost btn-lg" href={site.repo} target="_blank" rel="noopener">
              <GitHub /> {t('Star on GitHub', 'امنحه نجمة على GitHub')}
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
