// Ads and products: the data shown by the alert box, the products pages and the admin panel.
// Public reads use the Firestore REST API (small, cached, no SDK in the main bundle). In development
// without Firebase settings, a local preview store keeps the data in this browser's localStorage.
import { t } from './i18n'
import { firebaseConfig, isFirebaseConfigured, localMode } from './firebaseConfig'

export interface AdButton {
  label: string
  labelAr: string
  url: string
}

export interface Ad {
  id: string
  title: string
  titleAr: string
  text: string
  textAr: string
  image: string
  buttons: AdButton[]
  order: number
  active: boolean
}

export type ProductKind = 'app' | 'website'

export interface Product {
  id: string
  name: string
  nameAr: string
  type: ProductKind
  repo: string
  site: string
  order: number
  active: boolean
}

export const adTitle = (a: Ad) => t(a.title, a.titleAr || a.title)
export const adText = (a: Ad) => t(a.text, a.textAr || a.text)
export const buttonLabel = (b: AdButton) => t(b.label, b.labelAr || b.label)
export const productName = (p: Product) => t(p.name, p.nameAr || p.name)

/** Active items in their display order. */
export const ordered = <T extends { order: number; active: boolean }>(list: T[]) =>
  list.filter((i) => i.active === true).sort((a, b) => (a.order ?? 0) - (b.order ?? 0))

/* ------------------------------------------------------------ Change event */

const EVENT = 'ag-catalog-changed'

export function notifyCatalogChange() {
  window.dispatchEvent(new Event(EVENT))
}

/** Calls `cb` when the catalog changes in this tab or another one. Returns a cleanup function. */
export function onCatalogChange(cb: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key.startsWith('ag-catalog') || e.key.startsWith('ag-dev-catalog')) cb()
  }
  window.addEventListener(EVENT, cb)
  window.addEventListener('storage', onStorage)
  return () => {
    window.removeEventListener(EVENT, cb)
    window.removeEventListener('storage', onStorage)
  }
}

/* --------------------------------------------------------- Local preview store */

const LOCAL_KEY = 'ag-dev-catalog-v1'

const seed = (): { ads: Ad[]; products: Product[] } => ({
  ads: [
    {
      id: 'sample-ad',
      title: 'AntiGem v2 is out',
      titleAr: 'AntiGem v2 متوفر',
      text: 'Download the latest release, or read the docs to get started.',
      textAr: 'نزّل أحدث إصدار، أو اقرأ الوثائق لتبدأ.',
      image: '',
      buttons: [
        { label: 'Download', labelAr: 'تنزيل', url: 'https://github.com/antigem/antigem/releases' },
        { label: 'Read the docs', labelAr: 'اقرأ الوثائق', url: '/docs' },
      ],
      order: 1,
      active: true,
    },
  ],
  products: [
    { id: 'antigem', name: 'AntiGem', nameAr: 'AntiGem', type: 'app', repo: 'https://github.com/antigem/antigem', site: '', order: 1, active: true },
    { id: 'antigem-website', name: 'AntiGem website', nameAr: 'موقع AntiGem', type: 'website', repo: 'https://github.com/antigem/antigem', site: 'https://antigem.github.io/', order: 2, active: true },
  ],
})

type CatalogData = { ads: Ad[]; products: Product[] }
type Kind = keyof CatalogData

function readLocal(): CatalogData {
  try {
    const raw = localStorage.getItem(LOCAL_KEY)
    if (raw) {
      const data = JSON.parse(raw) as CatalogData
      if (data && Array.isArray(data.ads) && Array.isArray(data.products)) return data
    }
  } catch {}
  const data = seed()
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(data))
  } catch {}
  return data
}

function writeLocal(data: CatalogData) {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(data))
  } catch {}
  notifyCatalogChange()
}

const nextOrder = (list: { order: number }[]) => list.reduce((max, i) => Math.max(max, Number(i.order) || 0), 0) + 1

