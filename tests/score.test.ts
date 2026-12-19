import { describe, it, expect } from 'vitest'
import { scoreAssessment } from '../docs/.vitepress/theme/composables/score'
import type { Assessment } from '../docs/.vitepress/theme/types'

describe('scoreAssessment', () => {
  const sample: Assessment = {
    id: 'test',
    title: '测试',
    intro: '',
    dimensions: [
      { key: 'a', name: 'A', high: '', low: '' },
      { key: 'b', name: 'B', high: '', low: '' }
    ],
    items: [
      { text: '1', dim: 'a' },
      { text: '2', dim: 'a', reverse: true },
      { text: '3', dim: 'b' },
      { text: '4', dim: 'b', reverse: true }
    ]
  }

  it('scores forward and reverse items onto 0-100 scale', () => {
    expect(scoreAssessment(sample, [5, 1, 1, 5])).toEqual({ a: 100, b: 0 })
    expect(scoreAssessment(sample, [3, 3, 5, 5])).toEqual({ a: 50, b: 50 })
  })
})
