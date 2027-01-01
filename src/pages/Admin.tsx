import { createEffect, createSignal, For, onCleanup, onMount, Show } from 'solid-js'
import { createStore } from 'solid-js/store'
import type { User } from 'firebase/auth'
import Plus from 'lucide-solid/icons/plus'
import Trash2 from 'lucide-solid/icons/trash'
import Pencil from 'lucide-solid/icons/pencil'
import ArrowUp from 'lucide-solid/icons/arrow-up'
import ArrowDown from 'lucide-solid/icons/arrow-down'
import Eye from 'lucide-solid/icons/eye'
import EyeOff from 'lucide-solid/icons/eye-off'
import LogOut from 'lucide-solid/icons/log-out'
import Copy from 'lucide-solid/icons/copy'
import Save from 'lucide-solid/icons/save'
import ShieldCheck from 'lucide-solid/icons/shield-check'
import {
  adText,
  adTitle,
  clearCatalogCache,
  localStore,
  productName,
  type Ad,
  type AdButton,
  type Product,
  type ProductKind,
} from '~/lib/catalog'
import { isFirebaseConfigured, localMode } from '~/lib/firebaseConfig'
import {
  authErrorMessage,
  deleteItem,
  loadAdminLists,
  saveItem,
  saveOrder,
  signIn,
  signOutAdmin,
  watchAuth,
  type AdminKind,
} from '~/lib/adminFirebase'
import { parseRepo } from '~/lib/github'
import { t } from '~/lib/i18n'
import { useTitle } from '~/lib/reveal'
import '~/styles/features.css'

type Editing = { kind: AdminKind; item: Ad | Product | null } | null

const sortByOrder = <T extends { order: number }>(list: T[]) => [...list].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
const nextOrder = (list: { order: number }[]) => list.reduce((max, i) => Math.max(max, Number(i.order) || 0), 0) + 1

function errorText(e: unknown): string {
  const code = String((e as { code?: string })?.code ?? '')
  if (code.includes('permission-denied')) {
    return t(
      'Firestore refused the write. Check that the rules include your account UID.',
      'رفضت Firestore الكتابة. تحقق من أن القواعد تتضمن UID حسابك.',
    )
  }
  if (code.includes('unavailable') || code.includes('network')) {
    return t('Network error. Check your connection and try again.', 'خطأ في الشبكة. تحقق من اتصالك وأعد المحاولة.')
  }
  return t('Could not save. Check your connection and try again.', 'تعذّر الحفظ. تحقق من اتصالك وأعد المحاولة.')
}

/* ------------------------------------------------------------------ Forms */

const Field = (props: { label: string; hint?: string; children: any }) => (
  <label class="field">
    <span>{props.label}</span>
    {props.children}
    <Show when={props.hint}>
      <small>{props.hint}</small>
    </Show>
  </label>
)

