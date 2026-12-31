// Vite plugin for the docs.
//
// * Finds every page in the docs folder: `.md` files (Markdown) and `.tsx` files (Solid components).
//   Folders are the sidebar groups; a number in front of a file or folder name sets its order and is
//   left out of the URL:  01-getting-started/02-installation.md  ->  /docs/getting-started/installation
// * The same tree in `arDir` (src/content/docs-ar) holds the Arabic pages. Both languages have the same
//   slugs and URLs; the site shows the one that matches the device language.
// * `import { pages, sections, pagesAr, sectionsAr } from 'virtual:docs'` gives the sidebar, search index
//   and a loader per page for each language.
// * Compiles `.md` files to HTML at build time.
// * On build, writes an index.html for every route (with its own title and description), so links shared
//   from GitHub Pages open the right page directly and show a proper preview.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative, resolve, sep } from 'node:path'
import matter from 'gray-matter'
import type { Plugin, ResolvedConfig } from 'vite'
import { lex, renderMarkdown } from './markdown.ts'

interface Page {
  file: string
  rel: string
  slug: string
  kind: 'md' | 'tsx'
  title: string
  label: string
  description: string
  draft: boolean
  /** The app version the page was last checked against (front matter `updated:`). */
  updated: string
  section: string
  topic?: string
  aliases: string[]
  headings: { depth: number; text: string; id: string }[]
}
interface Section {
  slug: string
  title: string
}

const SEARCH_FILE = 'docs/search.json'
const SEARCH_FILE_AR = 'docs/search.ar.json'
const VIRTUAL = 'virtual:docs'
const RESOLVED = '\0' + VIRTUAL
const stripOrder = (s: string) => s.replace(/^\d+[-_. ]+/, '')
const pretty = (s: string) => {
  const t = stripOrder(s).replace(/[-_]+/g, ' ').trim()
  return t.charAt(0).toUpperCase() + t.slice(1)
}

/** Front matter of a .tsx page: a block comment at the very top holding YAML between --- lines. */
function tsxFrontMatter(src: string): Record<string, any> {
  const m = /^\s*\/\*+\s*\n?\s*---\s*\n([\s\S]*?)\n\s*---\s*\*+\*\//.exec(src)
  return m ? matter(`---\n${m[1]}\n---\n`).data : {}
}

