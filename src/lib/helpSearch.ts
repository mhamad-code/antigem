import { pages, sections, pagesAr, sectionsAr } from 'virtual:docs'
import { asset } from './site'
import { isAr } from './i18n'

const clean = (s: string) => s.toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
const normalize = (s: string) => clean(s)
  .replace(/\b(open code|git hub|git lab|anti gem|chat gpt)\b/g, m => m.replace(' ', ''))
  .replace(/\b(approvals?|permissions?)\b/g, 'permission')
  .replace(/\b(reconnect|reconnecting|reconnection)\b/g, 'connect')
  .replace(/\b(log in|login|sign in|signin)\b/g, 'signin')
  .replace(/\b(analyser|analyse|analyze|analyzer)\b/g, 'analyze')
  .replace(/\b(invalid credentials|invalid key|unauthorized|key rejected)\b/g, '401')
  .replace(/\b(thinking|reasoning|effort)\b/g, 'reasoning')
  .replace(/\b(files? manager|file explorer)\b/g, 'files')
  .replace(/\b(side bar|drawer)\b/g, 'sidebar')
  .replace(/\bspace analyze\b/g, 'storage analyze')
  .replace(/\b(can t|cant|unable to)\b/g, 'cannot')
  .replace(/\b(log out|logout|sign out|signout)\b/g, 'signout')
  .replace(/\b(api keys?|apikey)\b/g, 'api key')
  .replace(/\b(setup|set up)\b/g, 'setup')
  .replace(/\b(trash|dustbin)\b/g, 'recycle bin')

type BodyIndex = Record<string, Record<string, string>>
const makeEntries = (helpText: BodyIndex) => {
  const list = isAr ? pagesAr : pages
  const groups = isAr ? sectionsAr : sections
  return list.flatMap((p) => {
    const section = groups.find(s => s.slug === p.section)?.title ?? ''
    const synonyms = [p.label, ...p.aliases].map(normalize)
    return [{ id: '', text: p.title }, ...p.headings].map(h => {
      const body = helpText[p.slug]?.[h.id] ?? ''
      const label = normalize(h.text)
      const context = normalize(h.id ? p.title + ' ' + p.label : p.description + ' ' + p.label + ' ' + section)
      return {
        title: h.text, page: p.title, description: p.description, section, body,
        label, context, aliases: h.id ? [] : synonyms,
        literal: h.id ? [] : [p.label, ...p.aliases].map(clean),
        hay: [label, context, h.id ? '' : synonyms.join(' '), normalize(body)].join(' '),
        kind: h.id ? 'heading' as const : 'page' as const,
        href: '/docs/' + p.slug + '/' + (h.id ? '#' + h.id : ''),
      }
    })
  })
}

// Title and heading results are available while the full text loads or offline.
let entries = makeEntries({})
let fullText: Promise<void> | undefined
export function loadHelpText() {
  return fullText ??= fetch(asset(isAr ? 'docs/search.ar.json' : 'docs/search.json'))
    .then(r => {
      if (!r.ok) throw Error('Search data unavailable')
      return r.json()
    })
    .then(data => { entries = makeEntries(data) })
    .catch(err => { fullText = undefined; throw err })
}

const common = /\b(how|why|do|does|can|i|me|my|where|the|to|a|is|in|for|on|with|what|it|and|an|this|you)\b/g
export function findHelp(input: string) {
  const typed = clean(input)
  const raw = normalize(input)
  const query = raw.replace(common, ' ').replace(/\s+/g, ' ').trim() || raw
  const words = [...new Set(query.split(' ').filter(Boolean))]
  const ranked = []
  for (const e of entries) {
    if (!words.length && e.kind !== 'page') continue
    if (!words.every(w => e.hay.includes(w))) continue
    let score = e.label === query ? 145 : e.label.startsWith(query) ? 100 : e.label.includes(query) ? 80 : e.hay.includes(query) ? 45 : 0
    for (const w of words) score += e.label.includes(w) ? 12 : e.context.includes(w) ? 5 : 0
    if (query && e.literal.includes(typed)) score += 55
    if (query && e.aliases.includes(query)) score += 210
    else if (query && e.aliases.some(a => a.startsWith(query))) score += 65
    if (e.kind === 'page') score += 6
    if (e.href.startsWith('/docs/help/') && /\b(error|failed|offline|missing|cannot|stuck|refused)\b/.test(query)) score += 32
    if (e.label.includes(query)) score += 25
    // A matched label should beat an incidental match in long sample code.
    if (words.every(w => e.label.includes(w))) score += 12
    // Keep a section match more useful than dozens of hits for its parent title.
    if (e.kind === 'heading' && words.every(w => e.context.includes(w) && !e.label.includes(w))) score -= 55
    ranked.push({ e, score })
  }
  return ranked.sort((a, b) => b.score - a.score).slice(0, query ? 24 : 8).map(({ e }) => {
    let detail = e.kind === 'page' ? e.description || e.section : e.section + ' › ' + e.page
    const phrase = input.toLowerCase().trim()
    const body = e.body.toLowerCase()
    let pos = phrase ? body.indexOf(phrase) : -1
    if (pos < 0) {
      for (const w of words) {
        if (!e.label.includes(w) && body.includes(w)) { pos = body.indexOf(w); break }
      }
    }
    if (pos >= 0 && !e.label.includes(query) && !e.aliases.includes(query)) {
      const start = Math.max(0, pos - 32)
      detail = (e.kind === 'heading' ? e.page + ' · ' : '') + (start ? '…' : '') + e.body.slice(start, pos + 105)
    }
    return { href: e.href, kind: e.kind, title: e.title, detail }
  })
}
