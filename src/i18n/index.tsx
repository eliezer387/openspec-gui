import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import type { Locale, MessageKey, MessageParams } from './messages'
import { messages } from './messages'

const STORAGE_KEY = 'openspec-gui-locale'

interface I18nState {
  locale: Locale
  setLocale: (locale: Locale) => void
  t: (key: MessageKey, params?: MessageParams) => string
}

const I18nContext = createContext<I18nState | null>(null)

function initialLocale(): Locale {
  if (typeof window === 'undefined') return 'es'
  const stored = window.localStorage.getItem(STORAGE_KEY)
  if (stored === 'es' || stored === 'en') return stored
  const lang = (navigator.language ?? '').toLowerCase()
  if (lang.startsWith('es')) return 'es'
  if (lang.startsWith('en')) return 'en'
  return 'es'
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale)
  const dict = messages[locale]

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, locale)
  }, [locale])

  const setLocale = useCallback((next: Locale) => setLocaleState(next), [])

  const t = useCallback(
    (key: MessageKey, params?: MessageParams) => {
      const msg = dict[key]
      if (typeof msg === 'function') return msg(params ?? {})
      if (params) {
        return msg.replace(/\{(\w+)\}/g, (_, name: string) =>
          name in params ? String(params[name]) : `{${name}}`,
        )
      }
      return msg
    },
    [dict],
  )

  return (
    <I18nContext.Provider value={{ locale, setLocale, t }}>{children}</I18nContext.Provider>
  )
}

export function useI18n(): I18nState {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used within I18nProvider')
  return ctx
}