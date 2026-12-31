// Links and facts used across the site. Change them here.
export const site = {
  name: 'AntiGem',
  tagline: 'A gem that defies gravity.',
  repo: 'https://github.com/antigem/antigem',
  releases: 'https://github.com/antigem/antigem/releases',
  latest: 'https://github.com/antigem/antigem/releases/latest',
  issues: 'https://github.com/antigem/antigem/issues',
  discord: 'https://discord.gg/pJvvTDTc6G',
  whatsapp: 'https://chat.whatsapp.com/IGQX8q9zSVV0RarG70sclV',
  vscode: 'https://github.com/antigem/antigem_vscode_extension',
  pluginSdk: 'https://github.com/antigem/antigem/tree/standalone/extension_docs',
  video: 'https://github.com/user-attachments/assets/821731b9-9713-4988-b358-09dc62aef006',
  /** This website's own repository. */
  websiteRepo: 'https://github.com/antigem/antigem.github.io',
  /** "Edit this page" links: this + the page's path inside src/content/docs. */
  editDocs: 'https://github.com/antigem/antigem.github.io/edit/main/src/content/docs/',
  /** The same for the Arabic pages, inside src/content/docs-ar. */
  editDocsAr: 'https://github.com/antigem/antigem.github.io/edit/main/src/content/docs-ar/',
  /** The app's version and changelog, read in the browser for the "New version" badge. */
  versionJson: 'https://raw.githubusercontent.com/antigem/antigem/standalone/version.json',
  minAndroid: 'Android 7.0+',
  license: 'GPLv3',
}

/** URL of a file in public/, with the site's base path in front. */
export const asset = (path: string) => import.meta.env.BASE_URL + path.replace(/^\//, '')

/** The base path without the trailing slash, like `/antigem` ('' at the domain root). */
export const BASE = import.meta.env.BASE_URL.replace(/\/$/, '')
/** The router's location.pathname includes the base; this gives the path inside the site, like `/docs`. */
export const stripBase = (path: string) => (BASE && path.startsWith(BASE) ? path.slice(BASE.length) || '/' : path)

/** Retain the narrow article view while following help links in an app WebView. */
export function isReader(pathname: string, search: string) {
  return /^\/docs(\/|$)/.test(stripBase(pathname)) && new URLSearchParams(search).get('embed') === '1'
}

export function readerLink(href: string) {
  const [path, hash] = href.split('#')
  return path + (path.includes('?') ? '&' : '?') + 'embed=1' + (hash ? '#' + hash : '')
}
