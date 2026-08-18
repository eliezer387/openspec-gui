import { FileDiff, FileText, GitBranch, ListChecks, Package, Search } from 'lucide-react'
import type { SearchResult } from '../lib/search'
import type { Selection } from '../types'

const KIND_ICON = {
  project: FileText,
  spec: Package,
  requirement: FileText,
  scenario: FileText,
  change: GitBranch,
  task: ListChecks,
  delta: FileDiff,
} as const

const KIND_LABEL: Record<SearchResult['kind'], string> = {
  project: 'project.md',
  spec: 'Spec',
  requirement: 'Requisito',
  scenario: 'Escenario',
  change: 'Change',
  task: 'Tarea',
  delta: 'Delta',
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
  return (
    <div className="mx-auto max-w-3xl space-y-3">
      <header>
        <h1 className="flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-slate-100">
          <Search size={18} />
          Resultados para “{query}”
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {results.length} resultado{results.length === 1 ? '' : 's'}
        </p>
      </header>

      {results.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-400 dark:border-slate-700">
          Sin coincidencias. Prueba con otros términos.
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
                {KIND_LABEL[result.kind]}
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
