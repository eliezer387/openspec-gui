import { CheckCircle2, ChevronDown, ChevronRight, Circle } from 'lucide-react'
import { useState } from 'react'
import type { TaskDoc, TaskGroup, TaskItem } from '../types'
import { useI18n } from '../i18n'
import { Markdown } from './Markdown'

export function TasksDoc({ tasks }: { tasks: TaskDoc }) {
  const { t } = useI18n()
  const items = tasks.taskItems
  const done = items.filter((t) => t.checked).length

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all"
            style={{ width: items.length ? `${(done / items.length) * 100}%` : '0%' }}
          />
        </div>
        <span className="shrink-0 text-sm text-slate-500 dark:text-slate-400">
          {t('tasks.completed', { done, total: items.length })}
        </span>
      </div>

      {tasks.body && (
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
          <Markdown source={tasks.body} />
        </div>
      )}

      {items.length === 0 && (
        <p className="text-sm italic text-slate-400">{t('tasks.none')}</p>
      )}

      {tasks.groups.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
          {tasks.groups.map((group, gi) => (
            <TaskGroupBlock key={gi} group={group} isLast={gi === tasks.groups.length - 1} />
          ))}
        </div>
      )}
    </div>
  )
}

function TaskGroupBlock({ group, isLast }: { group: TaskGroup; isLast: boolean }) {
  const { t } = useI18n()
  const [open, setOpen] = useState(true)
  const done = group.items.filter((t) => t.checked).length
  return (
    <section className={isLast ? '' : 'border-b border-slate-100 dark:border-slate-800'}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-2 bg-slate-50 px-4 py-2 text-left hover:bg-slate-100 dark:bg-slate-800/60 dark:hover:bg-slate-800"
      >
        {open ? <ChevronDown size={14} className="shrink-0 text-slate-400" /> : <ChevronRight size={14} className="shrink-0 text-slate-400" />}
        <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
          {group.heading || t('tasks.general')}
        </h3>
        <span className="ml-auto shrink-0 text-xs text-slate-400">
          {done}/{group.items.length}
        </span>
      </button>
      {open && (
        <ul className="space-y-0.5 px-3 py-2">
          {group.items.map((task, i) => (
            <TaskRow key={i} task={task} />
          ))}
        </ul>
      )}
    </section>
  )
}

function TaskRow({ task }: { task: TaskItem }) {
  return (
    <li
      style={{ paddingLeft: task.depth * 20 }}
      className={`flex items-start gap-2 rounded-lg px-2 py-1.5 text-sm ${
        task.checked
          ? 'text-slate-400 line-through dark:text-slate-500'
          : 'text-slate-700 dark:text-slate-200'
      }`}
    >
      {task.checked ? (
        <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-500" />
      ) : (
        <Circle size={16} className="mt-0.5 shrink-0 text-slate-400" />
      )}
      <span>{task.text}</span>
    </li>
  )
}