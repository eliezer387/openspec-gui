import { describe, expect, it } from 'vitest'
import { buildRepo } from './loader'

describe('buildRepo', () => {
  it('groups artifacts into active and archived changes', () => {
    const repo = buildRepo([
      { path: 'specs/auth/spec.md', name: 'spec.md', content: '# Auth\n\n### Requirement: Login\nSHALL work.\n' },
      {
        path: 'changes/add-remember-me/proposal.md',
        name: 'proposal.md',
        content: '# Remember me\n\nKeep sessions alive.\n',
      },
      {
        path: 'changes/add-remember-me/specs/auth/spec.md',
        name: 'spec.md',
        content: '# Delta\n\n## ADDED Requirements\n\n### Requirement: Persistent\nSHALL persist.\n',
      },
      {
        path: 'changes/archive/2025-06-12-add-dark-mode/tasks.md',
        name: 'tasks.md',
        content: '# Tasks\n- [x] Done\n',
      },
    ])

    expect(repo.specs).toHaveLength(1)
    expect(repo.changes).toHaveLength(2)

    const active = repo.changes.find((c) => !c.archiveDate)
    const archived = repo.changes.find((c) => c.archiveDate)

    expect(active?.name).toBe('add-remember-me')
    expect(active?.proposal).toBeDefined()
    expect(active?.deltas).toHaveLength(1)

    expect(archived?.name).toBe('add-dark-mode')
    expect(archived?.archiveDate).toBe('2025-06-12')
    expect(archived?.tasks).toBeDefined()
  })
})
