import { Moon, Sun } from 'lucide-react'
import { useI18n } from '../i18n'
import { useTheme } from '../state/theme'

export function ThemeToggle() {
  const { theme, toggle } = useTheme()
  const { t } = useI18n()
  return (
    <button
      type="button"
      onClick={toggle}
      title={theme === 'dark' ? t('theme.toLight') : t('theme.toDark')}
      className="rounded-lg p-2 text-slate-500 hover:bg-slate-200 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
    >
      {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  )
}