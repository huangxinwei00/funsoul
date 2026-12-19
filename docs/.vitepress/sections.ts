export interface SectionMeta {
  key: SectionKey
  name: string
  short: string
  emoji: string
  slogan: string
  desc: string
}

export type SectionKey = 'speak' | 'humor' | 'listen' | 'think' | 'stance'

export const SECTIONS: SectionMeta[] = [
  {
    key: 'speak',
    name: '会说话',
    short: '说',
    emoji: '🗣️',
    slogan: '把话说到别人心里',
    desc: '结构清晰、真诚得体：赞美、批评、拒绝、道歉、安慰、汇报，各种场合都能好好说话。'
  },
  {
    key: 'humor',
    name: '有幽默',
    short: '趣',
    emoji: '😄',
    slogan: '让生活多一点笑声',
    desc: '理解幽默的原理，掌握自嘲、反差、接梗、救场的技巧，也懂得幽默的分寸。'
  },
  {
    key: 'listen',
    name: '会听话',
    short: '听',
    emoji: '👂',
    slogan: '听懂话里的意思',
    desc: '听内容、听情绪、听需求：读懂潜台词与言外之意，也能识别话术与操纵。'
  },
  {
    key: 'think',
    name: '会思考',
    short: '思',
    emoji: '🧠',
    slogan: '感觉不等于真相',
    desc: '批判性思维入门：事实与观点、论证结构、逻辑谬误、认知偏差与证据评估。'
  },
  {
    key: 'stance',
    name: '有主见',
    short: '见',
    emoji: '🧭',
    slogan: '做自己的主人',
    desc: '独立判断、表达立场、抵抗从众、设立边界、做出决定并为之负责。'
  }
]

export const SECTION_MAP = Object.fromEntries(SECTIONS.map((s) => [s.key, s])) as Record<
  SectionKey,
  SectionMeta
>
