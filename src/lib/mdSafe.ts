// Small, safe Markdown renderer for external text (APP_INFO files and GitHub release notes).
// Everything from the source is escaped first. Raw HTML never passes through. Links and images
// must be plain http(s) URLs, so javascript:, data: and other schemes are dropped.

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const safeUrl = (raw: string) => {
  const u = raw.trim()
  return /^https?:\/\/[^\s]+$/i.test(u) ? u : ''
}

function inline(src: string): string {
  const codes: string[] = []
  let s = esc(src).replace(/`([^`]+)`/g, (_m, code: string) => {
    codes.push(code)
    return `\u0001${codes.length - 1}\u0001`
  })
  s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+&quot;[^&]*&quot;)?\)/g, (_m, alt: string, url: string) => {
    const u = safeUrl(url)
    return u ? `<img src="${u}" alt="${alt}" loading="lazy" decoding="async">` : alt
  })
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+&quot;[^&]*&quot;)?\)/g, (_m, label: string, url: string) => {
    const u = safeUrl(url)
    return u ? `<a href="${u}" target="_blank" rel="noopener noreferrer">${label}</a>` : label
  })
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  s = s.replace(/(^|[\s(])\*([^*\n]+)\*/g, '$1<em>$2</em>')
  s = s.replace(/(^|[\s(])_([^_\n]+)_/g, '$1<em>$2</em>')
  s = s.replace(/\u0001(\d+)\u0001/g, (_m, i: string) => `<code>${codes[Number(i)]}</code>`)
  return s
}

/** Markdown text -> safe HTML. Supports headings, lists, quotes, rules, code blocks and inline styling. */
export function safeMarkdown(src: string): string {
  const lines = src.replace(/\r\n?/g, '\n').split('\n')
  const out: string[] = []
  let para: string[] = []
  let i = 0
  const flush = () => {
    if (!para.length) return
    out.push(`<p>${para.map(inline).join('<br>')}</p>`)
    para = []
  }
  while (i < lines.length) {
    const line = lines[i]
    if (/^\s*```/.test(line)) {
      flush()
      const code: string[] = []
      i++
      while (i < lines.length && !/^\s*```/.test(lines[i])) {
        code.push(lines[i])
        i++
      }
      i++
      out.push(`<pre><code>${esc(code.join('\n'))}</code></pre>`)
      continue
    }
    if (!line.trim()) {
      flush()
      i++
      continue
    }
    let m: RegExpExecArray | null
    if ((m = /^(#{1,6})\s+(.*)$/.exec(line))) {
      flush()
      const level = m[1].length
      out.push(`<h${level}>${inline(m[2].replace(/\s+#+\s*$/, ''))}</h${level}>`)
      i++
      continue
    }
    if (/^\s*(?:---+|\*\*\*+|___+)\s*$/.test(line)) {
      flush()
      out.push('<hr>')
      i++
      continue
    }
    if (/^\s*>\s?/.test(line)) {
      flush()
      const quote: string[] = []
      while (i < lines.length && /^\s*>\s?/.test(lines[i])) {
        quote.push(lines[i].replace(/^\s*>\s?/, ''))
        i++
      }
      out.push(`<blockquote>${safeMarkdown(quote.join('\n'))}</blockquote>`)
      continue
    }
    if (/^\s*[-*+]\s+/.test(line)) {
      flush()
      const items: string[] = []
      while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
        items.push(inline(lines[i].replace(/^\s*[-*+]\s+/, '')))
        i++
      }
      out.push(`<ul>${items.map((x) => `<li>${x}</li>`).join('')}</ul>`)
      continue
    }
    if (/^\s*\d+[.)]\s+/.test(line)) {
      flush()
      const items: string[] = []
      while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) {
        items.push(inline(lines[i].replace(/^\s*\d+[.)]\s+/, '')))
        i++
      }
      out.push(`<ol>${items.map((x) => `<li>${x}</li>`).join('')}</ol>`)
      continue
    }
    para.push(line)
    i++
  }
  flush()
  return out.join('\n')
}
