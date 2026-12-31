import { createMemo, createSignal, For, onMount, onCleanup, Show } from 'solid-js'
import { Portal } from 'solid-js/web'
import { useLocation, useNavigate } from '@solidjs/router'
import SearchIcon from 'lucide-solid/icons/search'
import FileText from 'lucide-solid/icons/file-text'
import Hash from 'lucide-solid/icons/hash'
import { findHelp, loadHelpText } from '~/lib/helpSearch'
import { t } from '~/lib/i18n'
import { isReader, readerLink } from '~/lib/site'
import { setSearchOpen } from '~/lib/ui'

type Hit = ReturnType<typeof findHelp>[number]

function mark(text: string, q: string) {
  const i = q ? text.toLowerCase().indexOf(q) : -1
  if (i < 0) return text
  return (
    <>
      {text.slice(0, i)}
      <mark>{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  )
}

export default function Search() {
  const [q, setQ] = createSignal('')
  const [active, setActive] = createSignal(0)
  const navigate = useNavigate()
  const [textStatus, setTextStatus] = createSignal<'loading' | 'ready' | 'failed'>('loading')
  let input!: HTMLInputElement
  let list!: HTMLDivElement

  const location = useLocation()
  const dest = (href: string) => isReader(location.pathname, location.search) ? readerLink(href) : href
  onMount(() => {
    const last = document.activeElement
    const overflow = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    input.focus()
    loadHelpText().then(() => setTextStatus('ready'), () => setTextStatus('failed'))
    onCleanup(() => {
      document.documentElement.style.overflow = overflow
      if (last instanceof HTMLElement) last.focus({ preventScroll: true })
    })
  })
  const results = createMemo(() => {
    textStatus()
    return findHelp(q())
  })

  const close = () => setSearchOpen(false)
  const open = (hit: Hit | undefined) => {
    if (!hit) return
    close()
    navigate(dest(hit.href))
  }
  const move = (d: number) => {
    const n = results().length
    if (!n) return
    setActive((active() + d + n) % n)
    list.querySelector<HTMLElement>(`[data-i="${active()}"]`)?.scrollIntoView({ block: 'nearest' })
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.isComposing) return
    if (e.key === 'ArrowDown') (e.preventDefault(), move(1))
    else if (e.key === 'ArrowUp') (e.preventDefault(), move(-1))
    else if (e.key === 'Enter') (e.preventDefault(), open(results()[active()]))
    else if (e.key === 'Escape') close()
  }

  return (
    <Portal>
      <div class="search-overlay" onClick={(e) => e.target === e.currentTarget && close()}>
        <div class="search-box" role="dialog" aria-modal="true" aria-label={t('Search the docs', 'ابحث في الوثائق')}>
          <div class="search-input">
            <SearchIcon />
            <input
              ref={input}
              value={q()}
              placeholder={t('Search steps, settings and errors', 'ابحث في الخطوات والإعدادات والأخطاء')}
              aria-label={t('Search the docs', 'ابحث في الوثائق')}
              role="combobox"
              aria-autocomplete="list"
              aria-controls="help-results"
              aria-expanded="true"
              aria-activedescendant={results().length ? 'help-hit-' + active() : undefined}
              autocomplete="off"
              spellcheck={false}
              onInput={(e) => (setQ(e.currentTarget.value), setActive(0), list.scrollTop = 0)}
              onKeyDown={onKey}
            />
            <button class="icon-btn" aria-label={t('Close search', 'إغلاق البحث')} onClick={close}>✕</button>
          </div>
          <div class="search-results" ref={list} id="help-results" role="listbox" aria-label={t('Matching guides', 'الأدلة المطابقة')}>
            <Show when={textStatus() === 'failed'}>
              <div class="search-group">{t('Showing titles and headings only', 'عرض العناوين والمقدّمات فقط')}</div>
            </Show>
            <Show when={results().length} fallback={<div class="search-empty">{textStatus() === 'loading' ? t('Searching the full guides…', 'جارٍ البحث في الأدلة الكاملة…') : t('No results. Try a button name, an error code or fewer words.', 'لا توجد نتائج. جرّب اسم زر أو رمز خطأ أو كلمات أقل.')}</div>}>
              <Show when={!q().trim()}>
                <div class="search-group">{t('Pages', 'الصفحات')}</div>
              </Show>
              <For each={results()}>
                {(hit, i) => (
                  <a
                    class="search-item"
                    classList={{ active: active() === i() }}
                    data-i={i()}
                    id={'help-hit-' + i()}
                    role="option"
                    tabindex="-1"
                    aria-selected={active() === i()}
                    href={import.meta.env.BASE_URL + dest(hit.href).slice(1)}
                    onMouseMove={() => setActive(i())}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey) return
                      e.preventDefault()
                      open(hit)
                    }}
                  >
                    {hit.kind === 'page' ? <FileText /> : <Hash />}
                    <div>
                      <div class="t">{mark(hit.title, q().trim().toLowerCase())}</div>
                      <div class="d">{mark(hit.detail, q().trim().toLowerCase())}</div>
                    </div>
                  </a>
                )}
              </For>
            </Show>
          </div>
          <div class="search-foot">
            <span><kbd>↑</kbd> <kbd>↓</kbd> {t('to move', 'للتنقل')}</span>
            <span><kbd>Enter</kbd> {t('to open', 'للفتح')}</span>
            <span><kbd>Esc</kbd> {t('to close', 'للإغلاق')}</span>
          </div>
        </div>
      </div>
    </Portal>
  )
}
