import { createEffect, createMemo, createSignal, For, onCleanup, Show, type ParentProps } from 'solid-js'
import { A, useLocation } from '@solidjs/router'
import PanelLeft from 'lucide-solid/icons/panel-left'
import X from 'lucide-solid/icons/x'
import ChevronRight from 'lucide-solid/icons/chevron-right'
import Search from 'lucide-solid/icons/search'
import { pages, sections, pagesAr, sectionsAr } from 'virtual:docs'
import { isReader, stripBase } from '~/lib/site'
import { isAr, t } from '~/lib/i18n'
import { setSearchOpen } from '~/lib/ui'
import '@fontsource-variable/jetbrains-mono'
import '~/styles/docs.css'

export const currentSlug = (pathname: string) => stripBase(pathname).replace(/^\/docs\/?/, '').replace(/\/$/, '')

export default function DocsLayout(props: ParentProps) {
  const location = useLocation()
  const reading = () => isReader(location.pathname, location.search)
  const allPages = () => (isAr ? pagesAr : pages)
  const allSections = () => (isAr ? sectionsAr : sections)
  let side!: HTMLElement
  let trigger!: HTMLButtonElement
  const [drawer, setDrawer] = createSignal(false)
  const slug = () => currentSlug(location.pathname)
  const page = createMemo(() => allPages().find((p) => p.slug === slug()))
  const section = () => allSections().find((s) => s.slug === page()?.section)

  createEffect(() => {
    location.pathname
    setDrawer(false)
  })
  createEffect(() => {
    if (!drawer()) return
    side.querySelector<HTMLButtonElement>('.docs-side-head button')?.focus({ preventScroll: true })
    const prev = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setDrawer(false)
    document.addEventListener('keydown', esc)
    onCleanup(() => {
      document.documentElement.style.overflow = prev
      trigger?.focus({ preventScroll: true })
      document.removeEventListener('keydown', esc)
    })
  })

  return (
    <div class="docs container">
      <Show when={!reading()}>
        <div class="docs-bar">
          <button ref={trigger} class="docs-bar-btn" aria-expanded={drawer()} aria-controls="docs-nav" onClick={() => setDrawer(true)} aria-label={t('Open the docs menu', 'افتح قائمة الوثائق')}>
            <PanelLeft />
            {t('Menu', 'القائمة')}
          </button>
          <div class="docs-bar-crumb">
            <Show when={section()?.title}>
              <span>{section()!.title}</span>
              <ChevronRight />
            </Show>
            <strong>{page()?.label ?? t('Docs', 'الوثائق')}</strong>
          </div>
        </div>

        <div class="docs-scrim" classList={{ open: drawer() }} onClick={() => setDrawer(false)} />
        <aside ref={side} id="docs-nav" class="docs-side" classList={{ open: drawer() }} aria-label={t('Docs', 'الوثائق')}>
          <div class="docs-side-head">
            <strong>{t('Documentation', 'الوثائق')}</strong>
            <button class="icon-btn" onClick={() => setDrawer(false)} aria-label={t('Close the docs menu', 'إغلاق قائمة الوثائق')}>
              <X />
            </button>
          </div>
          <button class="docs-search" onClick={() => { setDrawer(false); setSearchOpen(true) }}>
            <Search /> {t('Search', 'بحث')}
            <kbd>/</kbd>
          </button>
          <nav>
            <For each={allSections()}>
              {(s) => {
                const articles = allPages().filter(p => p.section === s.slug)
                return (
                  <details class="docs-group" open={s.slug === section()?.slug}>
                    <summary class="docs-group-title"><ChevronRight />{s.title}</summary>
                    <ul>
                      <For each={articles}>
                        {(p, i) => (
                          <li>
                            <Show when={p.topic && p.topic !== articles[i() - 1]?.topic}>
                              <div class="docs-topic">{p.topic}</div>
                            </Show>
                            <A href={`/docs/${p.slug}/`} end onClick={() => setDrawer(false)}>
                              {p.label}
                              <Show when={p.draft}>
                                <span class="draft-dot" title={t('Draft', 'مسودة')} />
                              </Show>
                            </A>
                          </li>
                        )}
                      </For>
                    </ul>
                  </details>
                )
              }}
            </For>
          </nav>
        </aside>

      </Show>
      <div class="docs-main">{props.children}</div>
    </div>
  )
}
