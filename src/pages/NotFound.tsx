import { A } from '@solidjs/router'
import ArrowLeft from 'lucide-solid/icons/arrow-left'
import { useTitle } from '~/lib/reveal'
import { t } from '~/lib/i18n'

export default function NotFound() {
  useTitle(t('Page not found · AntiGem', 'الصفحة غير موجودة · AntiGem'))
  return (
    <section class="not-found container">
      <div>
        <div class="code404 grad-text">404</div>
        <h1 style={{ 'font-size': 'clamp(1.5rem, 4vw, 2.2rem)', 'margin-top': '12px' }}>{t('This page defied gravity', 'هذه الصفحة تحدّت الجاذبية')}</h1>
        <p class="lead" style={{ margin: '12px auto 28px' }}>{t('It floated off somewhere. Try the docs search, or head back home.', 'لقد طارت إلى مكان ما. جرّب البحث في الوثائق، أو عد إلى الصفحة الرئيسية.')}</p>
        <A href="/" class="btn btn-primary">
          <ArrowLeft /> {t('Back home', 'العودة إلى الرئيسية')}
        </A>
      </div>
    </section>
  )
}
