import { createEffect, createSignal, onCleanup, onMount, Show } from 'solid-js'
import Globe from 'lucide-solid/icons/globe'

// Small live view of a website for product cards and the product page. Nothing loads until the box
// comes near the screen (lazy). A browser fires the iframe "load" event even when a site refuses to
// be embedded (X-Frame-Options / CSP frame-ancestors), so a hidden <object> is used as a probe:
// it fires "error" for blocked sites and "load" for allowed ones. Only after the probe passes is
// the real iframe shown. Otherwise the fallback image (the product icon) stays in place.
const PROBE_TIMEOUT = 8000

export default function SitePreview(props: {
  url: string
  title: string
  icon?: string
  /** Let the visitor click and scroll inside the frame (detail page). Cards keep it off. */
  interactive?: boolean
  class?: string
}) {
  const [visible, setVisible] = createSignal(false)
  const [status, setStatus] = createSignal<'idle' | 'ok' | 'failed'>('idle')
  const [loaded, setLoaded] = createSignal(false)
  // Cards show a desktop-sized page scaled down to the card width.
  const [scale, setScale] = createSignal(1)
  let box!: HTMLDivElement

  onMount(() => {
    if (!props.interactive && 'ResizeObserver' in window) {
      const ro = new ResizeObserver(() => setScale(box.clientWidth / 1280 || 1))
      ro.observe(box)
      onCleanup(() => ro.disconnect())
    }
    if (!props.url) {
      setStatus('failed')
      return
    }
    if (!('IntersectionObserver' in window)) {
      setVisible(true)
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            setVisible(true)
            io.disconnect()
          }
        }
      },
      { rootMargin: '250px' },
    )
    io.observe(box)
    onCleanup(() => io.disconnect())
  })

  // The probe must answer in time; a slow or silent site falls back to the image.
  createEffect(() => {
    if (!visible() || status() !== 'idle') return
    const timer = window.setTimeout(() => {
      if (status() === 'idle') setStatus('failed')
    }, PROBE_TIMEOUT)
    onCleanup(() => window.clearTimeout(timer))
  })

  const live = () => visible() && status() === 'ok'

  return (
    <div
      class={`site-preview${props.class ? ' ' + props.class : ''}`}
      classList={{ interactive: !!props.interactive }}
      ref={box}
      data-state={!visible() ? 'idle' : status() === 'idle' ? 'checking' : status() === 'failed' ? 'fallback' : loaded() ? 'live' : 'loading'}
    >
      {/* Invisible probe: tells us whether the site allows embedding. */}
      <Show when={visible() && status() === 'idle'}>
        <object
          class="site-probe"
          type="text/html"
          data={props.url}
          aria-hidden="true"
          tabindex="-1"
          onLoad={() => setStatus('ok')}
          onError={() => setStatus('failed')}
        />
      </Show>
      <Show when={live()}>
        <iframe
          src={props.url}
          title={props.title}
          loading="lazy"
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
          referrerpolicy="no-referrer"
          tabindex={props.interactive ? undefined : -1}
          classList={{ interactive: !!props.interactive }}
          style={props.interactive ? undefined : { width: '1280px', height: '800px', transform: `scale(${scale()})`, 'transform-origin': 'top left' }}
          onLoad={() => setLoaded(true)}
        />
      </Show>
      <Show when={!live() || !loaded()}>
        <div class="site-fallback" classList={{ hidden: live() && loaded() }} aria-hidden={live() && loaded() ? 'true' : undefined}>
          <Show when={props.icon} fallback={<span class="site-fallback-icon"><Globe /></span>}>
            <img src={props.icon} alt="" loading="lazy" decoding="async" />
          </Show>
        </div>
      </Show>
    </div>
  )
}
