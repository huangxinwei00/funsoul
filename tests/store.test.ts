import { describe, it, expect } from 'vitest'
import {
  defaultState,
  normalizeState,
  mergeState
} from '../docs/.vitepress/theme/composables/useStore'

describe('store normalization and merge', () => {
  it('rejects invalid input or unsupported version', () => {
    expect(() => normalizeState(null)).toThrow()
    expect(() => normalizeState({ version: 2 })).toThrow()
  })

  it('fills missing fields and sanitizes invalid settings/checkins', () => {
    const s = normalizeState({
      version: 1,
      settings: { skin: 'invalid', font: 'xl', read: 'deep' },
      favorites: ['/speak/01.html', 123],
      checkins: ['2026-12-19', 'bad-date']
    })
    expect(s.settings).toEqual({ skin: 'warm', font: 'xl', read: 'deep' })
    expect(s.favorites).toEqual(['/speak/01.html'])
    expect(s.checkins).toEqual(['2026-12-19'])
  })

  it('mergeState combines read, favorites, notes, and deduplicates checkins', () => {
    const a = {
      ...defaultState(),
      read: { '/a.html': 1 },
      favorites: ['/a.html'],
      notes: { '/a.html': 'note a' },
      checkins: ['2026-12-18', '2026-12-19']
    }
    const b = {
      ...defaultState(),
      settings: { skin: 'tech' as const, font: 'l' as const, read: 'quick' as const },
      read: { '/b.html': 2 },
      favorites: ['/a.html', '/b.html'],
      notes: { '/b.html': 'note b' },
      checkins: ['2026-12-19', '2026-12-20']
    }
    const merged = mergeState(a, b)
    expect(merged.settings.skin).toBe('tech')
    expect(Object.keys(merged.read)).toEqual(['/a.html', '/b.html'])
    expect(merged.favorites).toEqual(['/a.html', '/b.html'])
    expect(merged.checkins).toEqual(['2026-12-18', '2026-12-19', '2026-12-20'])
  })
})