function AdForm(props: {
  initial: Ad | null
  onSave: (data: any) => Promise<void>
  onCancel: () => void
}) {
  const [f, setF] = createStore({
    title: props.initial?.title ?? '',
    titleAr: props.initial?.titleAr ?? '',
    text: props.initial?.text ?? '',
    textAr: props.initial?.textAr ?? '',
    image: props.initial?.image ?? '',
    buttons: (props.initial?.buttons ?? []).map((b) => ({ ...b })) as AdButton[],
    active: props.initial?.active ?? true,
  })
  const [err, setErr] = createSignal('')
  const [busy, setBusy] = createSignal(false)

  const setButton = (i: number, key: keyof AdButton, value: string) =>
    setF('buttons', (list) => list.map((b, n) => (n === i ? { ...b, [key]: value } : b)))
  const addButton = () => setF('buttons', (list) => [...list, { label: '', labelAr: '', url: '' }])
  const removeButton = (i: number) => setF('buttons', (list) => list.filter((_, n) => n !== i))

  const submit = async (e: Event) => {
    e.preventDefault()
    if (!f.title.trim() && !f.titleAr.trim()) {
      setErr(t('Add a title in English or Arabic.', 'أضف عنوانًا بالإنجليزية أو العربية.'))
      return
    }
    if (f.image.trim() && !/^https?:\/\//i.test(f.image.trim())) {
      setErr(t('The image must be a link starting with http:// or https://.', 'يجب أن يكون رابط الصورة يبدأ بـ http:// أو https://.'))
      return
    }
    const buttons = f.buttons
      .map((b) => ({ label: b.label.trim(), labelAr: b.labelAr.trim(), url: b.url.trim() }))
      .filter((b) => b.url || b.label || b.labelAr)
    for (const b of buttons) {
      if (!/^(https?:\/\/|\/)/i.test(b.url)) {
        setErr(t('Each button needs a link starting with https:// or /.', 'كل زر يحتاج رابطًا يبدأ بـ https:// أو /.'))
        return
      }
      if (!b.label && !b.labelAr) {
        setErr(t('Each button needs a label.', 'كل زر يحتاج إلى نص.'))
        return
      }
    }
    setBusy(true)
    setErr('')
    try {
      await props.onSave({
        id: props.initial?.id,
        title: f.title.trim(),
        titleAr: f.titleAr.trim(),
        text: f.text.trim(),
        textAr: f.textAr.trim(),
        image: f.image.trim(),
        buttons,
        active: f.active,
        order: props.initial?.order ?? 0,
      })
    } catch (e) {
      setErr(e instanceof Error && e.message ? e.message : errorText(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form class="panel admin-form" onSubmit={submit}>
      <h3 class="admin-form-title">{props.initial ? t('Edit ad', 'تعديل الإعلان') : t('New ad', 'إعلان جديد')}</h3>
      <div class="form-grid">
        <Field label={t('Title (English)', 'العنوان (بالإنجليزية)')}>
          <input value={f.title} onInput={(e) => setF('title', e.currentTarget.value)} dir="ltr" />
        </Field>
        <Field label={t('Title (Arabic)', 'العنوان (بالعربية)')}>
          <input value={f.titleAr} onInput={(e) => setF('titleAr', e.currentTarget.value)} dir="rtl" />
        </Field>
        <Field label={t('Description (English)', 'الوصف (بالإنجليزية)')}>
          <textarea rows={3} value={f.text} onInput={(e) => setF('text', e.currentTarget.value)} dir="ltr" />
        </Field>
        <Field label={t('Description (Arabic)', 'الوصف (بالعربية)')}>
          <textarea rows={3} value={f.textAr} onInput={(e) => setF('textAr', e.currentTarget.value)} dir="rtl" />
        </Field>
        <Field label={t('Image link', 'رابط الصورة')} hint={t('Optional. A direct https:// link to the image.', 'اختياري. رابط https:// مباشر للصورة.')}>
          <input value={f.image} onInput={(e) => setF('image', e.currentTarget.value)} dir="ltr" placeholder="https://…" />
        </Field>
      </div>

      <div class="admin-buttons">
        <div class="admin-buttons-head">
          <strong>{t('Buttons', 'الأزرار')}</strong>
          <button type="button" class="btn btn-ghost btn-sm" onClick={addButton} disabled={f.buttons.length >= 4}>
            <Plus /> {t('Add button', 'أضف زرًا')}
          </button>
        </div>
        <Show when={f.buttons.length} fallback={<p class="panel-note">{t('No buttons yet.', 'لا توجد أزرار بعد.')}</p>}>
          <For each={f.buttons}>
            {(b, i) => (
              <div class="admin-button-row">
                <input
                  value={b.label}
                  onInput={(e) => setButton(i(), 'label', e.currentTarget.value)}
                  placeholder={t('Label (English)', 'النص (بالإنجليزية)')}
                  aria-label={t('Button label (English)', 'نص الزر (بالإنجليزية)')}
                  dir="ltr"
                />
                <input
                  value={b.labelAr}
                  onInput={(e) => setButton(i(), 'labelAr', e.currentTarget.value)}
                  placeholder={t('Label (Arabic)', 'النص (بالعربية)')}
                  aria-label={t('Button label (Arabic)', 'نص الزر (بالعربية)')}
                  dir="rtl"
                />
                <input
                  value={b.url}
                  onInput={(e) => setButton(i(), 'url', e.currentTarget.value)}
                  placeholder="https://…"
                  aria-label={t('Button link', 'رابط الزر')}
                  dir="ltr"
                />
                <button type="button" class="icon-btn" aria-label={t('Remove button', 'احذف الزر')} onClick={() => removeButton(i())}>
                  <Trash2 />
                </button>
              </div>
            )}
          </For>
        </Show>
      </div>

      <label class="check-row">
        <input type="checkbox" checked={f.active} onChange={(e) => setF('active', e.currentTarget.checked)} />
        {t('Active (shown on the site)', 'مفعّل (يظهر على الموقع)')}
      </label>

      <Show when={err()}>
        <p class="form-error" role="alert">{err()}</p>
      </Show>
      <div class="form-actions">
        <button type="submit" class="btn btn-primary btn-sm" disabled={busy()}>
          <Save /> {busy() ? t('Saving…', 'جارٍ الحفظ…') : t('Save', 'حفظ')}
        </button>
        <button type="button" class="btn btn-ghost btn-sm" onClick={() => props.onCancel()}>
          {t('Cancel', 'إلغاء')}
        </button>
      </div>
    </form>
  )
}

function ProductForm(props: {
  initial: Product | null
  onSave: (data: any) => Promise<void>
  onCancel: () => void
}) {
  const [f, setF] = createStore({
    name: props.initial?.name ?? '',
    nameAr: props.initial?.nameAr ?? '',
    type: (props.initial?.type ?? 'app') as ProductKind,
    repo: props.initial?.repo ?? '',
    site: props.initial?.site ?? '',
    active: props.initial?.active ?? true,
  })
  const [err, setErr] = createSignal('')
  const [busy, setBusy] = createSignal(false)

  const submit = async (e: Event) => {
    e.preventDefault()
    if (!f.name.trim() && !f.nameAr.trim()) {
      setErr(t('Add a name in English or Arabic.', 'أضف اسمًا بالإنجليزية أو العربية.'))
      return
    }
    const repo = f.repo.trim()
    const site = f.site.trim()
    if (repo && !parseRepo(repo)) {
      setErr(t('The repository link must look like https://github.com/owner/repo.', 'يجب أن يكون رابط المستودع مثل https://github.com/owner/repo.'))
      return
    }
    if (site && !/^https?:\/\//i.test(site)) {
      setErr(t('The website link must start with http:// or https://.', 'يجب أن يبدأ رابط الموقع بـ http:// أو https://.'))
      return
    }
    if (f.type === 'app' && !repo) {
      setErr(t('An app needs a GitHub repository link.', 'التطبيق يحتاج رابط مستودع GitHub.'))
      return
    }
    if (f.type === 'website' && !site) {
      setErr(t('A website needs a website link.', 'الموقع يحتاج رابط موقع.'))
      return
    }
    setBusy(true)
    setErr('')
    try {
      await props.onSave({
        id: props.initial?.id,
        name: f.name.trim(),
        nameAr: f.nameAr.trim(),
        type: f.type,
        repo,
        site,
        active: f.active,
        order: props.initial?.order ?? 0,
      })
    } catch (e) {
      setErr(e instanceof Error && e.message ? e.message : errorText(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form class="panel admin-form" onSubmit={submit}>
      <h3 class="admin-form-title">{props.initial ? t('Edit product', 'تعديل المنتج') : t('New product', 'منتج جديد')}</h3>
      <div class="form-grid">
        <Field label={t('Name (English)', 'الاسم (بالإنجليزية)')}>
          <input value={f.name} onInput={(e) => setF('name', e.currentTarget.value)} dir="ltr" />
        </Field>
        <Field label={t('Name (Arabic)', 'الاسم (بالعربية)')}>
          <input value={f.nameAr} onInput={(e) => setF('nameAr', e.currentTarget.value)} dir="rtl" />
        </Field>
        <Field label={t('Type', 'النوع')}>
          <select value={f.type} onChange={(e) => setF('type', e.currentTarget.value as ProductKind)}>
            <option value="app">{t('App', 'تطبيق')}</option>
            <option value="website">{t('Website', 'موقع')}</option>
          </select>
        </Field>
        <Field
          label={t('Repository link', 'رابط المستودع')}
          hint={t('Public GitHub repository. Its APP_INFO.en.md / APP_INFO.ar.md and latest release are shown on the product page.', 'مستودع GitHub عام. تُعرض ملفات APP_INFO.en.md / APP_INFO.ar.md وأحدث إصدار في صفحة المنتج.')}
        >
          <input
            value={f.repo}
            onInput={(e) => setF('repo', e.currentTarget.value)}
            dir="ltr"
            placeholder="https://github.com/owner/repo"
          />
        </Field>
        <Field label={t('Website link', 'رابط الموقع')} hint={t('Websites only. Shown as a live preview on the card and the product page.', 'للمواقع فقط. يظهر كمعاينة مباشرة في البطاقة وصفحة المنتج.')}>
          <input value={f.site} onInput={(e) => setF('site', e.currentTarget.value)} dir="ltr" placeholder="https://…" />
        </Field>
      </div>
      <label class="check-row">
        <input type="checkbox" checked={f.active} onChange={(e) => setF('active', e.currentTarget.checked)} />
        {t('Active (shown on the site)', 'مفعّل (يظهر على الموقع)')}
      </label>
      <Show when={err()}>
        <p class="form-error" role="alert">{err()}</p>
      </Show>
      <div class="form-actions">
        <button type="submit" class="btn btn-primary btn-sm" disabled={busy()}>
          <Save /> {busy() ? t('Saving…', 'جارٍ الحفظ…') : t('Save', 'حفظ')}
        </button>
        <button type="button" class="btn btn-ghost btn-sm" onClick={() => props.onCancel()}>
          {t('Cancel', 'إلغاء')}
        </button>
      </div>
    </form>
  )
}

/* ------------------------------------------------------------------ Page */

export default function Admin() {
  useTitle(t('Admin · AntiGem', 'لوحة التحكم · AntiGem'))
  const mode: 'firebase' | 'local' | 'off' = isFirebaseConfigured ? 'firebase' : localMode ? 'local' : 'off'

  const [user, setUser] = createSignal<User | null | undefined>(mode === 'firebase' ? undefined : null)
  const [localUnlocked, setLocalUnlocked] = createSignal(false)
  const signedIn = () => (mode === 'local' ? localUnlocked() : !!user())

  const [email, setEmail] = createSignal('')
  const [password, setPassword] = createSignal('')
  const [signing, setSigning] = createSignal(false)
  const [loginErr, setLoginErr] = createSignal('')

  const [tab, setTab] = createSignal<AdminKind>('ads')
  const [data, setData] = createSignal<{ ads: Ad[]; products: Product[] } | null>(null)
  const [loading, setLoading] = createSignal(false)
  const [editing, setEditing] = createSignal<Editing>(null)
  const [notice, setNotice] = createSignal('')
  const [err, setErr] = createSignal('')
  let noticeTimer: number | undefined

  const flash = (msg: string) => {
    setNotice(msg)
    window.clearTimeout(noticeTimer)
    noticeTimer = window.setTimeout(() => setNotice(''), 2800)
  }

  let stopAuth: (() => void) | undefined
  onMount(() => {
    if (mode === 'firebase') stopAuth = watchAuth((u) => setUser(u))
  })
  onCleanup(() => {
    stopAuth?.()
    window.clearTimeout(noticeTimer)
  })

  const reload = async () => {
    setLoading(true)
    setErr('')
    try {
      const res =
        mode === 'local'
          ? { ads: localStore.list('ads') as Ad[], products: localStore.list('products') as Product[] }
          : await loadAdminLists()
      setData({
        ads: sortByOrder((res.ads ?? []).map((a) => ({ ...a, buttons: Array.isArray(a.buttons) ? a.buttons : [], active: a.active === true, order: Number(a.order) || 0 }))),
        products: sortByOrder((res.products ?? []).map((p) => ({ ...p, active: p.active === true, type: p.type === 'website' ? 'website' : 'app', order: Number(p.order) || 0 }))),
      })
    } catch (e) {
      setErr(errorText(e))
    } finally {
      setLoading(false)
    }
  }

  createEffect(() => {
    if (signedIn()) {
      setEditing(null)
      void reload()
    } else {
      setData(null)
    }
  })

  const items = () => ((tab() === 'ads' ? data()?.ads : data()?.products) ?? []) as (Ad | Product)[]

  const login = async (e: Event) => {
    e.preventDefault()
    if (!email().trim() || !password()) {
      setLoginErr(t('Enter your email and password.', 'أدخل بريدك وكلمة المرور.'))
      return
    }
    setSigning(true)
    setLoginErr('')
    try {
      await signIn(email(), password())
    } catch (e: any) {
      const key = authErrorMessage(String(e?.code ?? ''))
      setLoginErr(
        key === 'invalid-email'
          ? t('Enter a valid email address.', 'أدخل بريدًا إلكترونيًا صحيحًا.')
          : key === 'wrong-credentials'
            ? t('Wrong email or password.', 'البريد الإلكتروني أو كلمة المرور غير صحيحة.')
            : key === 'too-many'
              ? t('Too many tries. Wait a minute and try again.', 'محاولات كثيرة. انتظر دقيقة وأعد المحاولة.')
              : key === 'not-enabled'
                ? t('Email and password sign-in is not enabled in Firebase yet.', 'تسجيل الدخول بالبريد وكلمة المرور غير مفعّل في Firebase بعد.')
                : key === 'network'
                  ? t('Network error. Check your connection.', 'خطأ في الشبكة. تحقق من اتصالك.')
                  : t('Could not sign in. Try again.', 'تعذّر تسجيل الدخول. أعد المحاولة.'),
      )
    } finally {
      setSigning(false)
    }
  }

  const logout = async () => {
    if (mode === 'local') {
      setLocalUnlocked(false)
      return
    }
    try {
      await signOutAdmin()
    } catch {
      setErr(t('Could not sign out. Try again.', 'تعذّر تسجيل الخروج. أعد المحاولة.'))
    }
  }

  const copyUid = () => {
    const uid = user()?.uid
    if (!uid) return
    if (navigator.clipboard) navigator.clipboard.writeText(uid).then(() => flash(t('UID copied.', 'تم نسخ UID.')), () => {})
  }

  const save = async (kind: AdminKind, input: any) => {
    const list = (kind === 'ads' ? data()?.ads : data()?.products) ?? []
    const record = { ...input, order: input.id ? input.order : nextOrder(list) }
    try {
      if (mode === 'local') localStore.save(kind, record)
      else {
        await saveItem(kind, record)
        clearCatalogCache()
      }
    } catch (e) {
      throw new Error(errorText(e))
    }
    await reload()
    setEditing(null)
    flash(kind === 'ads' ? t('Ad saved.', 'تم حفظ الإعلان.') : t('Product saved.', 'تم حفظ المنتج.'))
  }

  const remove = async (kind: AdminKind, item: Ad | Product) => {
    const label = kind === 'ads' ? adTitle(item as Ad) : productName(item as Product)
    if (!window.confirm(`${t('Delete', 'حذف')} “${label}”؟\n${t('This cannot be undone.', 'لا يمكن التراجع عن ذلك.')}`)) return
    try {
      if (mode === 'local') localStore.remove(kind, item.id)
      else {
        await deleteItem(kind, item.id)
        clearCatalogCache()
      }
      await reload()
      flash(t('Deleted.', 'تم الحذف.'))
    } catch (e) {
      setErr(errorText(e))
    }
  }

  const toggle = async (kind: AdminKind, item: Ad | Product) => {
    try {
      if (mode === 'local') localStore.setActive(kind, item.id, !item.active)
      else {
        await saveItem(kind, { ...item, active: !item.active })
        clearCatalogCache()
      }
      await reload()
    } catch (e) {
      setErr(errorText(e))
    }
  }

  const move = async (kind: AdminKind, index: number, dir: -1 | 1) => {
    const list = [...items()] as (Ad | Product)[]
    const j = index + dir
    if (j < 0 || j >= list.length) return
    ;[list[index], list[j]] = [list[j], list[index]]
    const entries = list.map((it, n) => ({ id: it.id, order: n + 1 }))
    try {
      if (mode === 'local') localStore.setOrder(kind, entries)
      else {
        await saveOrder(kind, entries)
        clearCatalogCache()
      }
      await reload()
    } catch (e) {
      setErr(errorText(e))
    }
  }

  return (
    <div class="admin-page">
      <section class="page-hero">
        <div class="glow" aria-hidden="true" />
        <div class="container">
          <span class="eyebrow">{t('Admin', 'الإدارة')}</span>
          <h1>
            {t('Control', 'لوحة')} <span class="grad-text">{t('panel', 'التحكم')}</span>
          </h1>
          <p class="lead">
            {t('Manage the announcements and the products shown on this site.', 'أدر الإعلانات والمنتجات المعروضة على هذا الموقع.')}
          </p>
        </div>
      </section>

      <section class="section admin-section">
        <div class="container admin">
          {/* Firebase settings are missing in this build. */}
          <Show when={mode !== 'off'}>
            <Show
              when={signedIn()}
              fallback={
                <Show
                  when={mode === 'local'}
                  fallback={
                    <form class="panel admin-login" onSubmit={login}>
                      <span class="admin-panel-icon"><ShieldCheck /></span>
                      <h2>{t('Admin sign in', 'تسجيل دخول المشرف')}</h2>
                      <p class="panel-note">
                        {t(
                          'Sign in with the admin account created in the Firebase console. There is no sign-up from this site.',
                          'سجّل الدخول بحساب المشرف الذي أنشأته في لوحة Firebase. لا يوجد تسجيل حسابات من هذا الموقع.',
                        )}
                      </p>
                      <Field label={t('Email', 'البريد الإلكتروني')}>
                        <input type="email" autocomplete="username" value={email()} onInput={(e) => setEmail(e.currentTarget.value)} dir="ltr" required />
                      </Field>
                      <Field label={t('Password', 'كلمة المرور')}>
                        <input type="password" autocomplete="current-password" value={password()} onInput={(e) => setPassword(e.currentTarget.value)} dir="ltr" required />
                      </Field>
                      <Show when={loginErr()}>
                        <p class="form-error" role="alert">{loginErr()}</p>
                      </Show>
                      <button type="submit" class="btn btn-primary" disabled={signing()}>
                        {signing() ? t('Signing in…', 'جارٍ تسجيل الدخول…') : t('Sign in', 'تسجيل الدخول')}
                      </button>
                    </form>
                  }
                >
                  <div class="panel admin-login">
                    <span class="admin-panel-icon"><ShieldCheck /></span>
                    <h2>{t('Local preview mode', 'وضع المعاينة المحلي')}</h2>
                    <p class="panel-note">
                      {t(
                        'Firebase is not set up in this development build. Ads and products are saved only in this browser, so you can try the panel now.',
                        'Firebase غير مهيأ في نسخة التطوير هذه. تُحفظ الإعلانات والمنتجات في هذا المتصفح فقط، لتجربة اللوحة الآن.',
                      )}
                    </p>
                    <button class="btn btn-primary" onClick={() => setLocalUnlocked(true)}>
                      {t('Open the panel', 'افتح اللوحة')}
                    </button>
                  </div>
                </Show>
              }
            >
              {/* Signed in */}
              <div class="admin-bar panel">
                <div class="admin-who">
                  <ShieldCheck />
                  <div>
                    <strong>
                      {mode === 'local' ? t('Local preview', 'معاينة محلية') : user()?.email || t('Admin', 'المشرف')}
                    </strong>
                    <Show when={mode === 'firebase' && user()}>
                      <button type="button" class="admin-uid" onClick={copyUid} title={t('Copy UID', 'انسخ UID')}>
                        UID: <code>{user()!.uid}</code> <Copy />
                      </button>
                    </Show>
                  </div>
                </div>
                <button type="button" class="btn btn-ghost btn-sm" onClick={logout}>
                  <LogOut /> {mode === 'local' ? t('Exit preview', 'إنهاء المعاينة') : t('Sign out', 'تسجيل الخروج')}
                </button>
              </div>

              <Show when={mode === 'firebase'}>
                <p class="panel-note admin-uid-hint">
                  {t(
                    'Put this UID in firestore.rules (the admin account) so only this account can save changes.',
                    'ضع هذا الـ UID في firestore.rules (حساب المشرف) حتى يتمكن هذا الحساب وحده من حفظ التغييرات.',
                  )}
                </p>
              </Show>

              <div class="admin-toolbar">
                <div class="filters admin-tabs" role="tablist" aria-label={t('Ads and products', 'الإعلانات والمنتجات')}>
                  <button role="tab" aria-selected={tab() === 'ads'} classList={{ active: tab() === 'ads' }} onClick={() => { setTab('ads'); setEditing(null) }}>
                    {t('Ads', 'الإعلانات')}
                  </button>
                  <button role="tab" aria-selected={tab() === 'products'} classList={{ active: tab() === 'products' }} onClick={() => { setTab('products'); setEditing(null) }}>
                    {t('Products', 'المنتجات')}
                  </button>
                </div>
                <button type="button" class="btn btn-primary btn-sm" onClick={() => setEditing({ kind: tab(), item: null })}>
                  <Plus /> {tab() === 'ads' ? t('New ad', 'إعلان جديد') : t('New product', 'منتج جديد')}
                </button>
              </div>

              <Show when={notice()}>
                <p class="admin-notice" role="status">{notice()}</p>
              </Show>
              <Show when={err()}>
                <p class="form-error" role="alert">{err()}</p>
              </Show>

              <Show when={editing() && editing()!.kind === tab() ? editing() : null} keyed>
                {(ed) =>
                  ed && ed.kind === 'ads' ? (
                    <AdForm initial={ed.item as Ad | null} onSave={(d) => save('ads', d)} onCancel={() => setEditing(null)} />
                  ) : (
                    <ProductForm initial={(ed?.item ?? null) as Product | null} onSave={(d) => save('products', d)} onCancel={() => setEditing(null)} />
                  )
                }
              </Show>

              <Show when={!loading() || data()} fallback={<p class="panel-note">{t('Loading…', 'جارٍ التحميل…')}</p>}>
                <Show
                  when={items().length > 0}
                  fallback={
                    <div class="panel">
                      <p class="panel-note">
                        {tab() === 'ads'
                          ? t('No ads yet. Add the first one.', 'لا توجد إعلانات بعد. أضف أول إعلان.')
                          : t('No products yet. Add the first one.', 'لا توجد منتجات بعد. أضف أول منتج.')}
                      </p>
                    </div>
                  }
                >
                  <div class="admin-list">
                    <For each={items()}>
                      {(item, i) => (
                        <div class="admin-item" classList={{ off: !item.active }}>
                          <span class="admin-order">{i() + 1}</span>
                          <div class="admin-item-main">
                            <strong>{tab() === 'ads' ? adTitle(item as Ad) : productName(item as Product)}</strong>
                            <span class="admin-item-sub">
                              {tab() === 'ads'
                                ? adText(item as Ad) || t('No description', 'بلا وصف')
                                : `${(item as Product).type === 'website' ? t('Website', 'موقع') : t('App', 'تطبيق')} · ${(item as Product).type === 'website' ? (item as Product).site : (item as Product).repo}`}
                            </span>
                          </div>
                          <span class="tag" classList={{ off: !item.active }}>
                            {item.active ? t('Active', 'مفعّل') : t('Hidden', 'مخفي')}
                          </span>
                          <div class="admin-item-actions">
                            <button type="button" class="icon-btn" aria-label={t('Move up', 'حرّك لأعلى')} disabled={i() === 0} onClick={() => move(tab(), i(), -1)}>
                              <ArrowUp />
                            </button>
                            <button type="button" class="icon-btn" aria-label={t('Move down', 'حرّك لأسفل')} disabled={i() === items().length - 1} onClick={() => move(tab(), i(), 1)}>
                              <ArrowDown />
                            </button>
                            <button type="button" class="icon-btn" aria-label={item.active ? t('Hide', 'إخفاء') : t('Activate', 'تفعيل')} onClick={() => toggle(tab(), item)}>
                              <Show when={item.active} fallback={<EyeOff />}><Eye /></Show>
                            </button>
                            <button type="button" class="icon-btn" aria-label={t('Edit', 'تعديل')} onClick={() => setEditing({ kind: tab(), item })}>
                              <Pencil />
                            </button>
                            <button type="button" class="icon-btn admin-danger" aria-label={t('Delete', 'حذف')} onClick={() => remove(tab(), item)}>
                              <Trash2 />
                            </button>
                          </div>
                        </div>
                      )}
                    </For>
                  </div>
                </Show>
              </Show>
            </Show>
          </Show>

          <Show when={mode === 'off'}>
            <div class="panel admin-setup">
              <span class="admin-panel-icon"><ShieldCheck /></span>
              <h2>{t('Firebase is not set up yet', 'Firebase غير مهيأ بعد')}</h2>
              <p class="panel-note">
                {t(
                  'The admin panel needs a Firebase project. Follow these steps, then rebuild the site:',
                  'تحتاج لوحة التحكم إلى مشروع Firebase. اتبع هذه الخطوات ثم أعد بناء الموقع:',
                )}
              </p>
              <ol class="admin-steps">
                <li>{t('Create a Firebase project and add a Web app.', 'أنشئ مشروع Firebase وأضف تطبيق ويب.')}</li>
                <li>
                  {t('Enable Authentication → Email/Password, and add the admin user in the Users tab.', 'فعّل Authentication ← البريد الإلكتروني/كلمة المرور، وأضف حساب المشرف من تبويب Users.')}
                </li>
                <li>
                  {t('Create a Firestore database and publish the rules from firestore.rules (with your admin UID).', 'أنشئ قاعدة بيانات Firestore وانشر القواعد من firestore.rules (مع UID المشرف).')}
                </li>
                <li>
                  {t('Copy the web app settings into the build environment:', 'انسخ إعدادات تطبيق الويب إلى بيئة البناء:')}
                  <code>VITE_FIREBASE_API_KEY</code> <code>VITE_FIREBASE_AUTH_DOMAIN</code> <code>VITE_FIREBASE_PROJECT_ID</code>{' '}
                  <code>VITE_FIREBASE_STORAGE_BUCKET</code> <code>VITE_FIREBASE_MESSAGING_SENDER_ID</code> <code>VITE_FIREBASE_APP_ID</code>
                </li>
              </ol>
            </div>
          </Show>
        </div>
      </section>
    </div>
  )
}
