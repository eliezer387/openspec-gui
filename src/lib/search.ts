import type { Change, OpenSpecRepo, Selection } from '../types'

export type SearchResultKind =
  | 'project'
  | 'spec'
  | 'requirement'
  | 'scenario'
  | 'change'
  | 'task'
  | 'delta'

export interface SearchResult {
  id: string
  kind: SearchResultKind
  title: string
  snippet: string
  selection: Selection
}

interface Doc {
  id: string
  kind: SearchResultKind
  title: string
  text: string
  snippet: string
  selection: Selection
}

export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

function terms(query: string): string[] {
  return normalize(query)
    .split(/\s+/)
    .filter((t) => t.length > 0)
}

function matches(text: string, queryTerms: string[]): boolean {
  return queryTerms.every((t) => text.includes(t))
}

function snippet(text: string, queryTerms: string[], width = 80): string {
  const first = queryTerms[0]
  const idx = text.indexOf(first)
  if (idx < 0) return text.slice(0, width)
  const start = Math.max(0, idx - Math.floor(width / 3))
  const slice = text.slice(start, start + width)
  return (start > 0 ? '…' : '') + slice + (start + width < text.length ? '…' : '')
}

export function searchRepo(repo: OpenSpecRepo, query: string, limit = 60): SearchResult[] {
  const queryTerms = terms(query)
  if (queryTerms.length === 0) return []

  const docs: Doc[] = []

  if (repo.project) {
    docs.push({
      id: 'project',
      kind: 'project',
      title: 'project.md',
      text: repo.project,
      snippet: repo.project,
      selection: { kind: 'project' },
    })
  }

  for (const spec of repo.specs) {
    docs.push({
      id: `spec:${spec.path}`,
      kind: 'spec',
      title: spec.title,
      text: spec.capability,
      snippet: spec.capability,
      selection: { kind: 'spec', specPath: spec.path },
    })
    spec.requirements.forEach((req, index) => {
      const text = `${req.name}\n${req.body}\n${req.scenarios
        .map((s) => `${s.name}\n${s.steps.map((st) => `${st.type} ${st.text}`).join('\n')}`)
        .join('\n')}`
      docs.push({
        id: `req:${spec.path}:${index}`,
        kind: 'requirement',
        title: req.name,
        text,
        snippet: text,
        selection: { kind: 'requirement', specPath: spec.path, index },
      })
    })
  }

  for (const change of repo.changes) {
    if (change.proposal) {
      docs.push({
        id: `proposal:${change.path}`,
        kind: 'change',
        title: `${change.name} — Proposal`,
        text: change.proposal.body,
        snippet: change.proposal.body,
        selection: { kind: 'change', changePath: change.path, tab: 'proposal' },
      })
    }
    if (change.design) {
      docs.push({
        id: `design:${change.path}`,
        kind: 'change',
        title: `${change.name} — Design`,
        text: change.design.body,
        snippet: change.design.body,
        selection: { kind: 'change', changePath: change.path, tab: 'design' },
      })
    }
    if (change.tasks) {
      const taskText = change.tasks.taskItems.map((t) => t.text).join('\n')
      docs.push({
        id: `tasks:${change.path}`,
        kind: 'task',
        title: `${change.name} — Tasks`,
        text: taskText,
        snippet: taskText,
        selection: { kind: 'change', changePath: change.path, tab: 'tasks' },
      })
    }
    change.deltas.forEach((delta, deltaIndex) => {
      for (const section of delta.sections) {
        for (const req of section.requirements) {
          const text = `${req.name}\n${req.body}`
          docs.push({
            id: `delta:${change.path}:${deltaIndex}:${req.name}`,
            kind: 'delta',
            title: `${change.name} · ${delta.capability} (${section.type}) — ${req.name}`,
            text,
            snippet: text,
            selection: { kind: 'delta', changePath: change.path, deltaIndex },
          })
        }
      }
    })
  }

  const ranked: Doc[] = []
  for (const doc of docs) {
    if (matches(normalize(doc.text), queryTerms)) {
      ranked.push({ ...doc, snippet: snippet(doc.snippet, queryTerms) })
    }
  }

  const kindOrder: Record<SearchResultKind, number> = {
    spec: 0,
    requirement: 1,
    scenario: 2,
    change: 3,
    delta: 4,
    task: 5,
    project: 6,
  }

  ranked.sort((a, b) => {
    const ta = matches(normalize(a.title), queryTerms) ? 0 : 1
    const tb = matches(normalize(b.title), queryTerms) ? 0 : 1
    if (ta !== tb) return ta - tb
    return kindOrder[a.kind] - kindOrder[b.kind]
  })

  return ranked.slice(0, limit).map((d) => ({
    id: d.id,
    kind: d.kind,
    title: d.title,
    snippet: d.snippet,
    selection: d.selection,
  }))
}

export function changeSearchIndex(change: Change): string {
  const parts: string[] = []
  if (change.proposal) parts.push(change.proposal.body)
  if (change.design) parts.push(change.design.body)
  if (change.tasks) parts.push(change.tasks.taskItems.map((t) => t.text).join('\n'))
  return parts.join('\n')
}
