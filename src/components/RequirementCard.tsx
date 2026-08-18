import { ChevronDown, ChevronRight, FlaskConical } from 'lucide-react'
import { useState } from 'react'
import type { Requirement, Scenario, ScenarioStep } from '../types'
import { useI18n } from '../i18n'
import { KeywordBadge, StepBadge } from './badges'
import { Markdown } from './Markdown'

export function ScenarioBlock({ scenario }: { scenario: Scenario }) {
  const { t } = useI18n()
  const [open, setOpen] = useState(true)
  return (
    <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50/60 dark:border-slate-700 dark:bg-slate-800/40">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-2 rounded-t-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:text-slate-900 dark:text-slate-200 dark:hover:text-white"
      >
        {open ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        <FlaskConical size={14} className="text-violet-500" />
        <span className="truncate">{scenario.name}</span>
        <span className="ml-auto shrink-0 text-xs text-slate-400">
          {t('scenario.stepsCount', { count: scenario.steps.length })}
        </span>
      </button>
      {open && (
        <ul className="space-y-1.5 px-3 pb-3">
          {scenario.steps.length === 0 && (
            <li className="text-xs italic text-slate-400">{t('scenario.noSteps')}</li>
          )}
          {scenario.steps.map((step, i) => (
            <ScenarioStepRow key={i} step={step} />
          ))}
        </ul>
      )}
    </div>
  )
}

function ScenarioStepRow({ step }: { step: ScenarioStep }) {
  return (
    <li className="flex items-start gap-2 text-sm">
      <StepBadge type={step.type} />
      <span className="pt-0.5 text-slate-700 dark:text-slate-300">{step.text}</span>
    </li>
  )
}

export function RequirementCard({ requirement, highlight }: { requirement: Requirement; highlight?: boolean }) {
  return (
    <section
      id={`req-${requirement.name}`}
      className={`rounded-xl border bg-white shadow-sm transition-colors dark:bg-slate-900 ${
        highlight
          ? 'border-sky-400 ring-2 ring-sky-400/40 dark:border-sky-500'
          : 'border-slate-200 dark:border-slate-700'
      }`}
    >
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 px-4 py-3 dark:border-slate-800">
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          {requirement.name}
        </h3>
        <div className="ml-auto flex flex-wrap gap-1">
          {requirement.keywords.map((k) => (
            <KeywordBadge key={k} keyword={k} />
          ))}
        </div>
      </div>
      <div className="px-4 py-3">
        {requirement.body && <Markdown source={requirement.body} />}
        {requirement.scenarios.map((scenario, i) => (
          <ScenarioBlock key={i} scenario={scenario} />
        ))}
      </div>
    </section>
  )
}