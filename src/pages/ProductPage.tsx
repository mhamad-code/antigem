import { createEffect, createMemo, createResource, createSignal, For, onCleanup, onMount, Show } from 'solid-js'
import { A, useParams } from '@solidjs/router'
import ArrowLeft from 'lucide-solid/icons/arrow-left'
import ArrowRight from 'lucide-solid/icons/arrow-right'
import Download from 'lucide-solid/icons/download'
import ExternalLink from 'lucide-solid/icons/external-link'
import Globe from 'lucide-solid/icons/globe'
import History from 'lucide-solid/icons/rotate-ccw-clock'
import Package from 'lucide-solid/icons/package'
import RefreshCw from 'lucide-solid/icons/refresh-cw'
import AppIcon from '~/components/AppIcon'
import SitePreview from '~/components/SitePreview'
import { GitHub } from '~/components/Brand'
import { getProducts, onCatalogChange, productName, type Product } from '~/lib/catalog'
import { infoText, loadRepoData } from '~/lib/github'
import { safeMarkdown } from '~/lib/mdSafe'
import { isAr, t } from '~/lib/i18n'
import { reveal, useTitle } from '~/lib/reveal'
import { openViewer } from '~/lib/ui'
import '~/styles/features.css'

const isHttp = (url: string) => /^https?:\/\//i.test(url ?? '')

function formatDate(iso: string): string {
  if (!iso) return ''
  try {
    return new Intl.DateTimeFormat(isAr ? 'ar' : 'en', { dateStyle: 'long' }).format(new Date(iso))
  } catch {
    return iso
  }
}

function formatSize(bytes: number): string {
  if (!bytes) return ''
  const mb = bytes / (1024 * 1024)
  if (mb >= 1) return `${mb.toFixed(1)} MB`
  return `${Math.max(1, Math.round(bytes / 1024))} KB`
}

const Refresh = (props: { onClick: () => void }) => (
  <button class="btn btn-ghost btn-sm" onClick={() => props.onClick()}>
    <RefreshCw /> {t('Try again', 'أعد المحاولة')}
  </button>
)

