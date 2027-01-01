// Public GitHub data for a product: APP_INFO.en.md / APP_INFO.ar.md from the repository root, and the
// icon, screenshots and downloads from its latest GitHub Release. Requests are cached in the browser.
// No token is used or shown: every request is an ordinary anonymous request to public endpoints.

export interface ReleaseAsset {
  name: string
  url: string
  size: number
}

export interface ReleaseInfo {
  tag: string
  name: string
  publishedAt: string
  url: string
  body: string
  assets: ReleaseAsset[]
  /** icon.png from the release assets, or ''. */
  icon: string
  /** Image assets other than icon.png. */
  screenshots: ReleaseAsset[]
  /** First .apk asset (universal, then arm64, else the first one), or null. */
  apk: ReleaseAsset | null
  /** Zip of the source code. */
  sourceZip: string
}

export interface RepoData {
  state: 'ok' | 'invalid' | 'not-found' | 'error'
  owner?: string
  repo?: string
  branch?: string
  htmlUrl?: string
  infoEn: string | null
  infoAr: string | null
  infoState: 'ok' | 'missing' | 'error'
  releaseState: 'ok' | 'missing' | 'error'
  release: ReleaseInfo | null
}

export interface RepoRef {
  owner: string
  repo: string
}

/** Reads `owner/repo` or a github.com URL. Returns null for anything else. */
export function parseRepo(input: string): RepoRef | null {
  const s = (input ?? '').trim()
  if (!s) return null
  const url = /^(?:https?:\/\/)?(?:www\.)?github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+?)(?:\.git)?(?:[/?#].*)?$/i.exec(s)
  const short = /^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)$/.exec(s)
  const m = url ?? short
  if (!m) return null
  return { owner: m[1], repo: m[2] }
}

/* ------------------------------------------------------------------ Cache */

const CACHE_PREFIX = 'ag-gh-v3:'
const TTL = 30 * 60 * 1000

function readCache(key: string): RepoData | null {
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + key)
    if (!raw) return null
    const entry = JSON.parse(raw) as { t: number; v: RepoData }
    if (!entry || Date.now() - entry.t > TTL) return null
    return entry.v
  } catch {
    return null
  }
}

function writeCache(key: string, value: RepoData) {
  try {
    localStorage.setItem(CACHE_PREFIX + key, JSON.stringify({ t: Date.now(), v: value }))
  } catch {}
}

/* --------------------------------------------------------------- Requests */

async function ghJson(path: string): Promise<any | null> {
  const res = await fetch('https://api.github.com' + path, {
    headers: { Accept: 'application/vnd.github+json' },
  })
  if (res.status === 404) return null
  if (!res.ok) throw new Error('GitHub HTTP ' + res.status)
  return res.json()
}

async function rawText(url: string): Promise<string | null> {
  const res = await fetch(url)
  if (res.status === 404) return null
  if (!res.ok) throw new Error('HTTP ' + res.status)
  return res.text()
}

const empty = (state: RepoData['state'], ref?: RepoRef): RepoData => ({
  state,
  owner: ref?.owner,
  repo: ref?.repo,
  infoEn: null,
  infoAr: null,
  infoState: 'missing',
  releaseState: 'missing',
  release: null,
})

