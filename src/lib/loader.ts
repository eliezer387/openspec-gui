import type { Change, OpenSpecRepo, SpecFile } from '../types'
import {
  deltaToDeltaSpec,
  docToArtifact,
  isDeltaSpecPath,
  isSpecPath,
  parseTasks,
  specToSpecFile,
} from './parser'

export interface TextFile {
  path: string
  name: string
  content: string
}

const ARCHIVE_RE = /^changes\/archive\/(\d{4}-\d{2}-\d{2})-([^/]+)$/
const CHANGE_RE = /^changes\/([^/]+)$/

interface ChangeAcc {
  change: Change
}

export function buildRepo(files: TextFile[]): OpenSpecRepo {
  const specs: SpecFile[] = []
  const changes = new Map<string, ChangeAcc>()
  const errors: string[] = []
  let project: string | undefined

  for (const file of files) {
    const p = file.path
    try {
      if (p === 'project.md' || p.endsWith('/project.md')) {
        project = file.content
        continue
      }
      if (isSpecPath(p)) {
        specs.push(specToSpecFile(file.content, p))
        continue
      }
      if (isDeltaSpecPath(p)) {
        const dir = p.replace(/\/specs\/[^/]+\/spec\.md$/, '')
        getChange(changes, dir).change.deltas.push(deltaToDeltaSpec(file.content, p))
        continue
      }
      if (p.endsWith('/proposal.md') || p.endsWith('/design.md') || p.endsWith('/tasks.md')) {
        const dir = p.replace(/\/[^/]+\.md$/, '')
        const acc = getChange(changes, dir)
        if (p.endsWith('/proposal.md')) acc.change.proposal = docToArtifact(file.content, p)
        else if (p.endsWith('/design.md')) acc.change.design = docToArtifact(file.content, p)
        else {
          const tasks = parseTasks(file.content)
          acc.change.tasks = {
            title: tasks.title,
            body: tasks.intro,
            taskItems: tasks.taskItems,
            groups: tasks.groups,
          }
        }
        continue
      }
    } catch (err) {
      errors.push(`Error parsing ${p}: ${err instanceof Error ? err.message : String(err)}`)
    }
  }

  const sorted = [...changes.values()]
    .map((a) => a.change)
    .sort((a, b) => {
      const ad = a.archiveDate ?? ''
      const bd = b.archiveDate ?? ''
      if (ad && bd) return ad < bd ? 1 : ad > bd ? -1 : 0
      if (ad) return -1
      if (bd) return 1
      return a.name < b.name ? -1 : a.name > b.name ? 1 : 0
    })

  return { project, specs, changes: sorted, errors }
}

function getChange(changes: Map<string, ChangeAcc>, dir: string): ChangeAcc {
  let acc = changes.get(dir)
  if (!acc) {
    const mArchive = ARCHIVE_RE.exec(dir)
    const mActive = CHANGE_RE.exec(dir)
    const name = mArchive?.[2] ?? mActive?.[1] ?? dir.split('/').pop() ?? dir
    acc = {
      change: {
        name,
        path: dir,
        archiveDate: mArchive?.[1],
        deltas: [],
      },
    }
    changes.set(dir, acc)
  }
  return acc
}

export function supportsDirectoryPicker(): boolean {
  return typeof window !== 'undefined' && 'showDirectoryPicker' in window
}

export async function loadFromFileList(files: FileList): Promise<{
  repo: OpenSpecRepo
  files: TextFile[]
}> {
  const textFiles = await Promise.all(
    Array.from(files)
      .filter((file) => /\.md$/i.test(file.name))
      .map(async (file) => ({
        path: file.webkitRelativePath || file.name,
        name: file.name,
        content: await file.text(),
      })),
  )
  return { repo: buildRepo(textFiles), files: textFiles }
}

export async function loadFromDirectoryPicker(): Promise<{
  repo: OpenSpecRepo
  files: TextFile[]
  handle: FileSystemDirectoryHandle
}> {
  const handle = await window.showDirectoryPicker({ mode: 'read' })
  const files = await readDirectoryFiles(handle)
  return { repo: buildRepo(files), files, handle }
}

export async function readDirectoryFiles(
  dir: FileSystemDirectoryHandle,
): Promise<TextFile[]> {
  const out: TextFile[] = []
  await walkHandle(dir, out, '')
  return out
}

export async function walkHandle(
  dir: FileSystemDirectoryHandle,
  out: TextFile[],
  prefix: string,
): Promise<void> {
  for await (const [name, entry] of dir.entries()) {
    if (entry.kind === 'directory') {
      await walkHandle(entry, out, prefix ? `${prefix}/${name}` : name)
    } else if (entry.kind === 'file' && /\.md$/i.test(name)) {
      const file = await entry.getFile()
      const content = await file.text()
      out.push({ path: prefix ? `${prefix}/${name}` : name, name, content })
    }
  }
}

interface WebKitEntry {
  isFile: boolean
  isDirectory: boolean
  name: string
  fullPath?: string
  file: (cb: (f: File) => void) => void
  createReader?: () => {
    readEntries: (cb: (entries: WebKitEntry[]) => void) => void
  }
}

interface WebKitItem {
  webkitGetAsEntry?: () => WebKitEntry | null
  getAsFile?: () => File | null
}

export function loadFromDataTransfer(dt: DataTransfer): Promise<{
  repo: OpenSpecRepo
  files: TextFile[]
}> {
  const items = Array.from(dt.items ?? [])
  const entries: WebKitEntry[] = []
  for (const item of items) {
    const it = item as WebKitItem
    const entry = it.webkitGetAsEntry?.()
    if (entry) entries.push(entry)
  }
  return readEntries(entries).then((files) => ({ repo: buildRepo(files), files }))
}

async function readEntries(entries: WebKitEntry[], prefix = ''): Promise<TextFile[]> {
  const out: TextFile[] = []
  for (const entry of entries) {
    if (entry.isDirectory) {
      const reader = entry.createReader?.()
      if (reader) {
        const sub = await new Promise<WebKitEntry[]>((resolve) => {
          const all: WebKitEntry[] = []
          const read = () => {
            reader.readEntries((batch) => {
              if (batch.length === 0) resolve(all)
              else {
                all.push(...batch)
                read()
              }
            })
          }
          read()
        })
        const childPrefix = prefix ? `${prefix}/${entry.name}` : entry.name
        out.push(...(await readEntries(sub, childPrefix)))
      }
    } else if (entry.isFile && /\.md$/i.test(entry.name)) {
      const content = await new Promise<string>((resolve, reject) => {
        entry.file((f) => f.text().then(resolve, reject))
      })
      const path = prefix ? `${prefix}/${entry.name}` : entry.name
      out.push({ path, name: entry.name, content })
    }
  }
  return out
}

export type { Change }
