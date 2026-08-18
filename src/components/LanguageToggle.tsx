import { Languages } from 'lucide-react'
import { useI18n } from '../i18n'

export function LanguageToggle() {
  const { locale, setLocale, t } = useI18n()
  const next = locale === 'es' ? 'en' : 'es'
  return (
    <button
      type="button"
      onClick={() => setLocale(next)}
      title={t('lang.toggleTitle')}
      className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-semibold uppercase tracking-wide text-slate-500 transition-colors hover:bg-slate-200 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
    >
      <Languages size={15} />
      {locale}
    </button>
  )
}