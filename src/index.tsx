/* @refresh reload */
import { render } from 'solid-js/web'
import { Route, Router } from '@solidjs/router'
import { lazy } from 'solid-js'
import '@fontsource-variable/inter'
import './styles/themes.css'
import './styles/base.css'
import './styles/rtl.css'
import App from './App'
import Home from './pages/Home'
import { BASE } from './lib/site'
import { applyLang } from './lib/i18n'

applyLang()

// The site used to live under /antigem/ (https://antigem.github.io/antigem/): send old links to the same page here.
if (BASE === '' && /^\/antigem(\/|$)/.test(location.pathname)) {
  location.replace((location.pathname.replace(/^\/antigem/, '') || '/') + location.search + location.hash)
}

// The home page is in the main bundle; every other page loads when it is first opened.
const Showcase = lazy(() => import('./pages/Showcase'))
const HowItWorks = lazy(() => import('./pages/HowItWorks'))
const DocsLayout = lazy(() => import('./pages/docs/DocsLayout'))
const DocsIndex = lazy(() => import('./pages/docs/DocsIndex'))
const DocPage = lazy(() => import('./pages/docs/DocPage'))
const Products = lazy(() => import('./pages/Products'))
const ProductPage = lazy(() => import('./pages/ProductPage'))
const Admin = lazy(() => import('./pages/Admin'))
const NotFound = lazy(() => import('./pages/NotFound'))

render(
  () => (
    <Router root={App} base={BASE}>
      <Route path="/" component={Home} />
      <Route path="/showcase" component={Showcase} />
      <Route path="/how-it-works" component={HowItWorks} />
      <Route path="/products" component={Products} />
      <Route path="/products/:id" component={ProductPage} />
      <Route path="/admin" component={Admin} />
      <Route path="/docs" component={DocsLayout}>
        <Route path="/" component={DocsIndex} />
        <Route path="/*slug" component={DocPage} />
      </Route>
      <Route path="*404" component={NotFound} />
    </Router>
  ),
  document.getElementById('root')!,
)
