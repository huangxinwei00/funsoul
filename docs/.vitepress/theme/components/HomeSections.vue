<script setup lang="ts">
import { computed } from 'vue'
import { withBase } from 'vitepress'
import { data } from '../loaders/content.data'
import { QUOTES } from '../../../data/quotes'
import { SECTIONS } from '../../sections'
import { useStore, storeReady, todayStr } from '../composables/useStore'
import { hashSeed } from '../composables/daily'

const store = useStore()
const counts = computed(() =>
  Object.fromEntries(SECTIONS.map((s) => [s.key, data.articles.filter((a) => a.section === s.key).length]))
)
const readCounts = computed(() =>
  Object.fromEntries(
    SECTIONS.map((s) => [
      s.key,
      storeReady.value ? data.articles.filter((a) => a.section === s.key && store.read[a.url]).length : 0
    ])
  )
)
/** 今日金句：按日期确定性选择，只在客户端计算避免水合差异 */
const todayQuote = computed(() => {
  if (!storeReady.value || !QUOTES.length) return null
  const golden = QUOTES.filter((q) => q.kind === '金句')
  return golden[hashSeed(todayStr()) % golden.length]
})
/** 继续阅读：第一篇未读文章 */
const nextArticle = computed(() =>
  storeReady.value ? data.articles.find((a) => !store.read[a.url]) : null
)
</script>

<template>
  <div class="fs-home">
    <div v-if="todayQuote" class="fs-card quote">
      <span class="fs-tag">今日金句</span>
      <p class="text">{{ todayQuote.text }}</p>
      <p v-if="todayQuote.source" class="src">—— {{ todayQuote.source }}</p>
    </div>

    <div class="sections">
      <a v-for="s in SECTIONS" :key="s.key" :href="withBase(`/${s.key}/`)" class="fs-card sec">
        <span class="emoji">{{ s.emoji }}</span>
        <b>{{ s.name }}</b>
        <span class="slogan">{{ s.slogan }}</span>
        <span class="desc">{{ s.desc }}</span>
        <span class="fs-muted">
          {{ counts[s.key] }} 篇<template v-if="readCounts[s.key]"> · 已读 {{ readCounts[s.key] }}</template>
        </span>
      </a>
    </div>

    <div class="shortcuts">
      <a :href="withBase('/daily/')" class="fs-card sc"><b>🏋️ 每日一练</b><span>每天 5 题，打卡养成习惯</span></a>
      <a :href="withBase('/tests/')" class="fs-card sc"><b>📊 自测量表</b><span>沟通 · 幽默 · 倾听 · 思维 · 主见</span></a>
      <a :href="withBase('/quotes/')" class="fs-card sc"><b>💬 金句案例库</b><span>好句子和真实场景，随手翻翻</span></a>
      <a v-if="nextArticle" :href="withBase(nextArticle.url)" class="fs-card sc">
        <b>📖 继续阅读</b><span>{{ nextArticle.title }}</span>
      </a>
    </div>
  </div>
</template>

<style scoped>
.fs-home {
  max-width: 1152px;
  margin: 0 auto;
}
.quote {
  text-align: center;
  padding: 28px 24px;
}
.quote .text {
  font-size: 1.3em;
  line-height: 1.8;
  font-weight: 600;
  margin: 12px 0 4px;
}
.src {
  color: var(--vp-c-text-2);
  margin: 0;
}
.sections {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
  margin: 24px 0;
}
.sec,
.sc {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: 0;
  color: inherit;
  text-decoration: none;
  transition: transform 0.15s, border-color 0.15s;
}
.sec:hover,
.sc:hover {
  transform: translateY(-3px);
  border-color: var(--vp-c-brand-2);
}
.emoji {
  font-size: 36px;
}
.sec b {
  font-size: 1.25em;
}
.slogan {
  color: var(--vp-c-brand-1);
  font-weight: 600;
}
.desc {
  font-size: 13.5px;
  line-height: 1.7;
  color: var(--vp-c-text-2);
  flex: 1;
}
.shortcuts {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 16px;
}
.sc span {
  font-size: 13.5px;
  color: var(--vp-c-text-2);
}
</style>
