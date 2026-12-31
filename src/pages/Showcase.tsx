import { createMemo, createSignal, For, Show } from 'solid-js'
import Play from 'lucide-solid/icons/play'
import ArrowRight from 'lucide-solid/icons/arrow-right'
import Maximize from 'lucide-solid/icons/maximize-2'
import { reveal, useTitle } from '~/lib/reveal'
import { shots, shotSet, shotSrc, SHOT_H, SHOT_W, type Shot } from '~/lib/screens'
import { asset, site } from '~/lib/site'
import { t } from '~/lib/i18n'
import { openViewer } from '~/lib/ui'
import '~/styles/pages.css'

const filters: { id: 'all' | Shot['group']; label: string }[] = [
  { id: 'all', label: t('All', 'الكل') },
  { id: 'agents', label: t('Agents & chat', 'الوكلاء والدردشة') },
  { id: 'build', label: t('Build & run', 'البناء والتشغيل') },
  { id: 'customize', label: t('Make it yours', 'خصّصه لك') },
]

const story = [
  { shot: 'chat_agent_working', step: t('Ask', 'اطلب'), text: t('One prompt: “build a weather dashboard”. Claude Code plans it and writes the files.', 'طلب واحد: «أنشئ لوحة طقس». يخطط لها Claude Code ويكتب الملفات.') },
  { shot: 'terminal_fastfetch', step: t('Run', 'شغّل'), text: t('It starts a web server in the Linux terminal, right on the phone.', 'يشغّل خادم ويب في محطة Linux الطرفية، على الهاتف مباشرة.') },
  { shot: 'browser_live_preview', step: t('Preview', 'عاين'), text: t('The built-in browser opens the result. No laptop anywhere.', 'يفتح المتصفح المدمج النتيجة. بلا حاسوب محمول على الإطلاق.') },
]

export default function Showcase() {
  useTitle(t('Showcase · AntiGem', 'معرض الصور · AntiGem'))
  const [filter, setFilter] = createSignal<(typeof filters)[number]['id']>('all')
  const [playing, setPlaying] = createSignal(false)
  const list = createMemo(() => (filter() === 'all' ? shots : shots.filter((s) => s.group === filter())))
  const title = (s: Shot) => t(s.title, s.titleAr)
  const caption = (s: Shot) => t(s.caption, s.captionAr)

  const view = (i: number) =>
    openViewer(
      list().map((s) => ({ src: shotSrc(s.name, 960), srcset: shotSet(s.name), alt: title(s), title: title(s), caption: caption(s) })),
      i,
    )

  return (
    <>
      <section class="page-hero">
        <div class="glow" aria-hidden="true" />
        <div class="container">
          <span class="eyebrow">{t('Showcase', 'معرض الصور')}</span>
          <h1>
            {t('See AntiGem', 'شاهد AntiGem')} <span class="grad-text">{t('in action', 'أثناء العمل')}</span>
          </h1>
          <p class="lead">{t('Real screens from a real phone: the agents at work, the tools they use, and the ways to make the app your own.', 'شاشات حقيقية من هاتف حقيقي: الوكلاء أثناء عملهم، والأدوات التي يستخدمونها، وطرق جعل التطبيق خاصًا بك.')}</p>
        </div>
      </section>

      <section class="container video-wrap" ref={reveal}>
        <div class="video-card">
          <Show
            when={playing()}
            fallback={
              <button class="video-poster" onClick={() => setPlaying(true)} aria-label={t('Play the video tour', 'شغّل الجولة المرئية')}>
                <img src={asset('og.webp')} width="1200" height="588" alt={t('AntiGem on five phones: editor, browser, chat, terminal and model picker', 'AntiGem على خمسة هواتف: المحرر والمتصفح والدردشة والمحطة الطرفية ومنتقي النماذج')} />
                <span class="play">
                  <Play />
                </span>
                <span class="video-label">
                  <strong>{t('Full tour on a real phone', 'جولة كاملة على هاتف حقيقي')}</strong>
                  <span>{t('Claude Code builds an animated solar system from one prompt · sped up', 'يبني Claude Code نظامًا شمسيًا متحركًا من طلب واحد · بسرعة مضاعفة')}</span>
                </span>
              </button>
            }
          >
            <video src={site.video} controls autoplay playsinline preload="metadata" />
          </Show>
        </div>
      </section>

      <section class="section story-section">
        <div class="container">
          <div class="section-head center" ref={reveal}>
            <span class="eyebrow">{t('One prompt, start to finish', 'طلب واحد، من البداية إلى النهاية')}</span>
            <h2 class="h2">{t('From an idea to a running app', 'من فكرة إلى تطبيق يعمل')}</h2>
          </div>
          <ol class="story">
            <For each={story}>
              {(s, i) => (
                <li ref={reveal} style={{ 'transition-delay': `${i() * 90}ms` }}>
                  <img src={shotSrc(s.shot)} srcset={shotSet(s.shot)} sizes="(max-width: 760px) 60vw, 280px" width={SHOT_W} height={SHOT_H} alt={s.step} loading="lazy" decoding="async" />
                  <div class="story-text">
                    <span class="story-step">
                      {i() + 1}. {s.step}
                    </span>
                    <p>{s.text}</p>
                  </div>
                </li>
              )}
            </For>
          </ol>
        </div>
      </section>

      <section class="section gallery-section">
        <div class="container">
          <div class="section-head" ref={reveal}>
            <span class="eyebrow">{t('Every screen', 'كل الشاشات')}</span>
            <h2 class="h2">{t('Gallery', 'المعرض')}</h2>
            <p class="lead">{t('Tap any screenshot to see it full size.', 'اضغط على أي لقطة شاشة لرؤيتها بالحجم الكامل.')}</p>
          </div>
          <div class="filters" role="tablist" aria-label={t('Filter screenshots', 'تصفية لقطات الشاشة')}>
            <For each={filters}>
              {(f) => (
                <button role="tab" aria-selected={filter() === f.id} classList={{ active: filter() === f.id }} onClick={() => setFilter(f.id)}>
                  {f.label}
                </button>
              )}
            </For>
          </div>
          <div class="shots">
            <For each={list()}>
              {(s, i) => (
                <figure class="shot-card">
                  <button onClick={() => view(i())} aria-label={`${t('Open', 'افتح')} ${title(s)}`}>
                    <img src={shotSrc(s.name)} srcset={shotSet(s.name)} sizes="(max-width: 600px) 45vw, 260px" width={SHOT_W} height={SHOT_H} alt={title(s)} loading="lazy" decoding="async" />
                    <span class="zoom">
                      <Maximize />
                    </span>
                  </button>
                  <figcaption>
                    <strong>{title(s)}</strong>
                    <span>{caption(s)}</span>
                  </figcaption>
                </figure>
              )}
            </For>
          </div>
          <div class="center-link">
            <a class="link-arrow" href={site.releases} target="_blank" rel="noopener">
              {t('Try it yourself: download AntiGem', 'جرّبه بنفسك: نزّل AntiGem')} <ArrowRight />
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
