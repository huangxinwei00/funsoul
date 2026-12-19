import { describe, it, expect } from 'vitest'
import { pickDaily, streak, recentDays } from '../docs/.vitepress/theme/composables/daily'

describe('daily helpers', () => {
  const bank = Array.from({ length: 50 }, (_, i) => ({ id: `q-${i}` }))

  it('pickDaily is deterministic for the same date and varies across dates', () => {
    const a = pickDaily('2026-12-19', bank, 5)
    const b = pickDaily('2026-12-19', bank, 5)
    const c = pickDaily('2026-12-20', bank, 5)
    expect(a).toEqual(b)
    expect(a).toHaveLength(5)
    expect(new Set(a.map((x) => x.id)).size).toBe(5)
    expect(a.map((x) => x.id)).not.toEqual(c.map((x) => x.id))
  })

  it('pickDaily returns whole bank when bank.length <= n', () => {
    const small = [{ id: '1' }, { id: '2' }]
    expect(pickDaily('2026-12-19', small, 5)).toHaveLength(2)
  })

  it('streak counts consecutive days ending today or yesterday', () => {
    expect(streak(['2026-12-17', '2026-12-18', '2026-12-19'], '2026-12-19')).toBe(3)
    expect(streak(['2026-12-17', '2026-12-18'], '2026-12-19')).toBe(2)
    expect(streak(['2026-12-16', '2026-12-17'], '2026-12-19')).toBe(0)
    expect(streak(['2026-12-15', '2026-12-18', '2026-12-19'], '2026-12-19')).toBe(2)
  })

  it('recentDays returns exact count ending on today', () => {
    const days = recentDays('2026-12-19', 7)
    expect(days).toHaveLength(7)
    expect(days[0]).toBe('2026-12-13')
    expect(days[6]).toBe('2026-12-19')
  })
})