export default function ProductPage() {
  const params = useParams()
  const [product, setProduct] = createSignal<Product | null | undefined>(undefined)

  const load = async () => {
    const list = await getProducts()
    setProduct(list.find((p) => p.id === params.id && p.active) ?? null)
  }
  onMount(() => {
    void load()
    const off = onCatalogChange(() => void load())
    onCleanup(off)
  })
  createEffect(() => {
    const p = product()
    useTitle(p ? `${productName(p)} · AntiGem` : t('Products · AntiGem', 'المنتجات · AntiGem'))
  })

  const [repo, { refetch }] = createResource(
    () => product()?.repo || null,
    (input) => (input ? loadRepoData(input) : Promise.resolve(null)),
  )

  const data = () => repo()
  const release = () => data()?.release ?? null
  const iconUrl = () => release()?.icon ?? ''
  const typeLabel = (p: Product) => (p.type === 'website' ? t('Website', 'موقع') : t('App', 'تطبيق'))
  const sourceUrl = () => {
    const d = data()
    if (!d || d.state !== 'ok') return ''
    return d.release?.sourceZip || `https://github.com/${d.owner}/${d.repo}/archive/refs/heads/${d.branch}.zip`
  }
  const aboutHtml = createMemo(() => {
    const text = infoText(data() ?? undefined, isAr)
    return text ? safeMarkdown(text) : ''
  })
  const notesHtml = createMemo(() => {
    const body = release()?.body ?? ''
    return body.trim() ? safeMarkdown(body) : ''
  })
  const screenshots = () => release()?.screenshots ?? []
  const openShot = (i: number, p: Product) => {
    const shots = screenshots()
    openViewer(
      shots.map((s, n) => ({
        src: s.url,
        alt: `${productName(p)} — ${n + 1}`,
        title: productName(p),
        caption: release()?.tag,
      })),
      i,
    )
  }

  return (
    <Show when={product() !== undefined} fallback={<div class="route-loading" />}>
      <Show
        when={product()}
        fallback={
          <section class="not-found container">
            <div>
              <h1 style={{ 'font-size': 'clamp(1.5rem, 4vw, 2.2rem)' }}>{t('Product not found', 'المنتج غير موجود')}</h1>
              <p class="lead" style={{ margin: '12px auto 28px' }}>
                {t('This product is not available. See all our products instead.', 'هذا المنتج غير متاح. شاهد جميع منتجاتنا بدلًا من ذلك.')}
              </p>
              <A href="/products" class="btn btn-primary">
                {isAr ? <ArrowRight /> : <ArrowLeft />} {t('All our products', 'جميع منتجاتنا')}
              </A>
            </div>
          </section>
        }
      >
        {(item) => {
          const p = item
          return (
            <>
              <section class="page-hero product-hero">
                <div class="glow" aria-hidden="true" />
                <div class="container">
                  <A href="/products" class="link-arrow back-link">
                    {isAr ? <ArrowRight /> : <ArrowLeft />} {t('All our products', 'جميع منتجاتنا')}
                  </A>
                  <div class="product-hero-main">
                    <AppIcon icon={iconUrl()} />
                    <div class="product-hero-text">
                      <span class="eyebrow">{typeLabel(p())}</span>
                      <h1>{productName(p())}</h1>
                      <div class="product-actions">
                        <Show when={p().type === 'website' && isHttp(p().site)}>
                          <a class="btn btn-primary btn-lg" href={p().site} target="_blank" rel="noopener">
                            <Globe /> {t('Visit the website', 'زيارة الموقع')}
                          </a>
                        </Show>
                        <Show when={p().type === 'app' && release()?.apk}>
                          <a class="btn btn-primary btn-lg" href={release()!.apk!.url} target="_blank" rel="noopener">
                            <Download /> {t('Download the app', 'نزّل التطبيق')}
                          </a>
                        </Show>
                        <Show when={p().type === 'app' && release() && !release()?.apk}>
                          <a class="btn btn-primary btn-lg" href={release()!.url} target="_blank" rel="noopener">
                            <Download /> {t('Open the release', 'افتح الإصدار')}
                          </a>
                        </Show>
                        <Show when={sourceUrl()}>
                          <a class="btn btn-ghost btn-lg" href={sourceUrl()} target="_blank" rel="noopener">
                            <Package /> {t('Download source', 'تحميل السورس')}
                          </a>
                        </Show>
                        <Show when={isHttp(p().repo) || data()?.htmlUrl}>
                          <a class="btn btn-ghost btn-lg" href={data()?.htmlUrl || p().repo} target="_blank" rel="noopener">
                            <GitHub /> GitHub
                          </a>
                        </Show>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Live website preview: websites only. Apps and websites share every other section below. */}
              <Show when={p().type === 'website' && isHttp(p().site)}>
                <section class="section product-section">
                  <div class="container product-narrow">
                    <div class="section-head" ref={reveal}>
                      <span class="eyebrow">{t('Live preview', 'معاينة مباشرة')}</span>
                      <h2 class="h2">{t('See the website live', 'شاهد الموقع مباشرة')}</h2>
                      <p class="lead">
                        {t(
                          'This is the real website inside a frame. If the site blocks embedding, the image below stands in for it.',
                          'هذا هو الموقع الحقيقي داخل إطار. إذا منع الموقع العرض داخل إطار، تظهر الصورة البديلة مكانه.',
                        )}
                      </p>
                    </div>
                    <div class="site-frame" ref={reveal}>
                      <SitePreview url={p().site} title={productName(p())} icon={iconUrl()} interactive />
                    </div>
                  </div>
                </section>
              </Show>

              {/* About: APP_INFO.en.md / APP_INFO.ar.md from the repository root. */}
              <section class="section product-section alt-section">
                <div class="container product-narrow">
                  <div class="section-head" ref={reveal}>
                    <span class="eyebrow">{t('About', 'عن المنتج')}</span>
                    <h2 class="h2">{productName(p())}</h2>
                  </div>
                  <div class="panel product-panel" ref={reveal}>
                    <Show when={!repo.loading} fallback={<p class="panel-note">{t('Loading from GitHub…', 'جارٍ التحميل من GitHub…')}</p>}>
                      <Show when={data()?.state === 'ok'} fallback={
                        <div class="panel-note-row">
                          <p class="panel-note">
                            {data()?.state === 'not-found' || data()?.state === 'invalid'
                              ? t('This repository was not found, or it is not public.', 'لم يُعثر على هذا المستودع، أو أنه ليس عامًا.')
                              : t('Could not load this repository from GitHub right now.', 'تعذّر تحميل هذا المستودع من GitHub الآن.')}
                          </p>
                          <Show when={data()?.state === 'error'}><Refresh onClick={() => refetch()} /></Show>
                        </div>
                      }>
                        <Show when={aboutHtml()} fallback={
                          <div class="panel-note-row">
                            <p class="panel-note">
                              {data()?.infoState === 'error'
                                ? t('Could not load the app info file right now.', 'تعذّر تحميل ملف معلومات التطبيق الآن.')
                                : t('This repository has no APP_INFO.en.md or APP_INFO.ar.md file yet.', 'لا يحتوي هذا المستودع على ملف APP_INFO.en.md أو APP_INFO.ar.md بعد.')}
                            </p>
                            <Show when={data()?.infoState === 'error'}><Refresh onClick={() => refetch()} /></Show>
                          </div>
                        }>
                          <div class="about-md" innerHTML={aboutHtml()} />
                        </Show>
                      </Show>
                    </Show>
                  </div>
                </div>
              </section>

              {/* Screenshots: image files from the latest GitHub Release. */}
              <section class="section product-section">
                <div class="container">
                  <div class="section-head" ref={reveal}>
                    <span class="eyebrow">{t('Screenshots', 'لقطات الشاشة')}</span>
                    <h2 class="h2">{t('Screenshots from the latest release', 'لقطات من أحدث إصدار')}</h2>
                  </div>
                  <Show when={screenshots().length} fallback={
                    <p class="panel-note">
                      {repo.loading
                        ? t('Loading from GitHub…', 'جارٍ التحميل من GitHub…')
                        : t('No screenshots in the latest release yet.', 'لا توجد لقطات شاشة في أحدث إصدار بعد.')}
                    </p>
                  }>
                    <div class="product-shots">
                      <For each={screenshots()}>
                        {(shot, i) => (
                          <figure class="product-shot" ref={reveal}>
                            <button
                              aria-label={`${t('Enlarge', 'تكبير')} ${productName(p())} ${i() + 1}`}
                              onClick={() => openShot(i(), p())}
                            >
                              <img src={shot.url} alt={`${productName(p())} — ${i() + 1}`} loading="lazy" decoding="async" />
                              <ExternalLink />
                            </button>
                          </figure>
                        )}
                      </For>
                    </div>
                  </Show>
                </div>
              </section>

              {/* Latest updates: the newest GitHub Release. */}
              <section class="section product-section alt-section">
                <div class="container product-narrow">
                  <div class="section-head" ref={reveal}>
                    <span class="eyebrow">{t('Latest updates', 'آخر التحديثات')}</span>
                    <h2 class="h2">{t('What’s new', 'الجديد')}</h2>
                  </div>
                  <div class="panel product-panel" ref={reveal}>
                    <Show when={!repo.loading} fallback={<p class="panel-note">{t('Loading from GitHub…', 'جارٍ التحميل من GitHub…')}</p>}>
                      <Show when={data()?.state === 'ok'} fallback={
                        <p class="panel-note">
                          {data()?.state === 'not-found' || data()?.state === 'invalid'
                            ? t('This repository was not found, or it is not public.', 'لم يُعثر على هذا المستودع، أو أنه ليس عامًا.')
                            : t('Could not load releases from GitHub right now.', 'تعذّر تحميل الإصدارات من GitHub الآن.')}
                        </p>
                      }>
                        <Show when={release()} fallback={
                          <p class="panel-note">{t('No release has been published yet.', 'لم يُنشر أي إصدار بعد.')}</p>
                        }>
                          {(rel) => (
                            <>
                              <div class="release-head">
                                <span class="release-icon"><History /></span>
                                <div>
                                  <strong>{rel().name || rel().tag}</strong>
                                  <span>
                                    {rel().tag} · {formatDate(rel().publishedAt)}
                                  </span>
                                </div>
                                <Show when={isHttp(rel().url)}>
                                  <a class="link-arrow release-link" href={rel().url} target="_blank" rel="noopener">
                                    {t('View on GitHub', 'اعرضه على GitHub')} <ExternalLink />
                                  </a>
                                </Show>
                              </div>
                              <Show when={notesHtml()} fallback={<p class="panel-note">{t('No release notes.', 'لا توجد ملاحظات إصدار.')}</p>}>
                                <div class="about-md" innerHTML={notesHtml()} />
                              </Show>
                            </>
                          )}
                        </Show>
                      </Show>
                    </Show>
                  </div>
                </div>
              </section>

              {/* Downloads: app, source and the repository. */}
              <section class="section product-section">
                <div class="container">
                  <div class="section-head" ref={reveal}>
                    <span class="eyebrow">{t('Downloads', 'التنزيلات')}</span>
                    <h2 class="h2">{t('Get it', 'احصل عليه')}</h2>
                  </div>
                  <div class="download-grid">
                    <Show when={p().type === 'app' ? release()?.apk : isHttp(p().site)}>
                      <Show
                        when={p().type === 'app'}
                        fallback={
                          <a class="download-card" href={p().site} target="_blank" rel="noopener">
                            <span class="download-icon"><Globe /></span>
                            <h3>{t('Open the website', 'افتح الموقع')}</h3>
                            <p>{p().site.replace(/^https?:\/\//i, '').replace(/\/$/, '')}</p>
                            <span class="link-arrow">{t('Visit', 'زيارة')} <ExternalLink /></span>
                          </a>
                        }
                      >
                        <a class="download-card" href={release()?.apk?.url || release()?.url} target="_blank" rel="noopener">
                          <span class="download-icon"><Download /></span>
                          <h3>{t('Download the app', 'نزّل التطبيق')}</h3>
                          <p>
                            {release()?.apk
                              ? `${release()!.apk!.name}${formatSize(release()!.apk!.size) ? ' · ' + formatSize(release()!.apk!.size) : ''}`
                              : t('Latest release on GitHub', 'أحدث إصدار على GitHub')}
                          </p>
                          <span class="link-arrow">{t('Download', 'تنزيل')} <Download /></span>
                        </a>
                      </Show>
                    </Show>
                    <Show when={sourceUrl()}>
                      <a class="download-card" href={sourceUrl()} target="_blank" rel="noopener">
                        <span class="download-icon"><Package /></span>
                        <h3>{t('Download source', 'تحميل السورس')}</h3>
                        <p>{t('Source code as a zip file', 'الشيفرة المصدرية كملف zip')}</p>
                        <span class="link-arrow">{t('Download', 'تنزيل')} <Download /></span>
                      </a>
                    </Show>
                    <Show when={isHttp(p().repo) || data()?.htmlUrl}>
                      <a class="download-card" href={data()?.htmlUrl || p().repo} target="_blank" rel="noopener">
                        <span class="download-icon"><GitHub /></span>
                        <h3>{t('Source repository', 'مستودع المصدر')}</h3>
                        <p>{data()?.owner ? `${data()!.owner}/${data()!.repo}` : t('Code, issues and releases', 'الشيفرة والمشكلات والإصدارات')}</p>
                        <span class="link-arrow">GitHub <ExternalLink /></span>
                      </a>
                    </Show>
                  </div>
                </div>
              </section>
            </>
          )
        }}
      </Show>
    </Show>
  )
}
