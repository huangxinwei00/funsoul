/** 基于字符串生成 32 位种子 */
export function hashSeed(str: string): number {
  let h = 1779033703 ^ str.length
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353)
    h = (h << 13) | (h >>> 19)
  }
  h = Math.imul(h ^ (h >>> 16), 2246822507)
  h = Math.imul(h ^ (h >>> 13), 3266489909)
  return (h ^= h >>> 16) >>> 0
}

/** mulberry32 伪随机数生成器 */
export function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** 按日期确定性地抽取 n 道题：同一天结果相同 */
export function pickDaily<T>(date: string, bank: T[], n = 5): T[] {
  if (bank.length <= n) return [...bank]
  const rand = mulberry32(hashSeed(`funsoul-${date}`))
  const idx = bank.map((_, i) => i)
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[idx[i], idx[j]] = [idx[j], idx[i]]
  }
  return idx.slice(0, n).map((i) => bank[i])
}

function addDays(date: string, delta: number) {
  const [y, m, d] = date.split('-').map(Number)
  const dt = new Date(y, m - 1, d + delta)
  const mm = String(dt.getMonth() + 1).padStart(2, '0')
  const dd = String(dt.getDate()).padStart(2, '0')
  return `${dt.getFullYear()}-${mm}-${dd}`
}

/**
 * 连续打卡天数：从今天（若今天未打卡则从昨天）往前数。
 */
export function streak(checkins: string[], today: string): number {
  const set = new Set(checkins)
  let cur = set.has(today) ? today : addDays(today, -1)
  let n = 0
  while (set.has(cur)) {
    n++
    cur = addDays(cur, -1)
  }
  return n
}

/** 最近 days 天的日期列表（从早到晚） */
export function recentDays(today: string, days: number): string[] {
  const out: string[] = []
  for (let i = days - 1; i >= 0; i--) out.push(addDays(today, -i))
  return out
}
