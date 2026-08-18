import { ClipboardList, FileText, GitBranch, PenTool } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { Change, ChangeTab } from '../types'
import { CopyButton } from './CopyButton'
import { DeltaView } from './DeltaView'
import { Markdown } from './Markdown'
import { TasksDoc } from './TasksView'

const TABS: { id: ChangeTab; label: string; icon: typeof FileText }[] = [
  { id: 'proposal', label: 'Proposal', icon: FileText },
  { id: 'design', label: 'Design', icon: PenTool },
  { id: 'tasks', label: 'Tasks', icon: ClipboardList },
  { id: 'deltas', label: 'Delta specs', icon: GitBranch },
]

export function ChangeView({
  change,
  initialTab,
  highlightDelta,
}: {
  change: Change
  initialTab?: ChangeTab
  highlightDelta?: number
}) {
  const [tab, setTab] = useState<ChangeTab>(initialTab ?? 'proposal')

  useEffect(() => {
    setTab(initialTab ?? 'proposal')
  }, [change.path, initialTab])

  const tabCount: Record<ChangeTab, number> = {
    proposal: change.proposal ? 1 : 0,
    design: change.design ? 1 : 0,
    tasks: change.tasks?.taskItems.length ?? 0,
    deltas: change.deltas.length,
  }

  const tabAvailable = (id: ChangeTab) => tabCount[id] > 0
  const effectiveTab = tabAvailable(tab) ? tab : (TABS.find((t) => tabAvailable(t.id))?.id ?? 'proposal')

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <div className="group mb-1 flex items-center gap-1.5">
          <div className="font-mono text-xs text-slate-400">{change.path}</div>
          <span className="opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
            <CopyButton text={change.path} title="Copiar ruta" />
          </span>
        </div>
        <div className="group flex items-center gap-2">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{change.name}</h1>
          <span className="opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
            <CopyButton text={change.name} title="Copiar nombre" />
          </span>
          {change.archiveDate ? (
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-700 dark:bg-amber-950 dark:text-amber-300">
              Archivado {change.archiveDate}
            </span>
          ) : (
            <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-semibold text-sky-700 dark:bg-sky-950 dark:text-sky-300">
              Activo
            </span>
          )}
        </div>
      </header>

      <div className="flex gap-1 border-b border-slate-200 dark:border-slate-700">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`flex items-center gap-2 rounded-t-lg border-b-2 px-3 py-2 text-sm font-medium transition-colors ${
              effectiveTab === id
                ? 'border-sky-500 text-sky-600 dark:text-sky-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <Icon size={15} />
            {label}
            {tabCount[id] > 0 && (
              <span className="rounded-full bg-slate-100 px-1.5 text-xs text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                {tabCount[id]}
              </span>
            )}
          </button>
        ))}
      </div>

      <div>
        {effectiveTab === 'proposal' &&
          (change.proposal ? (
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
              <Markdown source={change.proposal.body} />
            </div>
          ) : (
            <EmptyArtifact label="Este change no tiene proposal" />
          ))}

        {effectiveTab === 'design' &&
          (change.design ? (
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
              <Markdown source={change.design.body} />
            </div>
          ) : (
            <EmptyArtifact label="Este change no tiene design" />
          ))}

        {effectiveTab === 'tasks' &&
          (change.tasks ? (
            <TasksDoc tasks={change.tasks} />
          ) : (
            <EmptyArtifact label="Este change no tiene tasks" />
          ))}

        {effectiveTab === 'deltas' &&
          (change.deltas.length > 0 ? (
            <div className="space-y-4">
              {change.deltas.map((delta, i) => (
                <DeltaView key={i} delta={delta} highlight={highlightDelta === i} />
              ))}
            </div>
          ) : (
            <EmptyArtifact label="Este change no tiene delta specs" />
          ))}
      </div>
    </div>
  )
}

function EmptyArtifact({ label }: { label: string }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-400 dark:border-slate-700">
      {label}
    </div>
  )
}
