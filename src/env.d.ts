/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly SITE_BASE?: string
  readonly VITE_SITE_URL?: string
  readonly VITE_FIREBASE_API_KEY?: string
  readonly VITE_FIREBASE_AUTH_DOMAIN?: string
  readonly VITE_FIREBASE_PROJECT_ID?: string
  readonly VITE_FIREBASE_STORAGE_BUCKET?: string
  readonly VITE_FIREBASE_MESSAGING_SENDER_ID?: string
  readonly VITE_FIREBASE_APP_ID?: string
}

declare module 'virtual:docs' {
  import type { Component } from 'solid-js'
  export interface DocHeading {
    depth: number
    text: string
    id: string
  }
  export interface DocPage {
    /** URL part after /docs/, like `getting-started/installation`. */
    slug: string
    /** File path inside src/content/docs. */
    path: string
    kind: 'md' | 'tsx'
    title: string
    /** Shorter title for the sidebar (front matter `sidebar:`), else the title. */
    label: string
    description: string
    draft: boolean
    /** The app version the page was last checked against (front matter `updated:`), or ''. */
    updated: string
    section: string
    topic?: string
    aliases: string[]
    headings: DocHeading[]
    load: () => Promise<{ default: string | Component }>
  }
  export interface DocSection {
    slug: string
    title: string
  }
  export const pages: DocPage[]
  export const sections: DocSection[]
  /** The same lists for the Arabic pages (src/content/docs-ar). */
  export const pagesAr: DocPage[]
  export const sectionsAr: DocSection[]
  /** Names of the screenshots that exist (public/screens/480/<name>.webp). */
  export const screens: Set<string>
}