async function fetchRepoData(ref: RepoRef): Promise<RepoData> {
  const slug = `${ref.owner}/${ref.repo}`
  let meta: any
  try {
    meta = await ghJson(`/repos/${slug}`)
  } catch {
    return empty('error', ref)
  }
  if (!meta) return empty('not-found', ref)

  const branch: string = meta.default_branch || 'main'

  const readInfo = async (name: 'en' | 'ar') => {
    try {
      return { ok: true as const, text: await rawText(`https://raw.githubusercontent.com/${slug}/${branch}/APP_INFO.${name}.md`) }
    } catch {
      return { ok: false as const, text: null }
    }
  }

  let releaseRaw: any = null
  let releaseFailed = false
  const infoPromise = Promise.all([readInfo('en'), readInfo('ar')])
  const releasePromise = ghJson(`/repos/${slug}/releases/latest`).catch(() => {
    releaseFailed = true
    return null
  })
  const [info, rel] = await Promise.all([infoPromise, releasePromise])
  releaseRaw = rel
  const [en, ar] = info

  const infoEn = en.text
  const infoAr = ar.text
  const infoState: RepoData['infoState'] =
    infoEn !== null || infoAr !== null ? 'ok' : en.ok && ar.ok ? 'missing' : 'error'

  let releaseState: RepoData['releaseState'] = 'missing'
  let release: ReleaseInfo | null = null
  if (releaseFailed) releaseState = 'error'
  else if (releaseRaw) {
    releaseState = 'ok'
    const assets: ReleaseAsset[] = (Array.isArray(releaseRaw.assets) ? releaseRaw.assets : []).map((a: any) => ({
      name: String(a.name ?? ''),
      url: String(a.browser_download_url ?? ''),
      size: Number(a.size) || 0,
    }))
    const isImage = /\.(png|jpe?g|webp|gif)$/i
    const iconAsset = assets.find((a) => a.name.toLowerCase() === 'icon.png')
    const screenshots = assets.filter((a) => isImage.test(a.name) && a.name.toLowerCase() !== 'icon.png')
    const apks = assets.filter((a) => /\.apk$/i.test(a.name))
    // Prefer the main phone app over chroot or x86_64 builds, and the universal build over one ABI.
    const notOther = (a: ReleaseAsset) => !/chroot|x86_64|x86-64|x86\b/i.test(a.name)
    const apk =
      apks.find((a) => notOther(a) && /universal/i.test(a.name)) ??
      apks.find((a) => notOther(a) && /arm64|v8a/i.test(a.name)) ??
      apks.find(notOther) ??
      apks.find((a) => /universal/i.test(a.name)) ??
      apks[0] ??
      null
    release = {
      tag: String(releaseRaw.tag_name ?? ''),
      name: String(releaseRaw.name ?? ''),
      publishedAt: String(releaseRaw.published_at ?? ''),
      url: String(releaseRaw.html_url ?? ''),
      body: String(releaseRaw.body ?? ''),
      assets,
      icon: iconAsset?.url ?? '',
      screenshots,
      apk,
      sourceZip: String(releaseRaw.zipball_url || `https://github.com/${slug}/archive/refs/heads/${branch}.zip`),
    }
  }

  return {
    state: 'ok',
    owner: ref.owner,
    repo: ref.repo,
    branch,
    htmlUrl: String(meta.html_url ?? `https://github.com/${slug}`),
    infoEn,
    infoAr,
    infoState,
    releaseState,
    release,
  }
}

const inflight = new Map<string, Promise<RepoData>>()

/** Loads the GitHub data of a repository. Never throws: problems become a state value. */
export function loadRepoData(input: string): Promise<RepoData> {
  const ref = parseRepo(input)
  if (!ref) return Promise.resolve(empty('invalid'))
  const key = `${ref.owner}/${ref.repo}`.toLowerCase()
  const cached = readCache(key)
  if (cached) return Promise.resolve(cached)
  const running = inflight.get(key)
  if (running) return running
  const job = fetchRepoData(ref)
    .then((data) => {
      inflight.delete(key)
      if (data.state === 'ok' || data.state === 'not-found') writeCache(key, data)
      return data
    })
    .catch(() => {
      inflight.delete(key)
      return empty('error', ref)
    })
  inflight.set(key, job)
  return job
}

/** The APP_INFO text in the visitor's language, with the other language as a fallback. */
export function infoText(data: RepoData | undefined, ar: boolean): string {
  if (!data || data.infoState !== 'ok') return ''
  return (ar ? data.infoAr || data.infoEn : data.infoEn || data.infoAr) || ''
}
