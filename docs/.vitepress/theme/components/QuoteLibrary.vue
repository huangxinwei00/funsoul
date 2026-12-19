<script setup lang="ts">
import { computed, ref } from 'vue'
import { QUOTES } from '../../../data/quotes'
import { SECTIONS, SECTION_MAP } from '../../sections'
import { useStore, storeReady, toggleFavorite } from '../composables/useStore'
import type { QuoteCard } from '../types'

const store = useStore()
const kw = ref('')
const section = ref<string>('all')
const kind = ref<string>('all')
const scene = ref<string>('all')
const audience = ref<string>('all')
const onlyFav = ref(false)
const spotlight = ref<QuoteCard | null>(null)

const scenes = computed(() => Array.from(new Set(QUOTES.flatMap((q) => q.scenes))))
const audiences = ['青年', '中年', '老年']

const list = computed(() => {
  const k = kw.value.trim()
  return QUOTES.filter(
    (q) =>
      (section.value === 'all' || q.section === section.value) &&
      (kind.value === 'all' || q.kind === kind.value) &&
      (scene.value === 'all' || q.scenes.includes(scene.value)) &&
      (audience.value === 'all' || q.audience.includes(audience.value)) &&
      (!onlyFav.value || store.favorites.includes(q.id)) &&
      (!k || q.text.includes(k) || q.note?.includes(k) || q.source?.includes(k))
  )
})
const isFav = (id: string) => storeReady.value && store.favorites.includes(id)
function lucky() {
  const pool = list.value.length ? list.value : QUOTES
  spotlight.value = pool[Math.floor(Math.random() * pool.length)]
}
</script>

<template>
  <div class="fs-quotes">
    <div class="fs-card filters">
      <input v-model="kw" class="kw" type="search" placeholder="🔍 搜索金句、案例、出处……" aria-label="搜索" />
      <div class="fs-row">
        <label>板块
          <select v-model="section">
            <option value="all">全部</option>
            <option v-for="s in SECTIONS" :key="s.key" :value="s.key">{{ s.name }}</option>
          </select>
        </label>
        <label>类型
          <select v-model="kind">
            <option value="all">全部</option>
            <option value="金句">金句</option>
            <option value="案例">案例</option>
          </select>
        </label>
        <label>场景
          <select v-model="scene">
            <option value="all">全部</option>
            <option v-for="s in scenes" :key="s" :value="s">{{ s }}</option>
          </select>
        </label>
        <label>人群
          <select v-model="audience">
            <option value="all">全部</option>
            <option v-for="a in audiences" :key="a" :value="a">{{ a }}</option>
          </select>
        </label>
        <label class="chk"><input v-model="onlyFav" type="checkbox" /> 只看收藏</label>
        <button type="button" class="fs-btn primary" @click="lucky">🎲 随机一张</button>
      </div>
      <p class="fs-muted">共 {{ list.length }} / {{ QUOTES.length }} 条</p>
    </div>

    <div v-if="spotlight" class="fs-card spotlight" aria-live="polite">
      <p class="text">{{ spotlight.text }}</p>
      <p v-if="spotlight.source" class="src">—— {{ spotlight.source }}</p>
      <p v-if="spotlight.note" class="note">{{ spotlight.note }}</p>
      <button type="button" class="fs-btn" @click="spotlight = null">收起</button>
    </div>

    <div class="cols">
      <article v-for="q in list" :key="q.id" class="fs-card qc" :class="q.kind === '案例' ? 'case' : ''">
        <div class="fs-row">
          <span class="fs-tag">{{ q.kind }}</span>
          <span class="fs-tag gray">{{ SECTION_MAP[q.section].name }}</span>
          <span v-for="s in q.scenes" :key="s" class="fs-tag gray">#{{ s }}</span>
        </div>
        <p class="text">{{ q.text }}</p>
        <p v-if="q.source" class="src">—— {{ q.source }}</p>
        <p v-if="q.note" class="note">{{ q.note }}</p>
        <button
          type="button"
          class="fav"
          :aria-pressed="isFav(q.id)"
          :aria-label="isFav(q.id) ? '取消收藏' : '收藏'"
          @click="toggleFavorite(q.id)"
        >
          {{ isFav(q.id) ? '⭐' : '☆' }}
        </button>
      </article>
    </div>
    <p v-if="!list.length" class="fs-muted">没有符合条件的卡片，换个筛选试试。</p>
  </div>
</template>

<style scoped>
.kw {
  width: 100%;
  min-height: 44px;
  padding: 0 14px;
  margin-bottom: 10px;
  border-radius: calc(var(--fs-radius) * 0.8);
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  font-size: 15px;
}
label {
  font-size: 14px;
  color: var(--vp-c-text-2);
}
select {
  margin-left: 4px;
  min-height: 36px;
  padding: 0 8px;
  border-radius: 6px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
}
.chk input {
  vertical-align: middle;
}
.cols {
  columns: 2 280px;
  column-gap: 16px;
}
.qc {
  position: relative;
  break-inside: avoid;
  margin: 0 0 16px;
  display: inline-block;
  width: 100%;
}
.qc.case {
  background: var(--vp-c-bg-soft);
}
.text {
  font-size: 1.05em;
  line-height: 1.8;
  margin: 10px 0 4px !important;
  font-weight: 500;
}
.src {
  text-align: right;
  color: var(--vp-c-text-2);
  font-size: 13.5px;
  margin: 0 !important;
}
.note {
  font-size: 14px;
  color: var(--vp-c-text-2);
  margin: 8px 0 0 !important;
}
.fav {
  position: absolute;
  top: 10px;
  right: 10px;
  width: 40px;
  height: 40px;
  font-size: 20px;
  cursor: pointer;
}
.spotlight {
  border-left: 6px solid var(--vp-c-brand-2);
}
.spotlight .text {
  font-size: 1.25em;
}
</style>
