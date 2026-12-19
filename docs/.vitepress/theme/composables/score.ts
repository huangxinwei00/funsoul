import type { Assessment } from '../types'

/** 量表计分：每题 1–5 分，反向题取 6-x，按维度换算为 0–100 */
export function scoreAssessment(a: Assessment, answers: Array<number | undefined>) {
  const sum: Record<string, number> = {}
  const cnt: Record<string, number> = {}
  a.dimensions.forEach((d) => {
    sum[d.key] = 0
    cnt[d.key] = 0
  })
  a.items.forEach((item, i) => {
    const v = answers[i]
    if (v == null) return
    const s = item.reverse ? 6 - v : v
    sum[item.dim] += s
    cnt[item.dim] += 1
  })
  const scores: Record<string, number> = {}
  for (const d of a.dimensions) {
    scores[d.key] = cnt[d.key] ? Math.round(((sum[d.key] / cnt[d.key] - 1) / 4) * 100) : 0
  }
  return scores
}
