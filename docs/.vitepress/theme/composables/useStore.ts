import { reactive, watch, ref } from 'vue'

export type Skin = 'warm' | 'tech' | 'cartoon'
export type FontSize = 'm' | 'l' | 'xl'
export type ReadMode = 'quick' | 'std' | 'deep'

export interface FsState {
  version: 1
  settings: { skin: Skin; font: FontSize; read: ReadMode }
  read: Record<string, number>
  favorites: string[]
  notes: Record<string, string>
  quiz: Record<string, { correct: boolean; at: number }>
  rewrites: Record<string, string>
  assessments: Record<string, { scores: Record<string, number>; at: number }>
  fallacy: Record<string, { correct: boolean; at: number }>
  checkins: string[]
  daily: Record<string, Record<string, number>>
}

export const STORAGE_KEY = 'funsoul:v1'

export function defaultState(): FsState {
  return {
    version: 1,
    settings: { skin: 'warm', font: 'm', read: 'std' },
    read: {},
    favorites: [],
    notes: {},
    quiz: {},
    rewrites: {},
    assessments: {},
    fallacy: {},
    checkins: [],
    daily: {}
  }
}

const SKINS: Skin[] = ['warm', 'tech', 'cartoon']
const FONTS: FontSize[] = ['m', 'l', 'xl']
const MODES: ReadMode[] = ['quick', 'std', 'deep']

const isObj = (v: unknown): v is Record<string, any> =>
  !!v && typeof v === 'object' && !Array.isArray(v)

/** 校验并规范化任意输入，返回合法状态；不合法时抛出错误 */
export function normalizeState(input: unknown): FsState {
  if (!isObj(input)) throw new Error('数据格式不正确')
  if (input.version !== 1) throw new Error('不支持的数据版本')
  const d = defaultState()
  const s = isObj(input.settings) ? input.settings : {}
  return {
    version: 1,
    settings: {
      skin: SKINS.includes(s.skin) ? s.skin : d.settings.skin,
      font: FONTS.includes(s.font) ? s.font : d.settings.font,
      read: MODES.includes(s.read) ? s.read : d.settings.read
    },
    read: isObj(input.read) ? input.read : {},
    favorites: Array.isArray(input.favorites)
      ? input.favorites.filter((x: unknown) => typeof x === 'string')
      : [],
    notes: isObj(input.notes) ? input.notes : {},
    quiz: isObj(input.quiz) ? input.quiz : {},
    rewrites: isObj(input.rewrites) ? input.rewrites : {},
    assessments: isObj(input.assessments) ? input.assessments : {},
    fallacy: isObj(input.fallacy) ? input.fallacy : {},
    checkins: Array.isArray(input.checkins)
      ? input.checkins.filter((x: unknown) => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x))
      : [],
    daily: isObj(input.daily) ? input.daily : {}
  }
}

/** 合并两个状态：导入时保留双方记录 */
export function mergeState(a: FsState, b: FsState): FsState {
  return {
    version: 1,
    settings: { ...b.settings },
    read: { ...a.read, ...b.read },
    favorites: Array.from(new Set([...a.favorites, ...b.favorites])),
    notes: { ...a.notes, ...b.notes },
    quiz: { ...a.quiz, ...b.quiz },
    rewrites: { ...a.rewrites, ...b.rewrites },
    assessments: { ...a.assessments, ...b.assessments },
    fallacy: { ...a.fallacy, ...b.fallacy },
    checkins: Array.from(new Set([...a.checkins, ...b.checkins])).sort(),
    daily: { ...a.daily, ...b.daily }
  }
}

const state = reactive<FsState>(defaultState())
/** 只有在客户端挂载并读取 localStorage 后才为 true，用于避免 SSR 水合不一致 */
export const storeReady = ref(false)
let started = false

function applyHtml() {
  const el = document.documentElement
  el.dataset.skin = state.settings.skin
  el.dataset.font = state.settings.font
  el.dataset.read = state.settings.read
}

function replace(next: FsState) {
  Object.assign(state, next)
}

export function initStore() {
  if (started || typeof window === 'undefined') return
  started = true
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) replace(normalizeState(JSON.parse(raw)))
  } catch {
    /* 数据损坏则使用默认值 */
  }
  applyHtml()
  let timer: number | undefined
  watch(
    state,
    () => {
      applyHtml()
      window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
        } catch {
          /* 存储已满或被禁用 */
        }
      }, 200)
    },
    { deep: true }
  )
  storeReady.value = true
}

export function useStore() {
  return state
}

export function toggleFavorite(id: string) {
  const i = state.favorites.indexOf(id)
  if (i >= 0) state.favorites.splice(i, 1)
  else state.favorites.push(id)
}

export function exportJSON() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `fun-soul-备份-${todayStr()}.json`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

export async function importJSON(file: File, mode: 'merge' | 'replace' = 'merge') {
  const text = await file.text()
  const incoming = normalizeState(JSON.parse(text))
  replace(mode === 'merge' ? mergeState(normalizeState(JSON.parse(JSON.stringify(state))), incoming) : incoming)
}

export function resetStore() {
  const keep = { ...state.settings }
  replace({ ...defaultState(), settings: keep })
}

export function todayStr(d = new Date()) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}
