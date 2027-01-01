import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import solid from 'vite-plugin-solid'
import docs from './plugins/docs.ts'

// The site is served from https://antigem.github.io/ (GitHub Pages of this repository, at the domain root), so the
// base path is /. To serve it under a sub-path instead, build with SITE_BASE=/<path>/ (and set VITE_SITE_URL in .env).
export default defineConfig({
  base: process.env.SITE_BASE ?? '/',
  plugins: [
    docs({
      dir: 'src/content/docs',
      arDir: 'src/content/docs-ar',
      // Pages that get their own index.html on build (docs pages are added automatically).
      routes: [
        { path: 'showcase', title: 'Showcase · AntiGem', description: 'Screenshots and a video tour of AntiGem: AI coding agents, a Linux terminal, a code editor and a browser on an Android phone.' },
        { path: 'how-it-works', title: 'How it works · AntiGem', description: 'How AntiGem runs Antigravity, Claude Code, OpenCode, Codex and DeepSeek Harness on Android: the app, the Go bridge, the Linux environment and MCP tools.' },
        { path: 'docs', title: 'Docs · AntiGem', description: 'Step-by-step guides for every part of AntiGem.' },
        { path: 'products', title: 'All our products · AntiGem', description: 'Apps and websites from the AntiGem team, with details, screenshots and downloads.' },
        { path: 'admin', title: 'Admin · AntiGem', description: 'Admin panel for the AntiGem website.' },
      ],
    }),
    solid(),
  ],
  resolve: {
    alias: { '~': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    target: 'es2020',
    modulePreload: { polyfill: false },
    reportCompressedSize: true,
  },
})
