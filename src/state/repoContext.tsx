import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { OpenSpecRepo, Selection } from '../types'
import {
  buildRepo,
  loadFromDataTransfer,
  loadFromDirectoryPicker,
  loadFromFileList,
  readDirectoryFiles,
} from '../lib/loader'
import type { TextFile } from '../lib/loader'
import { DirectoryWatcher } from '../lib/watch'
import type { WatchSource } from '../lib/watch'
import {
  loadHandle,
  queryReadPermission,
  requestReadPermission,
  saveHandle,
} from '../lib/handleStore'

const FILES_KEY = 'openspec-gui-files'
const SELECTION_KEY = 'openspec-gui-selection'
const WATCH_INTERVAL_MS = 2000

interface RepoState {
  repo: OpenSpecRepo | null
  loading: boolean
  error: string | null
  selection: Selection | null
  query: string
  watching: boolean
  canWatch: boolean
  reconnectNeeded: boolean
  setSelection: (s: Selection | null) => void
  setQuery: (q: string) => void
  loadTextFiles: (files: TextFile[]) => void
  loadFromPicker: () => Promise<void>
  loadFromFileInput: (files: FileList) => Promise<void>
  loadFromDrop: (dt: DataTransfer) => Promise<void>
  toggleWatching: () => Promise<void>
  reconnectToFolder: () => Promise<void>
}

const RepoContext = createContext<RepoState | null>(null)

function loadPersistedFiles(): TextFile[] | null {
  try {
    const raw = window.localStorage.getItem(FILES_KEY)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return null
    const files = parsed.filter(
      (f): f is TextFile =>
        !!f &&
        typeof (f as TextFile).path === 'string' &&
        typeof (f as TextFile).content === 'string',
    )
    return files.length > 0 ? files : null
  } catch {
    return null
  }
}

function persistFiles(files: TextFile[]): void {
  try {
    window.localStorage.setItem(FILES_KEY, JSON.stringify(files))
  } catch {
    // storage full or unavailable; persistence is best-effort
  }
}

function loadPersistedSelection(): Selection | null {
  try {
    const raw = window.localStorage.getItem(SELECTION_KEY)
    if (!raw) return null
    return JSON.parse(raw) as Selection
  } catch {
    return null
  }
}

function persistSelection(selection: Selection | null): void {
  try {
    if (selection) window.localStorage.setItem(SELECTION_KEY, JSON.stringify(selection))
    else window.localStorage.removeItem(SELECTION_KEY)
  } catch {
    // best-effort
  }
}

function validateSelection(repo: OpenSpecRepo, sel: Selection | null): Selection | null {
  if (!sel) return null
  switch (sel.kind) {
    case 'project':
      return sel
    case 'spec': {
      const spec = repo.specs.find((s) => s.path === sel.specPath)
      return spec ? sel : null
    }
    case 'requirement': {
      const spec = repo.specs.find((s) => s.path === sel.specPath)
      return spec && sel.index >= 0 && sel.index < spec.requirements.length ? sel : null
    }
    case 'change': {
      const change = repo.changes.find((c) => c.path === sel.changePath)
      return change ? sel : null
    }
    case 'delta': {
      const change = repo.changes.find((c) => c.path === sel.changePath)
      return change && sel.deltaIndex >= 0 && sel.deltaIndex < change.deltas.length ? sel : null
    }
  }
}

