import type { TextFile } from './loader'
import { readDirectoryFiles } from './loader'

export interface WatchSource {
  start(onChange: (files: TextFile[]) => void): Promise<void>
  stop(): void
  readonly watching: boolean
}

/** FNV-1a hash of the flattened file contents, stable regardless of read order. */
export function filesSignature(files: TextFile[]): string {
  const sorted = [...files].sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0))
  let h = 0x811c9dc5
  for (const f of sorted) {
    const s = `${f.path}\x00${f.content}\x1f`
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i)
      h = Math.imul(h, 0x01000193)
    }
  }
  return (h >>> 0).toString(36)
}

export class DirectoryWatcher implements WatchSource {
  private timer: ReturnType<typeof setInterval> | null = null
  private inFlight = false
  private signature: string | null = null
  private onChange: ((files: TextFile[]) => void) | null = null

  constructor(
    private handle: FileSystemDirectoryHandle,
    private intervalMs = 2000,
  ) {}

  get watching(): boolean {
    return this.timer !== null
  }

  async start(onChange: (files: TextFile[]) => void): Promise<void> {
    this.onChange = onChange
    const initial = await readDirectoryFiles(this.handle)
    this.signature = filesSignature(initial)
    if (this.timer === null) {
      this.timer = setInterval(() => {
        void this.tick()
      }, this.intervalMs)
    }
  }

  stop(): void {
    if (this.timer !== null) {
      clearInterval(this.timer)
      this.timer = null
    }
    this.onChange = null
  }

  private async tick(): Promise<void> {
    if (this.inFlight || !this.onChange) return
    this.inFlight = true
    try {
      const files = await readDirectoryFiles(this.handle)
      const sig = filesSignature(files)
      if (sig !== this.signature) {
        this.signature = sig
        this.onChange(files)
      }
    } catch {
      // transient read errors (e.g. folder locked); try again next tick
    } finally {
      this.inFlight = false
    }
  }
}