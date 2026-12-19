<script setup lang="ts">
import { computed, ref } from 'vue'
import { withBase } from 'vitepress'
import { data } from '../loaders/content.data'
import { QUOTES } from '../../../data/quotes'
import { ASSESSMENTS } from '../../../data/assessments'
import { SECTIONS } from '../../sections'
import { streak } from '../composables/daily'
import {
  useStore,
  storeReady,
  exportJSON,
  importJSON,
  resetStore,
  todayStr,
  toggleFavorite
} from '../composables/useStore'

const store = useStore()
const fileInput = ref<HTMLInputElement>()
const importMode = ref<'merge' | 'replace'>('merge')
const msg = ref('')

const titleOf = (url: string) => data.articles.find((a) => a.url === url)?.title ?? url
const progress = computed(() =>
  SECTIONS.map((s) => {
    const list = data.articles.filter((a) => a.section === s.key)
    const read = list.filter((a) => store.read[a.url]).length
    return { ...s, total: list.length, read }
  })
)
const favArticles = computed(() => store.favorites.filter((f) => f.startsWith('/')))
const favQuotes = computed(() =>
  store.favorites.map((id) => QUOTES.find((q) => q.id === id)).filter(Boolean) as typeof QUOTES
)
const notes = computed(() => Object.entries(store.notes).filter(([, v]) => v.trim()))
const quizStats = computed(() => {
  const all = Object.values(store.quiz)
  return { total: all.length, correct: all.filter((x) => x.correct).length }
})
const doneAssess = computed(() => ASSESSMENTS.filter((a) => store.assessments[a.id]))

async function onFile(e: Event) {
  const f = (e.target as HTMLInputElement).files?.[0]
  if (!f) return
  try {
    await importJSON(f, importMode.value)
    msg.value = '✅ 导入成功！'
  } catch (err: any) {
    msg.value = '❌ 导入失败：' + (err?.message ?? err)
  } finally {
    if (fileInput.value) fileInput.value.value = ''
  }
}
function onReset() {
  if (confirm('确定清空全部学习记录吗？（阅读设置会保留）此操作不可撤销，建议先导出备份。')) {
    resetStore()
    msg.value = '已清空学习记录。'
  }
}
</script>

<template>
  <div v-if="storeReady" class="fs-me">
    <div class="fs-card stats">
      <div><b>{{ Object.keys(store.read).length }}</b><span>已读文章</span></div>
      <div><b>{{ quizStats.correct }}/{{ quizStats.total }}</b><span>测验答对</span></div>
      <div><b>{{ streak(store.checkins, todayStr()) }}</b><span>连续打卡</span></div>
      <div><b>{{ store.favorites.length }}</b><span>收藏</span></div>
    </div>

    <h2>📚 学习进度</h2>
    <div class="fs-card">
      <div v-for="p in progress" :key="p.key" class="prog">
        <a :href="withBase(`/${p.key}/`)">{{ p.emoji }} {{ p.name }}</a>
        <div class="fs-progress"><i :style="{ width: p.total ? (p.read / p.total) * 100 + '%' : 0 }" /></div>
        <span class="fs-muted">{{ p.read }}/{{ p.total }}</span>
      </div>
    </div>

    <h2>⭐ 我的收藏</h2>
    <div class="fs-card">
      <p v-if="!store.favorites.length" class="fs-muted">还没有收藏。在文章底部或金句库点击 ☆ 即可收藏。</p>
      <ul v-if="favArticles.length">
        <li v-for="f in favArticles" :key="f">
          <a :href="withBase(f)">{{ titleOf(f) }}</a>
          <button type="button" class="x" aria-label="取消收藏" @click="toggleFavorite(f)">✕</button>
        </li>
      </ul>
      <blockquote v-for="q in favQuotes" :key="q.id">
        <p>{{ q.text }}<span v-if="q.source">——{{ q.source }}</span></p>
      </blockquote>
    </div>

    <h2>📝 我的笔记</h2>
    <div class="fs-card">
      <p v-if="!notes.length" class="fs-muted">还没有笔记。在任意文章底部点击「写笔记」。</p>
      <div v-for="[url, text] in notes" :key="url" class="note">
        <a :href="withBase(url)"><b>{{ titleOf(url) }}</b></a>
        <p>{{ text }}</p>
      </div>
    </div>

    <h2>📊 测评记录</h2>
    <div class="fs-card">
      <p v-if="!doneAssess.length" class="fs-muted">还没有完成测评。<a :href="withBase('/tests/')">去做一份 →</a></p>
      <ul>
        <li v-for="a in doneAssess" :key="a.id">
          <a :href="withBase(`/tests/${a.id}.html`)">{{ a.title }}</a>
          <span class="fs-muted"> · {{ new Date(store.assessments[a.id].at).toLocaleDateString('zh-CN') }}</span>
        </li>
      </ul>
    </div>

    <h2>💾 数据备份</h2>
    <div class="fs-card">
      <p class="fs-muted">
        所有数据只保存在本机浏览器 / App 中，不会上传到任何服务器。换手机、清缓存前请先导出备份。
      </p>
      <div class="fs-row">
        <button type="button" class="fs-btn primary" @click="exportJSON">⬇️ 导出备份（JSON）</button>
        <button type="button" class="fs-btn" @click="fileInput?.click()">⬆️ 导入备份</button>
        <label class="fs-muted">
          <input v-model="importMode" type="radio" value="merge" /> 合并
        </label>
        <label class="fs-muted">
          <input v-model="importMode" type="radio" value="replace" /> 覆盖
        </label>
        <input ref="fileInput" type="file" accept="application/json,.json" hidden @change="onFile" />
      </div>
      <div class="fs-row danger">
        <button type="button" class="fs-btn" @click="onReset">🗑 清空学习记录</button>
      </div>
      <p v-if="msg" aria-live="polite">{{ msg }}</p>
    </div>
  </div>
  <p v-else class="fs-muted">正在读取本机数据……</p>
</template>

<style scoped>
.stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  text-align: center;
}
.stats b {
  display: block;
  font-size: 24px;
  color: var(--vp-c-brand-1);
}
.stats span {
  font-size: 12.5px;
  color: var(--vp-c-text-2);
}
.prog {
  display: grid;
  grid-template-columns: 110px 1fr 48px;
  align-items: center;
  gap: 10px;
  margin: 8px 0;
}
.x {
  margin-left: 8px;
  color: var(--vp-c-text-3);
  cursor: pointer;
}
.note + .note {
  border-top: 1px dashed var(--vp-c-divider);
  margin-top: 10px;
  padding-top: 10px;
}
.note p {
  white-space: pre-wrap;
  margin: 4px 0 !important;
}
.danger {
  margin-top: 12px;
}
@media (max-width: 520px) {
  .stats {
    grid-template-columns: repeat(2, 1fr);
    row-gap: 10px;
  }
}
</style>
