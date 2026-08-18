import { FileText, ListChecks } from 'lucide-react'
import type { SpecFile } from '../types'
import { useI18n } from '../i18n'
import { Markdown } from './Markdown'
import { RequirementCard } from './RequirementCard'

export function SpecView({
  spec,
  highlightIndex,
}: {
  spec: SpecFile
  highlightIndex?: number
}) {
  const { t } = useI18n()
  const purpose = spec.sections.find((s) => s.kind === 'purpose')
  const nfr = spec.sections.find((s) => s.kind === 'nfr')
  const acceptance = spec.sections.find((s) => s.kind === 'acceptance')
  const notes = spec.sections.find((s) => s.kind === 'notes')
  const other = spec.sections.filter((s) => s.kind === 'other')

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <div className="mb-1 flex items-center gap-2 font-mono text-xs text-slate-400">
          <FileText size={12} />
          {spec.path}
        </div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{spec.title}</h1>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-semibold text-sky-700 dark:bg-sky-950 dark:text-sky-300">
            {spec.capability}
          </span>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {t('spec.requirementsCount', { count: spec.requirements.length })}
          </span>
        </div>
      </header>

      {purpose && (
        <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
          <Markdown source={purpose.body || purpose.heading} />
        </section>
      )}

      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-slate-100">
          <ListChecks size={18} className="text-sky-500" />
          {t('spec.requirements')}
        </h2>
        {spec.requirements.length === 0 && (
          <p className="text-sm italic text-slate-400">{t('spec.noRequirements')}</p>
        )}
        {spec.requirements.map((req, index) => (
          <RequirementCard
            key={index}
            requirement={req}
            highlight={highlightIndex === index}
          />
        ))}
      </section>

      {(nfr || acceptance || notes || other.length > 0) && (
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            {t('spec.additionalInfo')}
          </h2>
          {nfr && (
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
              <h3 className="mb-1 font-semibold">{nfr.heading}</h3>
              <Markdown source={nfr.body} />
            </div>
          )}
          {acceptance && (
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
              <h3 className="mb-1 font-semibold">{acceptance.heading}</h3>
              <Markdown source={acceptance.body} />
            </div>
          )}
          {notes && (
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
              <h3 className="mb-1 font-semibold">{notes.heading}</h3>
              <Markdown source={notes.body} />
            </div>
          )}
          {other.map((section, i) => (
            <div
              key={i}
              className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900"
            >
              <h3 className="mb-1 font-semibold">{section.heading}</h3>
              <Markdown source={section.body} />
            </div>
          ))}
        </section>
      )}
    </div>
  )
}