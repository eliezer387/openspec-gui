import { describe, expect, it, vi } from 'vitest'
import type { TextFile } from './loader'
import { DirectoryWatcher, filesSignature } from './watch'

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function makeHandle(initial: Record<string, string>) {
  const files: Record<string, string> = { ...initial }
  return {
    kind: 'directory' as const,
    name: 'openspec',
    async *entries() {
      for (const [name, content] of Object.entries(files)) {
        yield [name, { kind: 'file' as const, name, getFile: async () => new File([content], name) }]
      }
    },
    setFile(name: string, content: string) {
      files[name] = content
    },
  }
}

describe('filesSignature', () => {
  it('is stable for the same files in different order', () => {
    const a = [
      { path: 'specs/auth/spec.md', name: 'spec.md', content: '# Auth' },
      { path: 'changes/x/tasks.md', name: 'tasks.md', content: '- [ ] t' },
    ]
    const b = [a[1], a[0]]
    expect(filesSignature(a)).toBe(filesSignature(b))
  })

  it('changes when content changes', () => {
    const base = { path: 'spec.md', name: 'spec.md', content: '# Auth' }
    expect(filesSignature([base])).not.toBe(filesSignature([{ ...base, content: '# Auth 2' }]))
  })

  it('changes when a file is added', () => {
    const a = { path: 'spec.md', name: 'spec.md', content: '# Auth' }
    expect(filesSignature([a])).not.toBe(
      filesSignature([a, { path: 'spec2.md', name: 'spec2.md', content: '# B' }]),
    )
  })
})

describe('DirectoryWatcher', () => {
  it('scans once at start without emitting, then emits when files change', async () => {
    const handle = makeHandle({ 'specs/auth/spec.md': '# Auth' })
    const watcher = new DirectoryWatcher(handle as unknown as FileSystemDirectoryHandle, 20)
    const onChange = vi.fn()
    await watcher.start(onChange)

    await sleep(40)
    expect(onChange).not.toHaveBeenCalled()

    handle.setFile('specs/auth/spec.md', '# Auth\nSHALL work.')
    await sleep(40)
    expect(onChange).toHaveBeenCalledTimes(1)
    const files = onChange.mock.calls[0][0] as TextFile[]
    expect(files.find((f) => f.path === 'specs/auth/spec.md')?.content).toContain('SHALL work')

    watcher.stop()
  })

  it('does not emit again if content is unchanged', async () => {
    const handle = makeHandle({ 'spec.md': '# Auth' })
    const watcher = new DirectoryWatcher(handle as unknown as FileSystemDirectoryHandle, 20)
    const onChange = vi.fn()
    await watcher.start(onChange)

    await sleep(40)
    handle.setFile('other.md', '# Otro')
    await sleep(40)
    handle.setFile('other.md', '# Otro')
    await sleep(40)

    expect(onChange).toHaveBeenCalledTimes(1)
    watcher.stop()
  })

  it('stops emitting after stop()', async () => {
    const handle = makeHandle({ 'spec.md': '# Auth' })
    const watcher = new DirectoryWatcher(handle as unknown as FileSystemDirectoryHandle, 20)
    const onChange = vi.fn()
    await watcher.start(onChange)
    watcher.stop()
    expect(watcher.watching).toBe(false)

    handle.setFile('spec.md', '# Auth 2')
    await sleep(40)
    expect(onChange).not.toHaveBeenCalled()
  })
})