import { createEffect, createSignal, For, on, onCleanup, onMount, Show } from 'solid-js'
import { Portal } from 'solid-js/web'
import { useLocation } from '@solidjs/router'
import X from 'lucide-solid/icons/x'
import { adText, adTitle, buttonLabel, getAds, onCatalogChange, ordered, type Ad, type AdButton } from '~/lib/catalog'
import { BASE, isReader, stripBase } from '~/lib/site'
import { t } from '~/lib/i18n'
import '~/styles/features.css'

// The alert box: the first active ad appears one minute after the page opens. Closing it starts a
// one-minute wait, then the next active ad appears. After the last one it starts again from the first.
// It never shows on the admin page or in the embedded docs reader.
const DELAY = 60_000

const external = (url: string) => /^https?:\/\//i.test(url)
const hrefOf = (url: string) => (external(url) ? url : url.startsWith('/') ? BASE + url.slice(1) : '')

export default function AdAlert() {
  const location = useLocation()
  const hidden = () => {
    const path = stripBase(location.pathname)
    return path === '/admin' || path.startsWith('/admin/') || isReader(location.pathname, location.search)
  }
  const [ads, setAds] = createSignal<Ad[]>([])
  const [index, setIndex] = createSignal(0)
  const [open, setOpen] = createSignal(false)
  const [loaded, setLoaded] = createSignal(false)
  const [imageOk, setImageOk] = createSignal(true)
  let timer: number | undefined

  const clearTimer = () => {
    if (timer !== undefined) {
      window.clearTimeout(timer)
      timer = undefined
    }
  }
  const schedule = () => {
    clearTimer()
    timer = window.setTimeout(() => {
      timer = undefined
      if (hidden() || open() || !ads().length) return
      setImageOk(true)
      setOpen(true)
    }, DELAY)
  }
  const refresh = async () => {
    const list = ordered(await getAds())
    setAds(list)
    if (list.length && index() >= list.length) setIndex(0)
  }

  onMount(() => {
    refresh().finally(() => setLoaded(true))
    const off = onCatalogChange(() => void refresh())
    onCleanup(off)
  })
  createEffect(
    on([hidden, loaded, () => ads().length], ([isHidden, isLoaded]) => {
      if (isHidden) {
        clearTimer()
        setOpen(false)
      } else if (isLoaded && ads().length && timer === undefined && !open()) {
        schedule()
      }
    }),
  )
  onCleanup(clearTimer)

  const close = () => {
    setOpen(false)
    const n = ads().length
    if (!n) return
    setIndex((index() + 1) % n)
    if (!hidden()) schedule()
  }

  const current = () => (open() ? ads()[index()] : undefined)
  const buttons = (ad: Ad) => ad.buttons.filter((b) => b && hrefOf(b.url))

  return (
    <Show when={current()} keyed>
      {(ad: Ad) => (
        <Portal>
          <div class="ad-alert" role="dialog" aria-modal="false" aria-labelledby="ad-alert-title">
            <div class="ad-card">
              <button class="icon-btn ad-close" aria-label={t('Close the announcement', 'إغلاق الإعلان')} onClick={close}>
                <X />
              </button>
              <Show when={ad.image && imageOk()}>
                <div class="ad-media">
                  <img src={ad.image} alt="" loading="lazy" decoding="async" onError={() => setImageOk(false)} />
                </div>
              </Show>
              <div class="ad-body">
                <span class="eyebrow">{t('Announcement', 'إعلان')}</span>
                <h2 id="ad-alert-title">{adTitle(ad)}</h2>
                <Show when={adText(ad)}>
                  <p>{adText(ad)}</p>
                </Show>
                <Show when={buttons(ad).length}>
                  <div class="ad-actions">
                    <For each={buttons(ad)}>
                      {(b: AdButton, i) => {
                        const cls = () => (i() === 0 ? 'btn btn-primary btn-sm' : 'btn btn-ghost btn-sm')
                        return external(b.url) ? (
                          <a class={cls()} href={b.url} target="_blank" rel="noopener">
                            {buttonLabel(b)}
                          </a>
                        ) : (
                          <a class={cls()} href={hrefOf(b.url)}>
                            {buttonLabel(b)}
                          </a>
                        )
                      }}
                    </For>
                  </div>
                </Show>
              </div>
            </div>
          </div>
        </Portal>
      )}
    </Show>
  )
}
