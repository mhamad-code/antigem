import { createEffect, createSignal, onCleanup, Show } from 'solid-js'
import { Portal } from 'solid-js/web'
import ZoomIn from 'lucide-solid/icons/zoom-in'
import ZoomOut from 'lucide-solid/icons/zoom-out'
import X from 'lucide-solid/icons/x'
import ChevronLeft from 'lucide-solid/icons/chevron-left'
import ChevronRight from 'lucide-solid/icons/chevron-right'
import { t } from '~/lib/i18n'
import { setViewer, viewer } from '~/lib/ui'

// Full-screen image viewer: tap a screenshot to open. Swipe, arrow keys or the buttons to move; Esc to close.
export default function Viewer() {
  const [zoom, setZoom] = createSignal(false)
  let stage!: HTMLDivElement
  let closeButton!: HTMLButtonElement
  const toggle = () => {
    setZoom(!zoom())
    stage.scrollTo(0, 0)
  }
  const v = () => viewer()!
  const item = () => v().items[v().index]
  const count = () => v().items.length
  const go = (d: number) => {
    setZoom(false)
    setViewer({ ...v(), index: (v().index + d + count()) % count() })
  }
  const close = () => {
    setZoom(false)
    setViewer(null)
  }

  createEffect(() => {
    if (!viewer()) return
    const last = document.activeElement
    closeButton?.focus({ preventScroll: true })
    const prev = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      else if (e.key === '+' || e.key === '-') toggle()
      else if (zoom()) return
      else if (e.key === 'ArrowRight') go(1)
      else if (e.key === 'ArrowLeft') go(-1)
    }
    document.addEventListener('keydown', key)
    onCleanup(() => {
      if (!viewer() && last instanceof HTMLElement) last.focus({ preventScroll: true })
      document.documentElement.style.overflow = prev
      document.removeEventListener('keydown', key)
    })
  })

  let startX = 0
  let startY = 0
  const onTouchStart = (e: TouchEvent) => {
    startX = e.touches[0].clientX
    startY = e.touches[0].clientY
  }
  const onTouchEnd = (e: TouchEvent) => {
    if (zoom() || e.touches.length) return
    const dx = e.changedTouches[0].clientX - startX
    const dy = e.changedTouches[0].clientY - startY
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) && count() > 1) go(dx < 0 ? 1 : -1)
    else if (dy > 90 && Math.abs(dy) > Math.abs(dx)) close()
  }

  return (
    <Show when={viewer()}>
      <Portal>
        <div class="lightbox" classList={{ magnified: zoom() }} role="dialog" aria-modal="true" aria-label={t('Image viewer', 'عارض الصور')} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
          <div class="lightbox-top">
            <span>{count() > 1 ? `${v().index + 1} / ${count()}` : ''}</span>
            <Show when={count() > 1}>
              <button class="icon-btn lightbox-small" aria-label={t('Previous image', 'الصورة السابقة')} onClick={() => go(-1)}><ChevronLeft /></button>
              <button class="icon-btn lightbox-small" aria-label={t('Next image', 'الصورة التالية')} onClick={() => go(1)}><ChevronRight /></button>
            </Show>
            <button class="icon-btn" aria-label={zoom() ? t('Fit image', 'ملاءمة الصورة') : t('Zoom in', 'تكبير')} onClick={toggle}>
              <Show when={zoom()} fallback={<ZoomIn />}><ZoomOut /></Show>
            </button>
            <button ref={closeButton} class="icon-btn" aria-label={t('Close', 'إغلاق')} onClick={close}>
              <X />
            </button>
          </div>
          <div class="lightbox-stage" ref={stage} onClick={(e) => e.target === e.currentTarget && close()}>
            <Show when={item()} keyed>
              {(it) => <img src={it.src} srcset={it.srcset} sizes="(max-width: 760px) 92vw, 480px" alt={it.alt} onClick={toggle} />}
            </Show>
            <Show when={count() > 1}>
              <button class="lightbox-nav prev" aria-label={t('Previous', 'السابق')} onClick={() => go(-1)}>
                <ChevronLeft />
              </button>
              <button class="lightbox-nav next" aria-label={t('Next', 'التالي')} onClick={() => go(1)}>
                <ChevronRight />
              </button>
            </Show>
          </div>
          <div class="lightbox-caption">
            <Show when={item().title}>
              <strong>{item().title}</strong>
            </Show>
            <Show when={item().caption}>
              <span>{item().caption}</span>
            </Show>
          </div>
        </div>
      </Portal>
    </Show>
  )
}
