import { FileDiff } from 'lucide-react'
import type { DeltaSpec } from '../types'
import { useI18n } from '../i18n'
import { DeltaBadge } from './badges'
import { RequirementCard } from './RequirementCard'

export function DeltaView({
  delta,
  highlight,
}: {
  delta: DeltaSpec
  highlight?: boolean
}) {
  const { t } = useI18n()
  return (
    <section
      id={`delta-${delta.capability}`}
      className={`rounded-xl border bg-white shadow-sm dark:bg-slate-900 ${
        highlight
          ? 'border-sky-400 ring-2 ring-sky-400/40 dark:border-sky-500'
          : 'border-slate-200 dark:border-slate-700'
      }`}
    >
      <header className="flex items-center gap-2 border-b border-slate-100 px-4 py-3 dark:border-slate-800">
        <FileDiff size={16} className="text-slate-400" />
        <h3 className="font-semibold text-slate-900 dark:text-slate-100">{delta.title}</h3>
        <span className="ml-auto font-mono text-xs text-slate-400">{delta.path}</span>
      </header>
      <div className="space-y-4 p-4">
        {delta.sections.length === 0 && (
          <p className="text-sm italic text-slate-400">{t('delta.noSections')}</p>
        )}
        {delta.sections.map((section, i) => (
          <div key={i} className="space-y-3">
            <div className="flex items-center gap-2">
              <DeltaBadge type={section.type} />
              <span className="text-xs text-slate-400">
                {t('delta.requirementsCount', { count: section.requirements.length })}
              </span>
            </div>
            {section.requirements.length === 0 && (
              <p className="text-xs italic text-slate-400">{t('delta.noRequirements')}</p>
            )}
            {section.requirements.map((req, j) => (
              <RequirementCard key={j} requirement={req} />
            ))}
          </div>
        ))}
      </div>
    </section>
  )
}
