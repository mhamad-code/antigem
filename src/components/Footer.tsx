import { A } from '@solidjs/router'
import { Discord, GitHub, Logo, WhatsApp } from './Brand'
import { site } from '~/lib/site'
import { t } from '~/lib/i18n'

export default function Footer() {
  return (
    <footer class="footer">
      <div class="container">
        <div class="footer-grid">
          <div class="footer-brand">
            <A href="/" class="brand">
              <Logo />
              <span>AntiGem</span>
            </A>
            <p>{t(
              'An AI coding workspace for Android. Five agents, a real Linux terminal, a code editor and a browser, in your pocket.',
              'مساحة عمل لكتابة الشيفرة بالذكاء الاصطناعي على Android. خمسة وكلاء، ومحطة طرفية Linux حقيقية، ومحرر شيفرة، ومتصفح، في جيبك.',
            )}</p>
            <div class="socials">
              <a class="icon-btn" href={site.repo} target="_blank" rel="noopener" aria-label="GitHub"><GitHub /></a>
              <a class="icon-btn" href={site.discord} target="_blank" rel="noopener" aria-label="Discord"><Discord /></a>
              <a class="icon-btn" href={site.whatsapp} target="_blank" rel="noopener" aria-label={t('WhatsApp community', 'مجتمع واتساب')}><WhatsApp /></a>
            </div>
          </div>
          <div>
            <h4>{t('Product', 'المنتج')}</h4>
            <ul>
              <li><A href="/showcase">{t('Showcase', 'معرض الصور')}</A></li>
              <li><A href="/how-it-works">{t('How it works', 'كيف يعمل')}</A></li>
              <li><a href={site.releases} target="_blank" rel="noopener">{t('Download', 'تنزيل')}</a></li>
              <li><a href={site.releases} target="_blank" rel="noopener">{t('Release notes', 'ملاحظات الإصدار')}</a></li>
            </ul>
          </div>
          <div>
            <h4>{t('Docs', 'الوثائق')}</h4>
            <ul>
              <li><A href="/docs/getting-started/installation">{t('Install', 'التثبيت')}</A></li>
              <li><A href="/docs/agents/overview">{t('Agents', 'الوكلاء')}</A></li>
              <li><A href="/docs/power-features/jarvis">Jarvis</A></li>
              <li><A href="/docs/help/troubleshooting">{t('Troubleshooting', 'حل المشكلات')}</A></li>
            </ul>
          </div>
          <div>
            <h4>{t('Community', 'المجتمع')}</h4>
            <ul>
              <li><a href={site.discord} target="_blank" rel="noopener">Discord</a></li>
              <li><a href={site.whatsapp} target="_blank" rel="noopener">WhatsApp</a></li>
              <li><a href={site.issues} target="_blank" rel="noopener">{t('Report a bug', 'الإبلاغ عن خطأ')}</a></li>
            </ul>
          </div>
          <div>
            <h4>{t('Build on it', 'ابنِ عليه')}</h4>
            <ul>
              <li><a href={site.vscode} target="_blank" rel="noopener">{t('VS Code extension', 'إضافة VS Code')}</a></li>
              <li><a href={site.pluginSdk} target="_blank" rel="noopener">{t('Plugin SDK', 'مجموعة تطوير الإضافات')}</a></li>
              <li><a href={site.repo} target="_blank" rel="noopener">{t('Source code', 'الشيفرة المصدرية')}</a></li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <span>© {new Date().getFullYear()} AntiGem · {t('Free and open source under', 'مجاني ومفتوح المصدر تحت')} {site.license}</span>
          <span>{t(site.tagline, 'جوهرة تتحدى الجاذبية.')}</span>
        </div>
      </div>
    </footer>
  )
}
