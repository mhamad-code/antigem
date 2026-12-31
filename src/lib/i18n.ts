// Language support: English and Arabic. The language follows the device: the first language in the
// browser's preference list that this site ships is used, and any other device gets English.
export type Lang = 'en' | 'ar'

function detect(): Lang {
  if (typeof navigator === 'undefined') return 'en'
  const list = navigator.languages?.length ? navigator.languages : [navigator.language || 'en']
  const first = list.find((l) => /^(ar|en)(-|_|$)/i.test(l))
  if (first) return /^ar/i.test(first) ? 'ar' : 'en'
  return list.some((l) => /^ar/i.test(l)) ? 'ar' : 'en'
}

export const lang: Lang = detect()
export const isAr = lang === 'ar'
export const dir: 'rtl' | 'ltr' = isAr ? 'rtl' : 'ltr'

/** Pick the string for the current language. */
export const t = (en: string, ar: string) => (isAr ? ar : en)

/** Set the document language and direction (Arabic is right to left). */
export function applyLang() {
  const el = document.documentElement
  el.lang = lang
  el.dir = dir
}
