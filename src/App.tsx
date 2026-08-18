import { FolderOpen, Loader2, Upload } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { DragEvent } from 'react'
import { ChangeView } from './components/ChangeView'
import { Markdown } from './components/Markdown'
import { SearchResults } from './components/SearchResults'
import { Sidebar } from './components/Sidebar'
import { SpecView } from './components/SpecView'
import { ThemeToggle } from './components/ThemeToggle'
import { searchRepo } from './lib/search'
import { supportsDirectoryPicker } from './lib/loader'
import { useRepo } from './state/repoContext'

export default function App() {
  const {
    repo,
    loading,
    error,
    selection,
    query,
    watching,
    canWatch,
    reconnectNeeded,
    setSelection,
    setQuery,
    loadFromPicker,
    loadFromDrop,
    toggleWatching,
    reconnectToFolder,
  } = useRepo()
  const [dragging, setDragging] = useState(false)
  const dragDepth = useRef(0)

  useEffect(() => {
    if (repo) return
    setDragging(false)
  }, [repo])

  const handleDragOver = useCallback((e: DragEvent) => {
    e.preventDefault()
    if (e.dataTransfer?.items && Array.from(e.dataTransfer.items).some((i) => i.kind === 'file')) {
      dragDepth.current += 1
      setDragging(true)
    }
  }, [])

  const handleDragLeave = useCallback((e: DragEvent) => {
    e.preventDefault()
    dragDepth.current = Math.max(0, dragDepth.current - 1)
    if (dragDepth.current === 0) setDragging(false)
  }, [])

  const handleDrop = useCallback(
    (e: DragEvent) => {
      e.preventDefault()
      dragDepth.current = 0
      setDragging(false)
      if (e.dataTransfer) void loadFromDrop(e.dataTransfer)
    },
    [loadFromDrop],
  )

  const results = useMemo(
    () => (repo && query.trim() ? searchRepo(repo, query) : []),
    [repo, query],
  )
  const searching = Boolean(repo && query.trim())

  const specIndex = useMemo(() => {
    const map = new Map<string, number>()
    repo?.specs.forEach((s, i) => map.set(s.path, i))
    return map
  }, [repo])

  const changeIndex = useMemo(() => {
    const map = new Map<string, number>()
    repo?.changes.forEach((c, i) => map.set(c.path, i))
    return map
  }, [repo])

  const content = renderContent()

  function renderContent() {
    if (searching) {
      return (
        <SearchResults
          query={query}
          results={results}
          onSelect={(s) => {
            setSelection(s)
            setQuery('')
          }}
        />
      )
    }
    if (!repo) return null
    if (!selection) return <Welcome repoSpecs={repo.specs.length} />
    switch (selection.kind) {
      case 'project':
        return (
          <div className="mx-auto max-w-3xl">
            <h1 className="mb-4 text-2xl font-bold text-slate-900 dark:text-slate-100">project.md</h1>
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
              <Markdown source={repo.project ?? '_Sin contenido en project.md_'} />
            </div>
          </div>
        )
      case 'spec': {
        const spec = repo.specs[specIndex.get(selection.specPath) ?? -1]
        if (!spec) return <NotFound />
        return <SpecView spec={spec} />
      }
      case 'requirement': {
        const spec = repo.specs[specIndex.get(selection.specPath) ?? -1]
        if (!spec) return <NotFound />
        return <SpecView spec={spec} highlightIndex={selection.index} />
      }
      case 'change': {
        const change = repo.changes[changeIndex.get(selection.changePath) ?? -1]
        if (!change) return <NotFound />
        return <ChangeView change={change} initialTab={selection.tab} />
      }
      case 'delta': {
        const change = repo.changes[changeIndex.get(selection.changePath) ?? -1]
        if (!change) return <NotFound />
        return <ChangeView change={change} initialTab="deltas" highlightDelta={selection.deltaIndex} />
      }
    }
  }

  return (
    <div
      className="flex h-full flex-col"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <header className="flex h-14 shrink-0 items-center gap-3 border-b border-slate-200 bg-white px-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-sky-500 to-violet-600 text-xs font-black text-white">
            OS
          </span>
          <span className="text-sm font-bold tracking-tight text-slate-900 dark:text-slate-100">
            OpenSpec GUI
          </span>
        </div>

        <div className="ml-auto flex items-center gap-2">
          {loading && (
            <span className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <Loader2 size={14} className="animate-spin" />
              Leyendo…
            </span>
          )}
          <button
            type="button"
            onClick={() => void toggleWatching()}
            disabled={!canWatch}
            title={
              !canWatch
                ? 'Auto-actualización requiere “Elegir carpeta”'
                : watching
                  ? 'Pausar auto-actualización'
                  : 'Activar auto-actualización'
            }
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <span className="relative flex h-2 w-2">
              {watching && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              )}
              <span
                className={`relative inline-flex h-2 w-2 rounded-full ${
                  watching
                    ? 'bg-emerald-500'
                    : reconnectNeeded
                      ? 'bg-amber-400'
                      : 'bg-slate-300 dark:bg-slate-600'
                }`}
              />
            </span>
            Auto-refresh
          </button>
          <button
            type="button"
            onClick={() => void loadFromPicker()}
            disabled={!supportsDirectoryPicker()}
            title={
              supportsDirectoryPicker()
                ? 'Elegir carpeta openspec/'
                : 'Este navegador no soporta el selector de carpetas; usa drag & drop'
            }
            className="flex items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FolderOpen size={15} />
            Elegir carpeta
          </button>
          <ThemeToggle />
        </div>
      </header>

      {error && (
        <div className="border-b border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-300">
          {error}
        </div>
      )}

      {repo && reconnectNeeded && canWatch && (
        <div className="flex items-center gap-3 border-b border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200">
          <span>Reconecta tu carpeta para reactivar la auto-actualización.</span>
          <button
            type="button"
            onClick={() => void reconnectToFolder()}
            className="rounded-md bg-amber-600 px-2.5 py-0.5 text-xs font-medium text-white transition-colors hover:bg-amber-500"
          >
            Reconectar
          </button>
        </div>
      )}

      {repo && !canWatch && (
        <div className="border-b border-slate-200 bg-slate-50 px-4 py-2 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
          Auto-actualización disponible con “Elegir carpeta”. Con drag &amp; drop la carpeta se lee
          una sola vez.
        </div>
      )}

      {repo ? (
        <div className="flex min-h-0 flex-1">
          <Sidebar
            specs={repo.specs.map((s) => ({
              capability: s.capability,
              path: s.path,
              requirementCount: s.requirements.length,
            }))}
            changes={repo.changes}
            selection={selection}
            query={query}
            onQuery={setQuery}
            onSelect={setSelection}
          />
          <main className="min-w-0 flex-1 overflow-y-auto p-6">{content}</main>
        </div>
      ) : (
        <main className="flex min-h-0 flex-1 items-center justify-center p-6">{content ?? <Landing />}</main>
      )}

      {dragging && !repo && (
        <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-sky-500/10 backdrop-blur-sm">
          <div className="rounded-2xl border-2 border-dashed border-sky-500 bg-white/80 p-10 text-center dark:bg-slate-900/80">
            <Upload size={40} className="mx-auto mb-3 text-sky-500" />
            <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Suelta la carpeta openspec/
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Se leerán specs/ y changes/ de forma recursiva
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

function Landing() {
  return (
    <div className="max-w-xl text-center">
      <span className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-violet-600 text-2xl font-black text-white shadow-lg">
        OS
      </span>
      <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">
        Visualiza tus specs de OpenSpec
      </h1>
      <p className="mt-3 text-slate-500 dark:text-slate-400">
        Arrastra tu carpeta <code className="rounded bg-slate-200 px-1.5 py-0.5 font-mono text-sm text-slate-700 dark:bg-slate-800 dark:text-slate-200">openspec/</code>{' '}
        aquí o usa “Elegir carpeta” para explorar la estructura de specs y changes de forma gráfica.
      </p>
    </div>
  )
}

function Welcome({ repoSpecs }: { repoSpecs: number }) {
  return (
    <div className="mx-auto max-w-md pt-20 text-center">
      <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
        Repo cargado con {repoSpecs} spec{repoSpecs === 1 ? '' : 's'}
      </h2>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        Selecciona un elemento en el panel lateral para inspeccionarlo.
      </p>
    </div>
  )
}

function NotFound() {
  return (
    <div className="mx-auto max-w-md pt-20 text-center text-sm text-slate-400">
      Elemento no encontrado en el repo cargado.
    </div>
  )
}
