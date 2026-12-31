import { createEffect, createMemo, createResource, createSignal, For, lazy, on, onCleanup, Show, type Component } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import { A, useLocation, useParams } from '@solidjs/router'
import ArrowLeft from 'lucide-solid/icons/arrow-left'
import ArrowRight from 'lucide-solid/icons/arrow-right'
import Pencil from 'lucide-solid/icons/pencil'
import { pages, sections, pagesAr, sectionsAr } from 'virtual:docs'
import { site, isReader, readerLink, stripBase } from '~/lib/site'
import { isAr, t } from '~/lib/i18n'
import Search from 'lucide-solid/icons/search'
import { openViewer, setSearchOpen } from '~/lib/ui'

interface TocItem {
  id: string
  text: string
  depth: number
}

// Dev only: the pill that shows or hides screenshot placeholders. Not in the production build.
const PlaceholderToggle = import.meta.env.DEV ? lazy(() => import('./PlaceholderToggle')) : undefined

export default function DocPage() {
  const params = useParams()
  const location = useLocation()
  const reading = () => isReader(location.pathname, location.search)
  const allPages = () => (isAr ? pagesAr : pages)
  const allSections = () => (isAr ? sectionsAr : sections)
  const page = createMemo(() => allPages().find((p) => p.slug === (params.slug ?? '').replace(/\/$/, '')))
  const index = () => allPages().findIndex((p) => p === page())
  const start = () => page()?.slug === 'getting-started/introduction'
  const [notice, setNotice] = createSignal('')
  let timer: number | undefined
  onCleanup(() => window.clearTimeout(timer))
  const notify = (message: string) => {
    window.clearTimeout(timer)
    setNotice(message)
    timer = window.setTimeout(() => setNotice(''), 2400)
  }
  const prev = () => allPages()[index() - 1]
  const next = () => allPages()[index() + 1]
  const section = () => allSections().find((s) => s.slug === page()?.section)
  const [mod] = createResource(page, (p) => p.load())
  const [toc, setToc] = createSignal<TocItem[]>([])
  const [activeId, setActiveId] = createSignal('')
  const [phCount, setPhCount] = createSignal(0)
  let article: HTMLElement | undefined
  const docsName = () => t('AntiGem docs', 'وثائق AntiGem')

  createEffect(() => {
    const p = page()
    document.title = p ? `${p.title} · ${docsName()}` : `${t('Not found', 'غير موجود')} · ${docsName()}`
  })

  // Set the destination before the first paint, even on a slow or background WebView.
  const articleBody = (html: string) => reading()
    ? html.replace(/ href="(\/[^"]*)"/g, (attr, path: string) =>
        stripBase(path).startsWith('/docs/') && !/[?&]embed=/.test(path)
          ? ' href="' + readerLink(path) + '"'
          : attr)
    : html

  // Once the page is on screen: build the outline from its headings, and jump to #hash if there is one.
  createEffect(
    on([mod, () => location.hash, reading], ([m, hashValue]) => {
      if (!m || !article) return
      requestAnimationFrame(() => {
        if (!article) return
        const hs = [...article.querySelectorAll<HTMLElement>('h2[id], h3[id]')]
        setToc(hs.map((h) => ({ id: h.id, text: (h.textContent ?? '').replace(/^#/, '').trim(), depth: h.tagName === 'H2' ? 2 : 3 })))
        if (import.meta.env.DEV) setPhCount(article.querySelectorAll('.shot-ph, .shot-ph-inline').length)
        let hash = hashValue.slice(1)
        try { hash = decodeURIComponent(hash) } catch { /* malformed external fragment */ }
        if (hash) {
          const target = document.getElementById(hash)
          const details = target?.closest('details')
          if (details) details.open = true
          target?.scrollIntoView()
        }
        spy()
      })
    }),
  )

  // Highlight the section being read in the outline.
  let raf = 0
  const spy = () => {
    raf = 0
    const items = toc()
    let current = items[0]?.id ?? ''
    for (const item of items) {
      const el = document.getElementById(item.id)
      if (el && el.getBoundingClientRect().top < 140) current = item.id
      else break
    }
    setActiveId(current)
  }
  const onScroll = () => {
    if (!raf) raf = requestAnimationFrame(spy)
  }
  window.addEventListener('scroll', onScroll, { passive: true })
  onCleanup(() => {
    window.removeEventListener('scroll', onScroll)
    cancelAnimationFrame(raf)
  })

  // Copy buttons and tap-to-zoom screenshots inside Markdown pages.
  const onClick = (e: MouseEvent) => {
    const target = e.target as HTMLElement
    const anchor = target.closest<HTMLAnchorElement>('a.anchor')
    if (anchor && !reading() && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
      const link = new URL(anchor.href)
      if (!link.pathname.endsWith('/')) link.pathname += '/'
      const fallback = () => notify(t('Copy the section URL from the address bar', 'انسخ رابط القسم من شريط العنوان'))
      if (navigator.clipboard) navigator.clipboard.writeText(link.href).then(() => notify(t('Section link copied', 'تم نسخ رابط القسم')), fallback)
      else fallback()
      return
    }
    const copy = target.closest<HTMLButtonElement>('button.copy')
    if (copy) {
      const code = copy.closest('.code')?.querySelector('pre')?.innerText ?? ''
      const fallback = () => notify(t('Select the code and copy it manually', 'حدّد الكود وانسخه يدويًا'))
      if (!navigator.clipboard) return fallback()
      navigator.clipboard.writeText(code.replace(/\n$/, '')).then(() => {
        copy.textContent = t('Copied', 'تم النسخ')
        copy.classList.add('done')
        setTimeout(() => {
          copy.textContent = t('Copy', 'نسخ')
          copy.classList.remove('done')
        }, 1600)
      }, fallback)
      return
    }
    const img = target.closest('figure[data-zoom]')?.querySelector('img')
    if (img && article) {
      const all = [...article.querySelectorAll<HTMLImageElement>('figure[data-zoom] img')]
      openViewer(
        all.map((i) => ({
          src: i.srcset ? i.srcset.split(', ').at(-1)!.split(' ')[0] : i.src,
          alt: i.alt,
          caption: i.alt,
        })),
        all.indexOf(img),
      )
    }
  }

  const onKey = (e: KeyboardEvent) => {
    if ((e.key === 'Enter' || e.key === ' ') && (e.target as HTMLElement).matches('figure[data-zoom]')) {
      e.preventDefault()
      ;(e.target as HTMLElement).click()
    }
  }

  return (
    <Show
      when={page()}
      fallback={
        <div class="doc-missing">
          <h1>{t('Page not found', 'الصفحة غير موجودة')}</h1>
          <p class="lead">{t('There is no docs page at this address. Pick one from the menu, or search.', 'لا توجد صفحة وثائق على هذا العنوان. اختر واحدة من القائمة، أو ابحث.')}</p>
        </div>
      }
    >
      {(p) => (
        <div class="doc-wrap" classList={{ "doc-start": start() }}>
          <div class="doc">
            <header class="doc-head">
              <Show when={section()?.title}>
                <span class="eyebrow">{section()!.title}</span>
              </Show>
              <h1>
                {p().title}
                <Show when={p().draft}>
                  <span class="draft-badge">{t('Draft', 'مسودة')}</span>
                </Show>
              </h1>
              <Show when={p().description}>
                <p class="lead">{p().description}</p>
              </Show>
              <Show when={start() && !reading()}>
                <button class="guide-search" onClick={() => setSearchOpen(true)}>
                  <Search aria-hidden="true" /> {t('Search steps, settings and errors', 'ابحث في الخطوات والإعدادات والأخطاء')}
                  <kbd>/</kbd>
                </button>
              </Show>
              <Show when={p().updated}>
                <p class="doc-updated">AntiGem {p().updated} · Android x86_64</p>
              </Show>
            </header>

            <Show when={toc().length > 1 && !start()}>
              <details class="toc-mobile">
                <summary>{t('On this page', 'في هذه الصفحة')}</summary>
                <Toc items={toc()} active={activeId()} />
              </details>
            </Show>

            <Show when={mod()} fallback={<div class="doc-loading" aria-busy="true" />}>
              {(m) =>
                typeof m().default === 'string' ? (
                  <article class="prose" ref={article} innerHTML={articleBody(m().default as string)} onClick={onClick} onKeyDown={onKey} />
                ) : (
                  <article class="prose" ref={article} onClick={onClick} onKeyDown={onKey}>
                    <Dynamic component={m().default as Component} />
                  </article>
                )
              }
            </Show>

            <Show when={!reading()}>
            <footer class="doc-foot">
              <a class="edit-link" href={(isAr ? site.editDocsAr : site.editDocs) + p().path} target="_blank" rel="noopener">
                <Pencil /> {t('Edit this page on GitHub', 'عدّل هذه الصفحة على GitHub')}
              </a>
              <nav class="pager" aria-label={t('Previous and next page', 'الصفحة السابقة والتالية')}>
                <Show when={prev()} fallback={<span />}>
                  {(pp) => (
                    <A class="pager-link" href={`/docs/${pp().slug}`}>
                      <span>
                        {isAr ? <ArrowRight /> : <ArrowLeft />} {t('Previous', 'السابق')}
                      </span>
                      <strong>{pp().label}</strong>
                    </A>
                  )}
                </Show>
                <Show when={next()}>
                  {(np) => (
                    <A class="pager-link next" href={`/docs/${np().slug}`}>
                      <span>
                        {t('Next', 'التالي')} {isAr ? <ArrowLeft /> : <ArrowRight />}
                      </span>
                      <strong>{np().label}</strong>
                    </A>
                  )}
                </Show>
              </nav>
            </footer>
            </Show>
          </div>

          <Show when={!reading()}>
          <aside class="docs-toc" aria-label={t('On this page', 'في هذه الصفحة')}>
            <Show when={toc().length > 1}>
              <div class="docs-toc-title">{t('On this page', 'في هذه الصفحة')}</div>
              <Toc items={toc()} active={activeId()} />
            </Show>
          </aside>
          </Show>

          <div role="status" class="copy-feedback" hidden={!notice()}>{notice()}</div>
          {import.meta.env.DEV && PlaceholderToggle && <PlaceholderToggle count={phCount()} />}
        </div>
      )}
    </Show>
  )
}

const Toc = (p: { items: TocItem[]; active: string }) => (
  <ul class="toc">
    <For each={p.items}>
      {(item) => (
        <li classList={{ sub: item.depth === 3 }}>
          <a href={`#${item.id}`} classList={{ active: p.active === item.id }}>
            {item.text}
          </a>
        </li>
      )}
    </For>
  </ul>
)
