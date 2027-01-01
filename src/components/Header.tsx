import { createSignal, createEffect, For, onCleanup, onMount } from 'solid-js'
import { A, useLocation } from '@solidjs/router'
import Menu from 'lucide-solid/icons/menu'
import X from 'lucide-solid/icons/x'
import Search from 'lucide-solid/icons/search'
import Download from 'lucide-solid/icons/download'
import ChevronRight from 'lucide-solid/icons/chevron-right'
import Discord from 'lucide-solid/icons/message-circle'
import { GitHub, Logo } from './Brand'
import { site } from '~/lib/site'
import { t } from '~/lib/i18n'
import ThemePicker from './ThemePicker'
import { setSearchOpen } from '~/lib/ui'

const links = [
  { href: '/showcase', label: t('Showcase', 'معرض الصور') },
  { href: '/how-it-works', label: t('How it works', 'كيف يعمل') },
  { href: '/docs', label: t('Docs', 'الوثائق') },
  { href: '/products', label: t('See all our products', 'شاهد جميع منتجاتنا') },
]

export default function Header() {
  const [scrolled, setScrolled] = createSignal(false)
  const [menu, setMenu] = createSignal(false)
  const location = useLocation()
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform)

  onMount(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    onCleanup(() => window.removeEventListener('scroll', onScroll))
  })

  // Close the menu when the page changes, and stop the page behind it from scrolling while it is open.
  createEffect(() => {
    location.pathname
    setMenu(false)
  })
  createEffect(() => {
    document.documentElement.style.overflow = menu() ? 'hidden' : ''
  })


  return (
    <>
      <header class="header" classList={{ scrolled: scrolled() || menu() }}>
        <div class="container header-inner">
          <A href="/" class="brand" aria-label={t('AntiGem home', 'الصفحة الرئيسية لـ AntiGem')}>
            <Logo />
            <span>AntiGem</span>
          </A>
          <nav class="nav" aria-label={t('Main', 'الرئيسية')}>
            <For each={links}>
              {(l) => (
                <A href={l.href}>
                  {l.label}
                </A>
              )}
            </For>
          </nav>
          <button class="search-btn" onClick={() => setSearchOpen(true)}>
            <Search />
            {t('Search docs', 'ابحث في الوثائق')}
            <kbd>{isMac ? '⌘K' : 'Ctrl K'}</kbd>
          </button>
          <button class="icon-btn search-icon" aria-label={t('Search docs', 'ابحث في الوثائق')} onClick={() => setSearchOpen(true)}>
            <Search />
          </button>
          <ThemePicker />
          <a class="icon-btn" href={site.repo} target="_blank" rel="noopener" aria-label={t('AntiGem on GitHub', 'AntiGem على GitHub')}>
            <GitHub />
          </a>
          <a class="btn btn-primary btn-sm download" href={site.releases} target="_blank" rel="noopener">
            <Download />
            {t('Download', 'تنزيل')}
          </a>
          <button class="icon-btn menu-toggle" aria-label={menu() ? t('Close menu', 'إغلاق القائمة') : t('Open menu', 'فتح القائمة')} aria-expanded={menu()} onClick={() => setMenu(!menu())}>
            {menu() ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <div class="mobile-menu" classList={{ open: menu() }} aria-hidden={!menu()}>
        <nav aria-label={t('Mobile', 'الجوال')}>
          <A href="/">
            {t('Home', 'الرئيسية')} <ChevronRight />
          </A>
          <For each={links}>
            {(l) => (
              <A href={l.href}>
                {l.label} <ChevronRight />
              </A>
            )}
          </For>
        </nav>
        <div class="menu-actions">
          <a class="btn btn-primary btn-lg" href={site.releases} target="_blank" rel="noopener">
            <Download /> {t('Download the APK', 'تنزيل APK')}
          </a>
          <a class="btn btn-ghost btn-lg" href={site.discord} target="_blank" rel="noopener">
            <Discord /> {t('Join the Discord', 'انضم إلى Discord')}
          </a>
        </div>
      </div>
    </>
  )
}
