import { Archive, ChevronDown, ChevronRight, FileText, FolderOpen, GitBranch, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { Change, Selection } from '../types'
import { useI18n } from '../i18n'
import { CopyButton } from './CopyButton'

export function Sidebar({
  specs,
  changes,
  selection,
  query,
  onQuery,
  onSelect,
}: {
  specs: { capability: string; path: string; requirementCount: number }[]
  changes: Change[]
  selection: Selection | null
  query: string
  onQuery: (q: string) => void
  onSelect: (s: Selection) => void
}) {
  const { t } = useI18n()
  const [archivedOpen, setArchivedOpen] = useState(false)
  const [activeOpen, setActiveOpen] = useState(true)
  const [specsOpen, setSpecsOpen] = useState(true)

  const active = useMemo(() => changes.filter((c) => !c.archiveDate), [changes])
  const archived = useMemo(() => changes.filter((c) => c.archiveDate), [changes])

  const specItemClass = (path: string) =>
    `flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors ${
      selection?.kind === 'spec' && selection.specPath === path
        ? 'bg-sky-100 font-medium text-sky-700 dark:bg-sky-900/60 dark:text-sky-300'
        : 'text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800'
    }`

  const changeItemClass = (path: string) =>
    `flex flex-1 items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors ${
      selection?.kind === 'change' && selection.changePath === path
        ? 'bg-sky-100 font-medium text-sky-700 dark:bg-sky-900/60 dark:text-sky-300'
        : 'text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800'
    }`

  return (
    <aside className="flex h-full w-72 shrink-0 flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="border-b border-slate-200 p-3 dark:border-slate-800">
        <div className="relative">
          <Search size={15} className="pointer-events-none absolute left-2.5 top-2.5 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder={t('sidebar.search')}
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-8 pr-3 text-sm outline-none placeholder:text-slate-400 focus:border-sky-400 focus:ring-1 focus:ring-sky-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
        </div>
      </div>

      <nav className="flex-1 space-y-4 overflow-y-auto p-3">
        <button
          type="button"
          onClick={() => onSelect({ kind: 'project' })}
          className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors ${
            selection?.kind === 'project'
              ? 'bg-sky-100 font-medium text-sky-700 dark:bg-sky-900/60 dark:text-sky-300'
              : 'text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          <FileText size={15} className="shrink-0" />
          {t('sidebar.project')}
        </button>

        <div>
          <button
            type="button"
            onClick={() => setSpecsOpen((o) => !o)}
            className="flex w-full items-center gap-2 rounded-md px-2 py-1 text-xs font-semibold uppercase tracking-wider text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            {specsOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
            <FolderOpen size={13} />
            {t('sidebar.specs')}
            <span className="ml-auto text-[0.65rem] text-slate-400">{specs.length}</span>
          </button>
          {specsOpen && (
            <ul className="mt-1 space-y-0.5">
              {specs.map((spec) => (
                <li key={spec.path}>
                  <button
                    type="button"
                    onClick={() => onSelect({ kind: 'spec', specPath: spec.path })}
                    className={specItemClass(spec.path)}
                  >
                    <span className="w-1.5 shrink-0 self-stretch rounded-full bg-sky-300 dark:bg-sky-700" />
                    <span className="truncate">{spec.capability}</span>
                    <span className="ml-auto shrink-0 text-[0.65rem] text-slate-400">
                      {spec.requirementCount}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <button
            type="button"
            onClick={() => setActiveOpen((o) => !o)}
            className="flex w-full items-center gap-2 rounded-md px-2 py-1 text-xs font-semibold uppercase tracking-wider text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            {activeOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
            <GitBranch size={13} />
            {t('sidebar.changes')}
            <span className="ml-auto text-[0.65rem] text-slate-400">{active.length}</span>
          </button>
          {activeOpen && (
            <ul className="mt-1 space-y-0.5">
              {active.map((change) => (
                <li key={change.path} className="group flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onSelect({ kind: 'change', changePath: change.path })}
                    className={changeItemClass(change.path)}
                  >
                    <span className="truncate">{change.name}</span>
                  </button>
                  <span className="shrink-0 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
                    <CopyButton text={change.name} title={t('copy.name')} />
                  </span>
                </li>
              ))}
              {active.length === 0 && (
                <li className="px-2 py-1 text-xs italic text-slate-400">{t('sidebar.noActiveChanges')}</li>
              )}
            </ul>
          )}
        </div>

        {archived.length > 0 && (
          <div>
            <button
              type="button"
              onClick={() => setArchivedOpen((o) => !o)}
              className="flex w-full items-center gap-2 rounded-md px-2 py-1 text-xs font-semibold uppercase tracking-wider text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              {archivedOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
              <Archive size={13} />
              {t('sidebar.archived')}
              <span className="ml-auto text-[0.65rem] text-slate-400">{archived.length}</span>
            </button>
            {archivedOpen && (
              <ul className="mt-1 space-y-0.5">
                {archived.map((change) => (
                  <li key={change.path} className="group flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onSelect({ kind: 'change', changePath: change.path })}
                      className={changeItemClass(change.path)}
                    >
                      <span className="truncate">{change.name}</span>
                      <span className="ml-auto shrink-0 text-[0.65rem] text-slate-400">
                        {change.archiveDate}
                      </span>
                    </button>
                    <span className="shrink-0 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
                      <CopyButton text={change.name} title={t('copy.name')} />
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </nav>
    </aside>
  )
}
