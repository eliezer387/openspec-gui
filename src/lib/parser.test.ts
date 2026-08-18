import { describe, expect, it } from 'vitest'
import {
  deltaToDeltaSpec,
  isDeltaSpecPath,
  isSpecPath,
  parseScenarioSteps,
  parseTasks,
  specToSpecFile,
} from './parser'

describe('parseScenarioSteps', () => {
  it('parses GIVEN/WHEN/THEN/AND bullets', () => {
    const steps = parseScenarioSteps([
      '- **GIVEN** a user with valid credentials',
      '- **WHEN** the user submits the login form',
      '- **THEN** a JWT token is returned',
      '- AND the user is redirected to dashboard',
    ])
    expect(steps).toEqual([
      { type: 'GIVEN', text: 'a user with valid credentials' },
      { type: 'WHEN', text: 'the user submits the login form' },
      { type: 'THEN', text: 'a JWT token is returned' },
      { type: 'AND', text: 'the user is redirected to dashboard' },
    ])
  })

  it('skips non-step lines', () => {
    const steps = parseScenarioSteps(['some prose', '- GIVEN x', '- WHEN y'])
    expect(steps).toHaveLength(2)
  })
})

describe('specToSpecFile', () => {
  const raw = `# Auth Specification

## Purpose
Authentication and session management.

### Requirement: User Authentication
The system SHALL issue a JWT token upon successful login.

#### Scenario: Valid credentials
- **GIVEN** a user with valid credentials
- **WHEN** the user submits login form
- **THEN** a JWT token is returned

#### Scenario: Invalid credentials
- GIVEN invalid credentials
- WHEN the user submits login form
- THEN an error message is displayed

### Requirement: Session Expiration
The system MUST expire sessions after 30 minutes of inactivity.
`

  it('extracts title, capability and requirements', () => {
    const spec = specToSpecFile(raw, 'specs/auth/spec.md')
    expect(spec.title).toBe('Auth Specification')
    expect(spec.capability).toBe('auth')
    expect(spec.requirements).toHaveLength(2)
    expect(spec.requirements[0].name).toBe('User Authentication')
  })

  it('attaches scenarios to the right requirement', () => {
    const spec = specToSpecFile(raw, 'specs/auth/spec.md')
    expect(spec.requirements[0].scenarios).toHaveLength(2)
    expect(spec.requirements[0].scenarios[0].name).toBe('Valid credentials')
    expect(spec.requirements[1].scenarios).toHaveLength(0)
  })

  it('detects RFC 2119 keywords', () => {
    const spec = specToSpecFile(raw, 'specs/auth/spec.md')
    expect(spec.requirements[0].keywords).toEqual(['SHALL'])
    expect(spec.requirements[1].keywords).toEqual(['MUST'])
  })
})

describe('deltaToDeltaSpec', () => {
  const raw = `# Delta for UI

## ADDED Requirements

### Requirement: Theme Selection
The system SHALL allow users to choose between light and dark themes.

#### Scenario: Manual toggle
- GIVEN a user on any page
- WHEN the user clicks the theme toggle
- THEN the theme switches immediately

## REMOVED Requirements

### Requirement: Legacy Dark Flag
The system MUST NOT rely on the legacy dark flag.
`

  it('groups requirements by delta section type', () => {
    const delta = deltaToDeltaSpec(raw, 'changes/add-dark-mode/specs/ui/spec.md')
    expect(delta.capability).toBe('ui')
    expect(delta.sections).toHaveLength(2)
    expect(delta.sections[0].type).toBe('ADDED')
    expect(delta.sections[0].requirements[0].name).toBe('Theme Selection')
    expect(delta.sections[1].type).toBe('REMOVED')
    expect(delta.sections[1].requirements[0].name).toBe('Legacy Dark Flag')
  })
})

describe('parseTasks', () => {
  it('parses checked/unchecked tasks with depth', () => {
    const { taskItems } = parseTasks(`# Tasks

- [ ] Add theme context provider
- [x] Create toggle component
  - [ ] Wire up localStorage
`)
    expect(taskItems).toEqual([
      { text: 'Add theme context provider', checked: false, depth: 0 },
      { text: 'Create toggle component', checked: true, depth: 0 },
      { text: 'Wire up localStorage', checked: false, depth: 1 },
    ])
  })

  it('groups tasks by section heading', () => {
    const { title, intro, groups } = parseTasks(`# Tasks

## Backend

- [x] Add cookie on login
  - [x] Issue refresh token
- [ ] Add refresh endpoint

## Frontend

- [ ] Add checkbox to form

Some trailing note
`)
    expect(title).toBe('Tasks')
    expect(groups).toEqual([
      {
        heading: 'Backend',
        items: [
          { text: 'Add cookie on login', checked: true, depth: 0 },
          { text: 'Issue refresh token', checked: true, depth: 1 },
          { text: 'Add refresh endpoint', checked: false, depth: 0 },
        ],
      },
      {
        heading: 'Frontend',
        items: [{ text: 'Add checkbox to form', checked: false, depth: 0 }],
      },
    ])
    expect(intro).toContain('Some trailing note')
  })

  it('keeps tasks before any heading in a default group', () => {
    const { groups } = parseTasks(`- [ ] Untyped task
- [x] Done task
`)
    expect(groups).toEqual([
      {
        heading: '',
        items: [
          { text: 'Untyped task', checked: false, depth: 0 },
          { text: 'Done task', checked: true, depth: 0 },
        ],
      },
    ])
  })
})

describe('path helpers', () => {
  it('recognizes spec and delta spec paths', () => {
    expect(isSpecPath('specs/auth/spec.md')).toBe(true)
    expect(isSpecPath('specs/auth/sub/spec.md')).toBe(false)
    expect(isDeltaSpecPath('changes/add-dark-mode/specs/ui/spec.md')).toBe(true)
    expect(isDeltaSpecPath('changes/add-dark-mode/proposal.md')).toBe(false)
  })
})
