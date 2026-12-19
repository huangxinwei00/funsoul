export interface QuizItem {
  type: 'quiz'
  id: string
  q: string
  options: string[]
  answer: number
  explain: string
  scene?: string
}

export interface SubtextItem {
  type: 'subtext'
  id?: string
  title?: string
  items: Array<{ say: string; mean: string; tip?: string }>
}

export interface RewriteItem {
  type: 'rewrite'
  id: string
  scene?: string
  bad: string
  hints: string[]
  reference: string
}

export type Exercise = QuizItem | SubtextItem | RewriteItem

/** 量表 */
export interface Assessment {
  id: string
  title: string
  intro: string
  dimensions: Array<{ key: string; name: string; high: string; low: string }>
  /** reverse 表示反向计分 */
  items: Array<{ text: string; dim: string; reverse?: boolean }>
}

export interface FallacyCase {
  id: string
  title: string
  lines: Array<{ who: string; text: string }>
  /** 有问题的句子下标 */
  wrongLine: number
  fallacy: string
  options: string[]
  explain: string
}

export interface QuoteCard {
  id: string
  kind: '金句' | '案例'
  text: string
  source?: string
  note?: string
  section: 'speak' | 'humor' | 'listen' | 'think' | 'stance'
  scenes: string[]
  audience: string[]
}
