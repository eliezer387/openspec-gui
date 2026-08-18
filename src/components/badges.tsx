import type { ReactNode } from 'react'
import type { DeltaType, RfcKeyword, ScenarioStepType } from '../types'

export function KeywordBadge({ keyword }: { keyword: RfcKeyword }) {
  const tone =
    keyword === 'MUST' || keyword === 'MUST NOT' || keyword === 'SHALL' || keyword === 'SHALL NOT'
      ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
      : keyword === 'SHOULD' || keyword === 'SHOULD NOT'
        ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
        : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
  return (
    <span
      className={`inline-flex items-center rounded px-1.5 py-0.5 font-mono text-[0.7rem] font-semibold uppercase tracking-wide ${tone}`}
    >
      {keyword}
    </span>
  )
}

export function DeltaBadge({ type }: { type: DeltaType }) {
  const tone =
    type === 'ADDED'
      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
      : type === 'MODIFIED'
        ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
        : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
  return (
    <span
      className={`inline-flex items-center rounded px-2 py-0.5 text-[0.7rem] font-bold uppercase tracking-wider ${tone}`}
    >
      {type}
    </span>
  )
}

export function StepBadge({ type }: { type: ScenarioStepType }) {
  const tone =
    type === 'GIVEN'
      ? 'bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300'
      : type === 'WHEN'
        ? 'bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300'
        : type === 'THEN'
          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
          : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
  return (
    <span
      className={`inline-flex w-14 shrink-0 justify-center rounded px-1.5 py-0.5 font-mono text-[0.65rem] font-bold uppercase ${tone}`}
    >
      {type}
    </span>
  )
}

export function Pill({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
      {children}
    </span>
  )
}
