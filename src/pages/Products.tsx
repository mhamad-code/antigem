import { createMemo, createResource, createSignal, For, onCleanup, onMount, Show } from 'solid-js'
import { A } from '@solidjs/router'
import ArrowRight from 'lucide-solid/icons/arrow-right'
import AppIcon from '~/components/AppIcon'
import SitePreview from '~/components/SitePreview'
import { getProducts, onCatalogChange, ordered, productName, type Product, type ProductKind } from '~/lib/catalog'
import { loadRepoData } from '~/lib/github'
import { t } from '~/lib/i18n'
import { reveal, useTitle } from '~/lib/reveal'
import '~/styles/features.css'

const filters: { id: 'all' | ProductKind; label: string }[] = [
  { id: 'all', label: t('All', 'الكل') },
  { id: 'app', label: t('Apps', 'التطبيقات') },
  { id: 'website', label: t('Websites', 'المواقع') },
]

function ProductCard(props: { product: Product }) {
  const p = () => props.product
  const [repo] = createResource(
    () => p().repo || null,
    (repo) => (repo ? loadRepoData(repo) : Promise.resolve(null)),
  )
  const icon = () => repo()?.release?.icon || ''
  return (
    <article class="product-card" ref={reveal}>
      <A href={`/products/${p().id}`} class="product-card-link">
        <div class="product-card-media">
          <Show
            when={p().type === 'website' && p().site}
            fallback={
              <div class="product-card-app">
                <AppIcon icon={icon()} />
              </div>
            }
          >
            <SitePreview url={p().site} title={productName(p())} icon={icon()} />
          </Show>
        </div>
        <div class="product-card-body">
          <div class="product-card-head">
            <h3>{productName(p())}</h3>
            <span class="tag">{p().type === 'website' ? t('Website', 'موقع') : t('App', 'تطبيق')}</span>
          </div>
          <span class="link-arrow">
            {t('View details', 'عرض التفاصيل')} <ArrowRight />
          </span>
        </div>
      </A>
    </article>
  )
}

export default function Products() {
  useTitle(t('All our products · AntiGem', 'جميع منتجاتنا · AntiGem'))
  const [list, setList] = createSignal<Product[] | null>(null)
  const [filter, setFilter] = createSignal<(typeof filters)[number]['id']>('all')

  const load = async () => setList(ordered(await getProducts()))
  onMount(() => {
    void load()
    const off = onCatalogChange(() => void load())
    onCleanup(off)
  })
  const filtered = createMemo(() => {
    const all = list() ?? []
    return filter() === 'all' ? all : all.filter((p) => p.type === filter())
  })

  return (
    <>
      <section class="page-hero">
        <div class="glow" aria-hidden="true" />
        <div class="container">
          <span class="eyebrow">{t('Products', 'المنتجات')}</span>
          <h1>
            {t('Everything we', 'كل ما')} <span class="grad-text">{t('build', 'نبنيه')}</span>
          </h1>
          <p class="lead">
            {t(
              'Our apps and websites in one place. Open a product to see its details, screenshots and downloads.',
              'تطبيقاتنا ومواقعنا في مكان واحد. افتح أي منتج لترى تفاصيله ولقطاته وروابط تنزيله.',
            )}
          </p>
        </div>
      </section>

      <section class="section products-section">
        <div class="container">
          <Show when={list() && list()!.length > 0}>
            <div class="filters" role="tablist" aria-label={t('Filter products', 'تصفية المنتجات')}>
              <For each={filters}>
                {(f) => (
                  <button role="tab" aria-selected={filter() === f.id} classList={{ active: filter() === f.id }} onClick={() => setFilter(f.id)}>
                    {f.label}
                  </button>
                )}
              </For>
            </div>
          </Show>

          <Show when={list() !== null} fallback={<p class="products-state lead">{t('Loading products…', 'جارٍ تحميل المنتجات…')}</p>}>
            <Show
              when={filtered().length > 0}
              fallback={
                <div class="products-state panel" ref={reveal}>
                  <h2 class="h2">{t('No products yet', 'لا توجد منتجات بعد')}</h2>
                  <p class="lead">{t('New apps and websites will appear here soon.', 'ستظهر التطبيقات والمواقع الجديدة هنا قريبًا.')}</p>
                </div>
              }
            >
              <div class="product-grid">
                <For each={filtered()}>{(p) => <ProductCard product={p} />}</For>
              </div>
            </Show>
          </Show>
        </div>
      </section>
    </>
  )
}
