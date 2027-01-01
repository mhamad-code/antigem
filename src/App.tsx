import { lazy, onCleanup, onMount, Show, Suspense, type ParentProps } from 'solid-js'
import { useLocation } from '@solidjs/router'
import { isReader } from './lib/site'
import { t } from './lib/i18n'
import Header from './components/Header'
import Footer from './components/Footer'
import Viewer from './components/Viewer'
import AdAlert from './components/AdAlert'
import { searchOpen, setSearchOpen } from './lib/ui'

// Loaded the first time someone opens search, so the home page doesn't pay for the docs index.
const Search = lazy(() => import('./components/Search'))

export default function App(props: ParentProps) {
  const location = useLocation()
  const reading = () => isReader(location.pathname, location.search)
  onMount(() => {
    const key = (e: KeyboardEvent) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target as HTMLElement).tagName) || (e.target as HTMLElement).isContentEditable
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setSearchOpen(!searchOpen())
      } else if (e.key === '/' && !typing) {
        e.preventDefault()
        setSearchOpen(true)
      }
    }
    document.addEventListener('keydown', key)
    onCleanup(() => document.removeEventListener('keydown', key))
  })

  return (
    <div class="app" classList={{ reading: reading() }}>
      <a class="skip" href="#main">{t('Skip to content', 'انتقل إلى المحتوى')}</a>
      <Show when={!reading()}><Header /></Show>
      <main id="main">
        <Suspense fallback={<div class="route-loading" />}>{props.children}</Suspense>
      </main>
      <Show when={!reading()}><Footer /></Show>
      <Viewer />
      <AdAlert />
      <Show when={searchOpen()}>
        <Suspense>
          <Search />
        </Suspense>
      </Show>
    </div>
  )
}
