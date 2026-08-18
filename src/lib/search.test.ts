import { describe, expect, it } from 'vitest'
import type { OpenSpecRepo } from '../types'
import { buildRepo } from './loader'
import { normalize, searchRepo } from './search'

function sampleRepo(): OpenSpecRepo {
  return buildRepo([
    {
      path: 'project.md',
      name: 'project.md',
      content: 'Tech stack: TypeScript, React, Node.js',
    },
    {
      path: 'specs/auth/spec.md',
      name: 'spec.md',
      content: `# Auth Specification

## Purpose
Handles authentication.

### Requirement: User Authentication
The system SHALL issue a JWT token on login.

#### Scenario: Valid credentials
- GIVEN a user with valid credentials
- WHEN they submit the form
- THEN a token is returned
`,
    },
    {
      path: 'changes/add-dark-mode/proposal.md',
      name: 'proposal.md',
      content: `# Add dark mode

## Why
Users want a dark theme at night.
`,
    },
    {
      path: 'changes/add-dark-mode/tasks.md',
      name: 'tasks.md',
      content: `# Tasks
- [ ] Create theme provider
- [x] Add toggle
`,
    },
    {
      path: 'changes/add-dark-mode/specs/ui/spec.md',
      name: 'spec.md',
      content: `# Delta for UI

## ADDED Requirements

### Requirement: Theme Selection
The system SHALL allow a light/dark switch.
`,
    },
  ])
}

describe('normalize', () => {
  it('lowercases and strips diacritics', () => {
    expect(normalize('Autenticación')).toBe('autenticacion')
  })
})

describe('searchRepo', () => {
  it('finds requirements by name', () => {
    const results = searchRepo(sampleRepo(), 'authentication')
    expect(results.some((r) => r.kind === 'requirement' && r.title === 'User Authentication')).toBe(
      true,
    )
  })

  it('finds text in bodies and scenarios', () => {
    const results = searchRepo(sampleRepo(), 'dark theme')
    expect(results.some((r) => r.title.includes('Proposal'))).toBe(true)
  })

  it('finds delta requirements', () => {
    const results = searchRepo(sampleRepo(), 'theme selection')
    expect(results.some((r) => r.kind === 'delta')).toBe(true)
  })

  it('finds tasks', () => {
    const results = searchRepo(sampleRepo(), 'theme provider')
    expect(results.some((r) => r.kind === 'task')).toBe(true)
  })

  it('returns empty for no matches', () => {
    expect(searchRepo(sampleRepo(), 'zzzz-not-found')).toHaveLength(0)
  })

  it('returns empty for blank query', () => {
    expect(searchRepo(sampleRepo(), '   ')).toHaveLength(0)
  })
})
