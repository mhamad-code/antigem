import { asset } from './site'

// Screenshots in public/screens/<width>/<name>.webp (made from media/screens by `pnpm images`).
// They already include the phone frame and a transparent background.
export const SHOT_W = 1310
export const SHOT_H = 2669

export interface Shot {
  name: string
  title: string
  /** Arabic title and caption, shown when the site language is Arabic. */
  titleAr: string
  caption: string
  captionAr: string
  group: 'agents' | 'build' | 'customize'
}

export const shots: Shot[] = [
  { name: 'agent_picker', title: 'Pick your agent', titleAr: 'اختر وكيلك', caption: 'Pick Antigravity, Claude Code, OpenCode, Codex or DeepSeek Harness for each chat.', captionAr: 'اختر Antigravity أو Claude Code أو OpenCode أو Codex أو DeepSeek Harness لكل محادثة.', group: 'agents' },
  { name: 'chat_agent_working', title: 'Thinking, to-dos and live edits', titleAr: 'التفكير والمهام والتعديلات المباشرة', caption: 'Watch the agent plan, write a to-do list and edit files as it goes.', captionAr: 'شاهد الوكيل يخطط ويكتب قائمة مهام ويعدّل الملفات أثناء عمله.', group: 'agents' },
  { name: 'chat_agent_summary', title: 'Tool cards and token stats', titleAr: 'بطاقات الأدوات وإحصاءات الرموز', caption: 'Every file change and command as a card, with the tokens each reply used.', captionAr: 'كل تغيير في ملف وكل أمر في بطاقة، مع عدد الرموز التي استخدمها كل رد.', group: 'agents' },
  { name: 'model_picker_usage', title: 'Models and plan usage', titleAr: 'النماذج واستخدام الخطة', caption: 'Switch model mid chat and see your 5-hour and weekly limits.', captionAr: 'بدّل النموذج أثناء المحادثة واطّلع على حدودك كل 5 ساعات وأسبوعيًا.', group: 'agents' },
  { name: 'code_editor', title: 'Code editor', titleAr: 'محرر الشيفرة', caption: 'Tabs, syntax highlighting, find and replace, and Git.', captionAr: 'تبويبات وتلوين لغوي وبحث واستبدال وGit.', group: 'build' },
  { name: 'terminal_fastfetch', title: 'Real Linux terminal', titleAr: 'محطة Linux طرفية حقيقية', caption: 'apt, Python, Node.js, Git and Go. No root, no proot.', captionAr: '‏apt وPython وNode.js وGit وGo. بلا root وبلا proot.', group: 'build' },
  { name: 'browser_live_preview', title: 'Live preview', titleAr: 'معاينة مباشرة', caption: 'The built-in browser shows what the agent just built.', captionAr: 'يعرض المتصفح المدمج ما بناه الوكيل للتو.', group: 'build' },
  { name: 'solar_system', title: 'Built from one prompt', titleAr: 'بُني من طلب واحد', caption: 'An animated solar system, written and run on the phone.', captionAr: 'نظام شمسي متحرك، كُتب وشُغّل على الهاتف.', group: 'build' },
  { name: 'themes_light', title: 'Light and dark themes', titleAr: 'سمات فاتحة وداكنة', caption: 'A theme gallery, or make your own.', captionAr: 'معرض سمات، أو اصنع سمتك الخاصة.', group: 'customize' },
  { name: 'settings', title: 'Settings', titleAr: 'الإعدادات', caption: 'Agents, providers, servers, backups and more.', captionAr: 'الوكلاء والموفرون والخوادم والنسخ الاحتياطية والمزيد.', group: 'customize' },
  { name: 'mcp_presets', title: 'One-tap MCP servers', titleAr: 'خوادم MCP بلمسة واحدة', caption: 'Give every agent a browser, a terminal, your phone and more.', captionAr: 'امنح كل وكيل متصفحًا ومحطة طرفية وهاتفك والمزيد.', group: 'customize' },
  { name: 'jarvis_settings', title: 'Jarvis voice assistant', titleAr: 'المساعد الصوتي Jarvis', caption: 'Run the whole app hands-free, by voice.', captionAr: 'شغّل التطبيق كله بالصوت دون استخدام اليدين.', group: 'customize' },
]

export const shotSrc = (name: string, w: 480 | 960 = 480) => asset(`screens/${w}/${name}.webp`)
export const shotSet = (name: string) => `${shotSrc(name, 480)} 480w, ${shotSrc(name, 960)} 960w`