export default function docs(opts: { dir: string; arDir?: string; routes?: { path: string; title: string; description?: string }[] }): Plugin {
  let config: ResolvedConfig
  let root = ''
  let arRoot = ''
  let pages: Page[] = []
  let sections: Section[] = []
  let pagesAr: Page[] = []
  let sectionsAr: Section[] = []
  // Loaded only by the search dialog. URLs and source paths are not part of the text.
  let helpText: Record<string, Record<string, string>> = {}
  let helpTextAr: Record<string, Record<string, string>> = {}
  /** Links to docs pages that don't exist, found while building: the build fails with the list. */
  const brokenLinks = new Set<string>()

  /** Reads one docs folder (English or Arabic). */
  const scanDir = (dir: string, label: string) => {
    const files: string[] = []
    const walk = (d: string) => {
      for (const name of readdirSync(d)) {
        if (name.startsWith('_') || name.startsWith('.')) continue
        const full = join(d, name)
        if (statSync(full).isDirectory()) walk(full)
        else if (/\.(md|tsx)$/.test(name)) files.push(full)
      }
    }
    if (existsSync(dir)) walk(dir)
    files.sort((a, b) => relative(dir, a).localeCompare(relative(dir, b), undefined, { numeric: true }))

    const text: Record<string, Record<string, string>> = {}
    const seen = new Map<string, Section>()
    const order = new Map<string, { topic: string; position: number }>()
    const list: Page[] = files.map((file): Page => {
      const rel = relative(dir, file).split(sep).join('/')
      const parts = rel.replace(/\.(md|tsx)$/, '').split('/')
      const slugParts = parts.map(stripOrder)
      if (slugParts.at(-1) === 'index') slugParts.pop()
      const slug = slugParts.join('/')
      const folder = parts.length > 1 ? parts[0] : ''
      const sectionSlug = folder ? stripOrder(folder) : ''
      if (!seen.has(sectionSlug)) {
        const metaFile = join(dir, folder, '_meta.json')
        let meta = folder && existsSync(metaFile) ? JSON.parse(readFileSync(metaFile, 'utf8')) : {}
        // Arabic pages fall back to the English _meta.json when a folder has none yet.
        if (folder && (!existsSync(metaFile) && dir === arRoot && existsSync(join(root, folder, '_meta.json')))) {
          meta = JSON.parse(readFileSync(join(root, folder, '_meta.json'), 'utf8'))
        }
        for (const [topic, names] of Object.entries<string[]>(meta.groups ?? {})) {
          for (const name of names) {
            const key = sectionSlug + '/' + name
            if (order.has(key)) throw Error('Duplicate sidebar entry ' + key)
            order.set(key, { topic, position: order.size })
          }
        }
        seen.set(sectionSlug, { slug: sectionSlug, title: meta.title ?? (folder ? pretty(folder) : '') })
      }
      const src = readFileSync(file, 'utf8')
      const kind = file.endsWith('.md') ? 'md' : 'tsx'
      let data: Record<string, any>
      let headings: Page['headings'] = []
      try {
        if (kind === 'md') {
          const fm = matter(src)
          data = fm.data
          const parsed = lex(fm.content)
          headings = parsed.headings
          const blocks = new Map<string, string[]>()
          let id = ''
          parsed.md.walkTokens(parsed.tokens, (t) => {
            if (t.type === 'heading' && (t.depth === 2 || t.depth === 3)) {
              id = (t as typeof t & { id: string }).id
            } else if ((t.type === 'text' && !t.tokens?.length) || t.type === 'codespan' || t.type === 'image') {
              if (!blocks.has(id)) blocks.set(id, [])
              blocks.get(id)!.push(t.text)
            } else if (t.type === 'container' && t.kind === 'details') {
              if (!blocks.has(id)) blocks.set(id, [])
              blocks.get(id)!.push(t.info)
            }
          })
          text[slug] = Object.fromEntries([...blocks].map(([key, lines]) => [key, lines.join(' ').replace(/\s+/g, ' ').trim()]))
          if (!data.title) data.title = /^#\s+(.+)$/m.exec(fm.content)?.[1]
        } else {
          data = tsxFrontMatter(src)
        }
      } catch (e) {
        // Keep the site running; the page shows with a title made from its file name.
        console.error(`\n[docs] Couldn't read the front matter of ${label}/${rel}: ${(e as Error).message.split('\n')[0]}\n       Tip: put a value in quotes if it contains ": ".\n`)
        data = {}
      }
      const title = String(data.title ?? pretty(parts.at(-1)!))
      return {
        file,
        rel,
        slug,
        kind,
        title,
        label: String(data.sidebar ?? title),
        description: String(data.description ?? ''),
        draft: !!data.draft,
        updated: data.updated == null ? '' : String(data.updated),
        section: sectionSlug,
        topic: order.get(slug)?.topic,
        aliases: Array.isArray(data.aliases) ? data.aliases.map(String) : [],
        headings,
      }
    })
    const list2 = [...seen.values()]
    // Grouping affects navigation only. Existing URLs and source-relative links remain stable.
    const rank = (p: Page) => order.get(p.slug)?.position ?? order.size
    const sectionRank = new Map(list2.map((s, i) => [s.slug, i]))
    list.sort((a, b) => sectionRank.get(a.section)! - sectionRank.get(b.section)! || rank(a) - rank(b))
    const known = new Set(list.map(p => p.slug))
    // Arabic pages that are not translated yet fall back to English, so only English must match its sidebar.
    if (label === 'en') for (const key of order.keys()) if (!known.has(key)) throw Error('Unknown sidebar entry ' + label + '/' + key)
    return { pages: list, sections: list2, helpText: text }
  }

  const scan = () => {
    const en = scanDir(root, 'en')
    pages = en.pages
    sections = en.sections
    helpText = en.helpText
    if (arRoot && existsSync(arRoot)) {
      const ar = scanDir(arRoot, 'ar')
      // Same order and sections as English. A page that is not translated yet shows the English one.
      const bySlug = new Map(ar.pages.map(p => [p.slug, p]))
      pagesAr = pages.map(p => bySlug.get(p.slug) ?? p)
      for (const p of ar.pages) if (!pages.some(e => e.slug === p.slug)) pagesAr.push(p)
      sectionsAr = sections.map(s => ar.sections.find(a => a.slug === s.slug) ?? s)
      for (const s of ar.sections) if (!sections.some(e => e.slug === s.slug)) sectionsAr.push(s)
      helpTextAr = ar.helpText
    } else {
      pagesAr = pages
      sectionsAr = sections
      helpTextAr = helpText
    }
  }

  const routeList = () => [
    ...(opts.routes ?? []),
    ...pages.map((p) => ({ path: `docs/${p.slug}`, title: `${p.title} · AntiGem docs`, description: p.description })),
  ]

  return {
    name: 'antigem-docs',
    enforce: 'pre',
    configResolved(c) {
      config = c
      root = resolve(c.root, opts.dir)
      arRoot = opts.arDir ? resolve(c.root, opts.arDir) : ''
      scan()
    },
    resolveId(id) {
      if (id === VIRTUAL) return RESOLVED
    },
    load(id) {
      if (id !== RESOLVED) return
      const listOf = (list: Page[]) => list.map((p) => {
        const { file, rel, headings, ...meta } = p
        return `{...${JSON.stringify({ ...meta, path: rel, headings })}, load: () => import(${JSON.stringify(file)})}`
      })
      // The screenshots that exist (public/screens/480/<name>.webp), so <Shot> in .tsx pages can leave out the
      // missing ones like the Markdown pages do.
      const shotDir = join(config.publicDir, 'screens/480')
      const screens = existsSync(shotDir)
        ? readdirSync(shotDir).filter((f) => f.endsWith('.webp')).map((f) => f.slice(0, -5))
        : []
      return (
        `export const sections = ${JSON.stringify(sections)};\n` +
        `export const pages = [\n${listOf(pages).join(',\n')}\n];\n` +
        `export const sectionsAr = ${JSON.stringify(sectionsAr)};\n` +
        `export const pagesAr = [\n${listOf(pagesAr).join(',\n')}\n];\n` +
        `export const screens = new Set(${JSON.stringify(screens)});\n`
      )
    },
    async transform(code, id) {
      const isAr = !!arRoot && id.startsWith(arRoot)
      if (!id.endsWith('.md') || (!id.startsWith(root) && !isAr)) return
      let content = code
      try {
        content = matter(code).content
      } catch (e) {
        this.error(`Bad front matter in ${relative(isAr ? arRoot : root, id)}: ${(e as Error).message.split('\n')[0]} (put the value in quotes if it contains ": ")`)
      }
      const list = isAr ? pagesAr : pages
      const { html } = await renderMarkdown(content, {
        file: id,
        base: config.base,
        publicDir: config.publicDir,
        slugOf: (abs) => list.find((p) => p.file === abs)?.slug,
        dev: config.command === 'serve',
        lang: isAr ? 'ar' : 'en',
        onBrokenLink: (href) => brokenLinks.add(`${(isAr ? 'ar/' : '') + relative(isAr ? arRoot : root, id)}: "${href}"`),
      })
      return { code: `export default ${JSON.stringify(html)};`, map: null }
    },
    buildEnd() {
      if (config.command !== 'build' || !brokenLinks.size) return
      this.error(`Links to docs pages that don't exist:\n  ${[...brokenLinks].sort().join('\n  ')}`)
    },
    configureServer(server) {
      const send = (res: any, data: unknown) => {
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify(data))
      }
      server.middlewares.use(config.base + SEARCH_FILE, (_req, res) => send(res, helpText))
      server.middlewares.use(config.base + SEARCH_FILE_AR, (_req, res) => send(res, helpTextAr))
      const refresh = (file: string) => {
        if (!file.startsWith(root) && !(arRoot && file.startsWith(arRoot))) return
        scan()
        const mod = server.moduleGraph.getModuleById(RESOLVED)
        if (mod) server.moduleGraph.invalidateModule(mod)
        server.ws.send({ type: 'full-reload' })
      }
      server.watcher.on('add', refresh)
      server.watcher.on('unlink', refresh)

      // A screenshot added or removed (`pnpm images` writes public/screens/): render the pages again, so a
      // placeholder turns into the picture (or back) without editing the page.
      const screens = join(config.publicDir, 'screens')
      server.watcher.add(screens)
      let timer: ReturnType<typeof setTimeout> | undefined
      const screensChanged = (file: string) => {
        if (!file.startsWith(screens)) return
        clearTimeout(timer)
        timer = setTimeout(() => {
          for (const mod of server.moduleGraph.idToModuleMap.values()) {
            const md = mod.id?.endsWith('.md') && (mod.id.startsWith(root) || (arRoot && mod.id.startsWith(arRoot)))
            if (mod.id === RESOLVED || md) server.moduleGraph.invalidateModule(mod)
          }
          server.ws.send({ type: 'full-reload' })
        }, 300)
      }
      for (const ev of ['add', 'change', 'unlink'] as const) server.watcher.on(ev, screensChanged)
    },
    handleHotUpdate(ctx) {
      // A page's title, description or headings may have changed: rebuild the index too.
      const inDocs = ctx.file.startsWith(root) || (!!arRoot && ctx.file.startsWith(arRoot))
      if (!inDocs || !/\.(md|tsx|json)$/.test(ctx.file)) return
      scan()
      const mod = ctx.server.moduleGraph.getModuleById(RESOLVED)
      if (mod) ctx.server.moduleGraph.invalidateModule(mod)
      ctx.server.ws.send({ type: 'full-reload' })
      return []
    },
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const index = bundle['index.html']
        if (!index || index.type !== 'asset') return
        const html = String(index.source)
        const attr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
        const site = config.env.VITE_SITE_URL as string | undefined
        for (const r of routeList()) {
          let out = html.replace(/<title>[^<]*<\/title>/, `<title>${attr(r.title)}</title>`)
          if (r.description) {
            out = out
              .replace(/(<meta name="description" content=")[^"]*"/, `$1${attr(r.description)}"`)
              .replace(/(<meta property="og:description" content=")[^"]*"/, `$1${attr(r.description)}"`)
          }
          out = out.replace(/(<meta property="og:title" content=")[^"]*"/, `$1${attr(r.title)}"`)
          if (site) {
            const url = `${site.replace(/\/$/, '')}/${r.path}/`
            out = out
              .replace(/(<link rel="canonical" href=")[^"]*"/, `$1${url}"`)
              .replace(/(<meta property="og:url" content=")[^"]*"/, `$1${url}"`)
          }
          this.emitFile({ type: 'asset', fileName: `${r.path}/index.html`, source: out })
        }
        this.emitFile({ type: 'asset', fileName: SEARCH_FILE, source: JSON.stringify(helpText) })
        this.emitFile({ type: 'asset', fileName: SEARCH_FILE_AR, source: JSON.stringify(helpTextAr) })
        // Manifest consumers resolve paths against the deployment root. Keep raw Markdown
        // beside its siblings, so source-relative references still identify the same file.
        const emitContent = (list: Page[], folder: string) =>
          list.filter(p => p.kind === 'md' && p.rel && existsSync(p.file)).map(p => {
            const fileName = folder + '/' + p.rel
            this.emitFile({ type: 'asset', fileName, source: readFileSync(p.file, 'utf8') })
            return { slug: p.slug, section: p.section, topic: p.topic, aliases: p.aliases, title: p.title, description: p.description,
              path: fileName, url: 'docs/' + p.slug + '/', headings: p.headings }
          })
        const articles = emitContent(pages, 'docs/content')
        this.emitFile({ type: 'asset', fileName: 'docs/manifest.json', source: JSON.stringify({ schema: 1, sections, articles }) })
        const articlesAr = emitContent(pagesAr, 'docs/content-ar')
        this.emitFile({ type: 'asset', fileName: 'docs/manifest.ar.json', source: JSON.stringify({ schema: 1, lang: 'ar', sections: sectionsAr, articles: articlesAr }) })
        // Retired articles stay out of navigation, search and the reader manifest.
        // Send old shared URLs to the corresponding visible choice or setup page.
        for (const [old, current] of Object.entries({
          'agents/deepseek-harness': 'agents/overview',
          'plugin-sdk/google-flow': 'plugin-sdk/overview',
          'power-features/android-development': 'settings/device-tools',
          'guides/build-an-apk': 'guides/build-a-web-app',
        })) {
          const url = attr(config.base + 'docs/' + current + '/')
          this.emitFile({ type: 'asset', fileName: 'docs/' + old + '/index.html',
            source: `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=${url}"><title>AntiGem docs</title><a href="${url}">Open the current guide</a></html>` })
        }
        // GitHub Pages serves 404.html for unknown paths: the app shows its own "not found" page.
        this.emitFile({ type: 'asset', fileName: '404.html', source: html })
      },
    },
  }
}
