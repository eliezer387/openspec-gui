import type {
  ArtifactDoc,
  DeltaSection,
  DeltaSpec,
  DeltaType,
  Requirement,
  Scenario,
  ScenarioStep,
  ScenarioStepType,
  SectionKind,
  SpecFile,
  SpecSection,
  TaskGroup,
  TaskItem,
} from '../types'
import { detectKeywords } from './rfc2119'

interface Block {
  level: number
  heading: string
  startLine: number
  endLine: number
  lines: string[]
}

const STEP_RE =
  /^\s*[-*]\s*(?:\*\*)?(GIVEN|WHEN|THEN|AND|BUT)\b(?:\*\*)?\s*:?\s*(.+)$/i

export function parseScenarioSteps(lines: string[]): ScenarioStep[] {
  const steps: ScenarioStep[] = []
  for (const line of lines) {
    const m = STEP_RE.exec(line)
    if (!m) continue
    const raw = m[1].toUpperCase()
    let type: ScenarioStepType = 'AND'
    if (raw === 'GIVEN') type = 'GIVEN'
    else if (raw === 'WHEN') type = 'WHEN'
    else if (raw === 'THEN') type = 'THEN'
    steps.push({ type, text: m[2].trim() })
  }
  return steps
}

function headingLevel(line: string): number {
  const m = /^(#{1,6})\s/.exec(line)
  return m ? m[1].length : 0
}

function headingText(line: string): string {
  return line.replace(/^#{1,6}\s+/, '').trim()
}

function chunkByHeadings(raw: string): { blocks: Block[]; title?: string } {
  const lines = raw.split(/\r?\n/)
  const blocks: Block[] = []
  let title: string | undefined

  for (let i = 0; i < lines.length; i++) {
    const level = headingLevel(lines[i])
    if (level > 0) {
      const block: Block = {
        level,
        heading: headingText(lines[i]),
        startLine: i,
        endLine: lines.length,
        lines: [],
      }
      if (level === 1 && blocks.length === 0 && !title) {
        title = block.heading
        continue
      }
      blocks.push(block)
    } else if (blocks.length > 0) {
      blocks[blocks.length - 1].lines.push(lines[i])
    }
  }

  for (let i = 0; i < blocks.length; i++) {
    let end = lines.length
    for (let j = i + 1; j < blocks.length; j++) {
      if (blocks[j].level <= blocks[i].level) {
        end = blocks[j].startLine
        break
      }
    }
    blocks[i].endLine = end
  }

  return { blocks, title }
}

function detectSectionKind(heading: string): SectionKind {
  const h = heading.toLowerCase()
  if (h.includes('purpose')) return 'purpose'
  if (h.includes('non-functional') || h.includes('nfr')) return 'nfr'
  if (h.includes('requirement')) return 'requirements'
  if (h.includes('acceptance')) return 'acceptance'
  if (h.includes('note')) return 'notes'
  return 'other'
}

function detectDeltaType(heading: string): DeltaType | null {
  const h = heading.toUpperCase()
  if (h.startsWith('ADDED')) return 'ADDED'
  if (h.startsWith('MODIFIED')) return 'MODIFIED'
  if (h.startsWith('REMOVED')) return 'REMOVED'
  return null
}

function makeRequirement(block: Block, scenarios: Scenario[]): Requirement {
  const body = block.lines.join('\n').trim()
  return {
    name: block.heading.replace(/^Requirement:\s*/i, '').trim() || '(sin nombre)',
    body,
    keywords: detectKeywords(body),
    scenarios,
  }
}

function collectSpecBlocks(raw: string): {
  title?: string
  sections: Block[]
  requirements: Block[]
  scenarios: Block[]
} {
  const { blocks, title } = chunkByHeadings(raw)
  const sections: Block[] = []
  const requirements: Block[] = []
  const scenarios: Block[] = []
  for (const b of blocks) {
    if (b.level === 2) sections.push(b)
    else if (b.level === 3 && /^Requirement:/i.test(b.heading)) requirements.push(b)
    else if (b.level >= 4 && /^Scenario:/i.test(b.heading)) scenarios.push(b)
  }
  return { title, sections, requirements, scenarios }
}

function scenariosFor(block: Block, scenarios: Block[]): Scenario[] {
  return scenarios
    .filter((s) => s.startLine >= block.startLine && s.startLine < block.endLine)
    .map((s) => ({
      name: s.heading.replace(/^Scenario:\s*/i, '').trim() || '(sin nombre)',
      steps: parseScenarioSteps(s.lines),
    }))
}

function dirName(path: string): string {
  return path.split('/').slice(0, -1).pop() ?? 'unknown'
}

export function specToSpecFile(raw: string, path: string): SpecFile {
  const { title, sections: sectionBlocks, requirements: reqBlocks, scenarios: scenarioBlocks } =
    collectSpecBlocks(raw)
  const capability = dirName(path)

  const sections: SpecSection[] = sectionBlocks.map((b) => ({
    heading: b.heading,
    level: b.level,
    kind: detectSectionKind(b.heading),
    body: b.lines.join('\n').trim(),
  }))

  const requirements: Requirement[] = reqBlocks.map((r) =>
    makeRequirement(r, scenariosFor(r, scenarioBlocks)),
  )

  return {
    path,
    capability,
    title: title ?? `${capability} Specification`,
    sections,
    requirements,
  }
}

export function deltaToDeltaSpec(raw: string, path: string): DeltaSpec {
  const { title, sections: sectionBlocks, requirements: reqBlocks, scenarios: scenarioBlocks } =
    collectSpecBlocks(raw)
  const capability = dirName(path)

  const sections: DeltaSection[] = []
  for (const block of sectionBlocks) {
    const type = detectDeltaType(block.heading)
    if (!type) continue
    const requirements = reqBlocks
      .filter((r) => r.startLine >= block.startLine && r.startLine < block.endLine)
      .map((r) => makeRequirement(r, scenariosFor(r, scenarioBlocks)))
    sections.push({ type, requirements })
  }

  return {
    path,
    capability,
    title: title ?? `Delta for ${capability}`,
    sections,
  }
}

export function docToArtifact(raw: string, path: string): ArtifactDoc {
  const { blocks, title } = chunkByHeadings(raw)
  const body = blocks.map((b) => `${'#'.repeat(b.level)} ${b.heading}\n${b.lines.join('\n')}`).join('\n\n')
  return {
    title: title ?? path.split('/').pop() ?? path,
    body: body.trim(),
  }
}

export interface ParsedTasks {
  title: string
  /** non-heading prose, rendered above the task list */
  intro: string
  taskItems: TaskItem[]
  groups: TaskGroup[]
}

export function parseTasks(raw: string): ParsedTasks {
  const taskItems: TaskItem[] = []
  const groups: TaskGroup[] = []
  const introLines: string[] = []
  let title = 'Tasks'
  let current: TaskGroup | null = null
  let firstHeading = true

  for (const line of raw.split(/\r?\n/)) {
    const task = /^(\s*)[-*]\s+\[([ xX])\]\s+(.*)$/.exec(line)
    if (task) {
      const item: TaskItem = {
        text: task[3].trim(),
        checked: task[2].toLowerCase() === 'x',
        depth: Math.floor(task[1].length / 2),
      }
      taskItems.push(item)
      if (!current) {
        current = { heading: '', items: [] }
        groups.push(current)
      }
      current.items.push(item)
      continue
    }

    const heading = /^(#{1,6})\s+(.*)$/.exec(line)
    if (heading) {
      const level = heading[1].length
      const text = heading[2].trim()
      if (firstHeading && level === 1) {
        title = text
        firstHeading = false
        continue
      }
      firstHeading = false
      current = { heading: text, items: [] }
      groups.push(current)
      continue
    }

    introLines.push(line)
  }

  return {
    title,
    intro: introLines.join('\n').trim(),
    taskItems,
    groups,
  }
}

export function isSpecPath(path: string): boolean {
  return /^specs\/[^/]+\/spec\.md$/.test(path)
}

export function isDeltaSpecPath(path: string): boolean {
  return /^changes\/[^/]+\/specs\/[^/]+\/spec\.md$/.test(path)
}