/** Local preview store (development without Firebase only). Same operations the admin panel uses. */
export const localStore = {
  list(kind: Kind): (Ad | Product)[] {
    return [...readLocal()[kind]].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
  },
  save(kind: Kind, input: any): any {
    const data = readLocal()
    const list = data[kind] as any[]
    const item = { ...input }
    if (item.id) {
      const i = list.findIndex((x) => x.id === item.id)
      if (i >= 0) list[i] = { ...list[i], ...item }
    } else {
      item.id = 'local-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
      item.order = nextOrder(list)
      list.push(item)
    }
    writeLocal(data)
    return item
  },
  remove(kind: Kind, id: string) {
    const data = readLocal()
    ;(data as any)[kind] = (data[kind] as any[]).filter((x) => x.id !== id)
    writeLocal(data)
  },
  setActive(kind: Kind, id: string, active: boolean) {
    const data = readLocal()
    const item = (data[kind] as any[]).find((x) => x.id === id)
    if (item) item.active = active
    writeLocal(data)
  },
  setOrder(kind: Kind, entries: { id: string; order: number }[]) {
    const data = readLocal()
    const byId = new Map(entries.map((e) => [e.id, e.order]))
    for (const item of data[kind] as any[]) if (byId.has(item.id)) item.order = byId.get(item.id)
    writeLocal(data)
  },
}

/* ----------------------------------------------------------- Firestore REST */

const CACHE_KEY = 'ag-catalog-v2'
const CACHE_TTL = 5 * 60 * 1000

type Cache = Record<string, { t: number; list: (Ad | Product)[] }>

function readCache(): Cache {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY) || '{}') as Cache
  } catch {
    return {}
  }
}

export function clearCatalogCache() {
  try {
    localStorage.removeItem(CACHE_KEY)
  } catch {}
}

function writeCache(kind: Kind, list: (Ad | Product)[]) {
  const cache = readCache()
  cache[kind] = { t: Date.now(), list }
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache))
  } catch {}
}

function fieldValue(v: any): any {
  if (!v || typeof v !== 'object') return null
  if ('stringValue' in v) return v.stringValue
  if ('integerValue' in v) return Number(v.integerValue)
  if ('doubleValue' in v) return Number(v.doubleValue)
  if ('booleanValue' in v) return v.booleanValue
  if ('nullValue' in v) return null
  if ('arrayValue' in v) return (v.arrayValue?.values ?? []).map(fieldValue)
  if ('mapValue' in v) return parseFields(v.mapValue?.fields ?? {})
  return null
}

function parseFields(fields: Record<string, any>) {
  const out: Record<string, any> = {}
  for (const key of Object.keys(fields ?? {})) out[key] = fieldValue(fields[key])
  return out
}

const str = (v: any) => (typeof v === 'string' ? v : '')

function normalizeAd(id: string, d: any): Ad {
  const buttons: AdButton[] = Array.isArray(d.buttons)
    ? d.buttons
        .filter((b: any) => b && typeof b === 'object')
        .map((b: any) => ({ label: str(b.label), labelAr: str(b.labelAr), url: str(b.url) }))
        .filter((b: AdButton) => b.url)
    : []
  return {
    id,
    title: str(d.title),
    titleAr: str(d.titleAr),
    text: str(d.text),
    textAr: str(d.textAr),
    image: str(d.image),
    buttons,
    order: Number(d.order) || 0,
    active: d.active === true,
  }
}

function normalizeProduct(id: string, d: any): Product {
  return {
    id,
    name: str(d.name),
    nameAr: str(d.nameAr),
    type: d.type === 'website' ? 'website' : 'app',
    repo: str(d.repo),
    site: str(d.site),
    order: Number(d.order) || 0,
    active: d.active === true,
  }
}

async function fetchCollection(kind: Kind): Promise<(Ad | Product)[]> {
  if (localMode) return localStore.list(kind)
  if (!isFirebaseConfigured) return []
  const cache = readCache()[kind]
  if (cache && Date.now() - cache.t < CACHE_TTL) return cache.list
  try {
    const base = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(firebaseConfig.projectId)}/databases/(default)/documents/${kind}`
    const res = await fetch(`${base}?key=${encodeURIComponent(firebaseConfig.apiKey)}&pageSize=100`)
    if (!res.ok) throw new Error('Firestore HTTP ' + res.status)
    const body = await res.json()
    const list = (body.documents ?? []).map((doc: any) => {
      const id = String(doc.name ?? '').split('/').pop() ?? ''
      const data = parseFields(doc.fields ?? {})
      return kind === 'ads' ? normalizeAd(id, data) : normalizeProduct(id, data)
    })
    writeCache(kind, list)
    return list
  } catch {
    // Network problem or rules not set up yet: show the last copy we had, if any.
    return cache?.list ?? []
  }
}

/** All ads (active and inactive), as stored. The alert shows only active ones, in order. */
export async function getAds(): Promise<Ad[]> {
  return (await fetchCollection('ads')) as Ad[]
}

/** All products (active and inactive), as stored. */
export async function getProducts(): Promise<Product[]> {
  return (await fetchCollection('products')) as Product[]
}
