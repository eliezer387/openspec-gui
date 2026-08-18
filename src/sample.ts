import type { TextFile } from './lib/loader'

import projectMd from '../sample/openspec/project.md?raw'
import specAuth from '../sample/openspec/specs/auth/spec.md?raw'
import specPayments from '../sample/openspec/specs/payments/spec.md?raw'
import specUi from '../sample/openspec/specs/ui/spec.md?raw'
import rmProposal from '../sample/openspec/changes/add-remember-me/proposal.md?raw'
import rmDesign from '../sample/openspec/changes/add-remember-me/design.md?raw'
import rmTasks from '../sample/openspec/changes/add-remember-me/tasks.md?raw'
import rmDelta from '../sample/openspec/changes/add-remember-me/specs/auth/spec.md?raw'
import darkProposal from '../sample/openspec/changes/archive/2025-06-12-add-dark-mode/proposal.md?raw'
import darkTasks from '../sample/openspec/changes/archive/2025-06-12-add-dark-mode/tasks.md?raw'
import darkDelta from '../sample/openspec/changes/archive/2025-06-12-add-dark-mode/specs/ui/spec.md?raw'

export function sampleTextFiles(): TextFile[] {
  return [
    { path: 'project.md', name: 'project.md', content: projectMd },
    { path: 'specs/auth/spec.md', name: 'spec.md', content: specAuth },
    { path: 'specs/payments/spec.md', name: 'spec.md', content: specPayments },
    { path: 'specs/ui/spec.md', name: 'spec.md', content: specUi },
    { path: 'changes/add-remember-me/proposal.md', name: 'proposal.md', content: rmProposal },
    { path: 'changes/add-remember-me/design.md', name: 'design.md', content: rmDesign },
    { path: 'changes/add-remember-me/tasks.md', name: 'tasks.md', content: rmTasks },
    { path: 'changes/add-remember-me/specs/auth/spec.md', name: 'spec.md', content: rmDelta },
    {
      path: 'changes/archive/2025-06-12-add-dark-mode/proposal.md',
      name: 'proposal.md',
      content: darkProposal,
    },
    {
      path: 'changes/archive/2025-06-12-add-dark-mode/tasks.md',
      name: 'tasks.md',
      content: darkTasks,
    },
    {
      path: 'changes/archive/2025-06-12-add-dark-mode/specs/ui/spec.md',
      name: 'spec.md',
      content: darkDelta,
    },
  ]
}
