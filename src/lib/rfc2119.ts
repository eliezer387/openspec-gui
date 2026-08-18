import type { RfcKeyword } from '../types'

const ORDERED: RfcKeyword[] = [
  'MUST NOT',
  'SHALL NOT',
  'SHOULD NOT',
  'MUST',
  'SHALL',
  'SHOULD',
  'MAY',
]

const RE = new RegExp(
  `\\b(${ORDERED.map((k) => k.replace(' ', '\\s+')).join('|')})\\b`,
  'gi',
)

export function detectKeywords(text: string): RfcKeyword[] {
  const found = new Set<RfcKeyword>()
  const matches = text.match(RE)
  if (!matches) return []
  for (const raw of matches) {
    const up = raw.toUpperCase().replace(/\s+/g, ' ')
    const keyword = ORDERED.find((k) => k === up)
    if (keyword) found.add(keyword)
  }
  return ORDERED.filter((k) => found.has(k))
}
