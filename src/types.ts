export type RfcKeyword =
  | 'MUST'
  | 'MUST NOT'
  | 'SHALL'
  | 'SHALL NOT'
  | 'SHOULD'
  | 'SHOULD NOT'
  | 'MAY'

export type ScenarioStepType = 'GIVEN' | 'WHEN' | 'THEN' | 'AND'

export interface ScenarioStep {
  type: ScenarioStepType
  text: string
}

export interface Scenario {
  name: string
  steps: ScenarioStep[]
}

export interface Requirement {
  name: string
  /** markdown body between the requirement heading and its first scenario */
  body: string
  keywords: RfcKeyword[]
  scenarios: Scenario[]
}

export type SectionKind =
  | 'purpose'
  | 'requirements'
  | 'nfr'
  | 'acceptance'
  | 'notes'
  | 'other'

export interface SpecSection {
  heading: string
  level: number
  kind: SectionKind
  /** markdown content of the section, excluding nested requirement/scenario blocks */
  body: string
}

export interface SpecFile {
  /** relative path, e.g. "specs/auth/spec.md" */
  path: string
  capability: string
  title: string
  sections: SpecSection[]
  requirements: Requirement[]
}

export type DeltaType = 'ADDED' | 'MODIFIED' | 'REMOVED'

export interface DeltaSection {
  type: DeltaType
  requirements: Requirement[]
}

export interface DeltaSpec {
  capability: string
  path: string
  title: string
  sections: DeltaSection[]
}

export interface TaskItem {
  text: string
  checked: boolean
  depth: number
}

export interface TaskGroup {
  /** section heading text, empty for tasks before any heading */
  heading: string
  items: TaskItem[]
}

export interface TaskDoc extends ArtifactDoc {
  taskItems: TaskItem[]
  groups: TaskGroup[]
}

export interface ArtifactDoc {
  title: string
  body: string
}

export interface Change {
  name: string
  /** relative path, e.g. "changes/add-dark-mode" or "changes/archive/2025-01-24-add-dark-mode" */
  path: string
  /** present when the change lives under changes/archive/ */
  archiveDate?: string
  proposal?: ArtifactDoc
  design?: ArtifactDoc
  tasks?: TaskDoc
  deltas: DeltaSpec[]
}

export interface OpenSpecRepo {
  project?: string
  specs: SpecFile[]
  changes: Change[]
  errors: string[]
}

export type Theme = 'light' | 'dark'

export type Selection =
  | { kind: 'project' }
  | { kind: 'spec'; specPath: string }
  | { kind: 'requirement'; specPath: string; index: number }
  | { kind: 'change'; changePath: string; tab?: ChangeTab }
  | { kind: 'delta'; changePath: string; deltaIndex: number }

export type ChangeTab = 'proposal' | 'design' | 'tasks' | 'deltas'
