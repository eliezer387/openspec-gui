import { FileDiff, FileText, GitBranch, ListChecks, Package, Search } from 'lucide-react'
import type { SearchResult } from '../lib/search'
import type { Selection } from '../types'
import { useI18n } from '../i18n'
import type { MessageKey } from '../i18n/messages'

const KIND_ICON = {
  project: FileText,
  spec: Package,
  requirement: FileText,
  scenario: FileText,
  change: GitBranch,
  task: ListChecks,
  delta: FileDiff,
} as const

const KIND_LABEL_KEY: Record<SearchResult['kind'], MessageKey> = {
  project: 'search.kind.project',
  spec: 'search.kind.spec',
  requirement: 'search.kind.requirement',
  scenario: 'search.kind.scenario',
  change: 'search.kind.change',
  task: 'search.kind.task',
  delta: 'search.kind.delta',
}

export function SearchResults({
  query,
  results,
  onSelect,
}: {
  query: string
  results: SearchResult[]
  onSelect: (selection: Selection) => void
}) {
  const { t } = useI18n()
  return (
    <div className="mx-auto max-w-3xl space-y-3">
      <header>
        <h1 className="flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-slate-100">
          <Search size={18} />
          {t('search.resultsFor', { query })}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {t('search.count', { count: results.length })}
        </p>
      </header>

      {results.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-400 dark:border-slate-700">
          {t('search.empty')}
        </div>
      )}

      {results.map((result) => {
        const Icon = KIND_ICON[result.kind]
        return (
          <button
            key={result.id}
            type="button"
            onClick={() => onSelect(result.selection)}
            className="block w-full rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm transition-colors hover:border-sky-400 hover:ring-1 hover:ring-sky-400/40 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-sky-500"
          >
            <div className="flex items-center gap-2">
              <Icon size={15} className="shrink-0 text-slate-400" />
              <span className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                {result.title}
              </span>
              <span className="ml-auto shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wide text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                {t(KIND_LABEL_KEY[result.kind])}
              </span>
            </div>
            <p className="mt-1.5 line-clamp-2 text-sm text-slate-500 dark:text-slate-400">
              {result.snippet}
            </p>
          </button>
        )
      })}
    </div>
  )
}