export function RepoProvider({ children }: { children: ReactNode }) {
  const [repo, setRepo] = useState<OpenSpecRepo | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selection, setSelectionState] = useState<Selection | null>(null)
  const [query, setQuery] = useState('')
  const [watching, setWatching] = useState(false)
  const [handle, setHandle] = useState<FileSystemDirectoryHandle | null>(null)
  const [reconnectNeeded, setReconnectNeeded] = useState(false)

  const watcherRef = useRef<WatchSource | null>(null)
  const handleRef = useRef<FileSystemDirectoryHandle | null>(null)

  useEffect(() => {
    handleRef.current = handle
  }, [handle])

  const setSelection = useCallback((s: Selection | null) => {
    setSelectionState(s)
    persistSelection(s)
  }, [])

  const applyFiles = useCallback(
    (files: TextFile[], opts?: { keepSelection?: boolean }) => {
      const built = buildRepo(files)
      persistFiles(files)
      setRepo(built)
      setError(null)
      if (opts?.keepSelection) {
        setSelectionState((prev) => {
          const next = prev ? validateSelection(built, prev) : null
          persistSelection(next)
          return next
        })
      } else {
        setSelectionState(null)
        persistSelection(null)
      }
    },
    [],
  )

  const stopWatch = useCallback(() => {
    watcherRef.current?.stop()
    watcherRef.current = null
    setWatching(false)
  }, [])

  const startWatch = useCallback(
    async (h: FileSystemDirectoryHandle) => {
      await saveHandle(h)
      watcherRef.current?.stop()
      const watcher = new DirectoryWatcher(h, WATCH_INTERVAL_MS)
      watcherRef.current = watcher
      await watcher.start((files) => applyFiles(files, { keepSelection: true }))
      setWatching(true)
      setReconnectNeeded(false)
    },
    [applyFiles],
  )

  const toggleWatching = useCallback(async () => {
    if (watching) {
      stopWatch()
      return
    }
    if (handleRef.current) await startWatch(handleRef.current)
  }, [watching, startWatch, stopWatch])

  const reconnectToFolder = useCallback(async () => {
    const h = handleRef.current
    if (!h) return
    const permission = await requestReadPermission(h)
    if (permission === 'granted') {
      const files = await readDirectoryFiles(h)
      applyFiles(files)
      await startWatch(h)
    } else {
      setReconnectNeeded(true)
    }
  }, [applyFiles, startWatch])

  const loadTextFiles = useCallback(
    (files: TextFile[]) => {
      stopWatch()
      applyFiles(files)
    },
    [applyFiles, stopWatch],
  )

  const loadFromPicker = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const { files, handle: dirHandle } = await loadFromDirectoryPicker()
      applyFiles(files)
      setHandle(dirHandle)
      await startWatch(dirHandle)
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setLoading(false)
    }
  }, [applyFiles, startWatch])

  const loadFromFileInput = useCallback(
    async (files: FileList) => {
      setLoading(true)
      setError(null)
      stopWatch()
      try {
        const { files: textFiles } = await loadFromFileList(files)
        applyFiles(textFiles)
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err))
      } finally {
        setLoading(false)
      }
    },
    [applyFiles, stopWatch],
  )

  const loadFromDrop = useCallback(
    async (dt: DataTransfer) => {
      setLoading(true)
      setError(null)
      stopWatch()
      try {
        const { files } = await loadFromDataTransfer(dt)
        applyFiles(files)
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err))
      } finally {
        setLoading(false)
      }
    },
    [applyFiles, stopWatch],
  )

  // On boot: restore the last persisted repo snapshot first, then, if a
  // directory handle was persisted and the permission is still granted,
  // restore the live folder and resume watching. All browser-only reads
  // happen after mount so the server-rendered shell always matches the
  // initial client render.
  useEffect(() => {
    let cancelled = false
    void (async () => {
      const files = loadPersistedFiles()
      if (cancelled) return
      if (files) {
        applyFiles(files)
        const persisted = loadPersistedSelection()
        if (persisted) setSelectionState(validateSelection(buildRepo(files), persisted))
      }
      const stored = await loadHandle()
      if (cancelled || !stored) return
      setHandle(stored)
      const permission = await queryReadPermission(stored)
      if (cancelled) return
      if (permission === 'granted') {
        const live = await readDirectoryFiles(stored)
        if (cancelled) return
        applyFiles(live, { keepSelection: true })
        await startWatch(stored)
      } else {
        setReconnectNeeded(true)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [applyFiles, startWatch])

  // Stop the watcher when the provider unmounts.
  useEffect(() => {
    return () => {
      watcherRef.current?.stop()
      watcherRef.current = null
    }
  }, [])

  const canWatch = handle !== null

  const value: RepoState = {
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
    loadTextFiles,
    loadFromPicker,
    loadFromFileInput,
    loadFromDrop,
    toggleWatching,
    reconnectToFolder,
  }

  return <RepoContext.Provider value={value}>{children}</RepoContext.Provider>
}

export function useRepo(): RepoState {
  const ctx = useContext(RepoContext)
  if (!ctx) throw new Error('useRepo must be used within RepoProvider')
  return ctx
}
