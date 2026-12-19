<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { data } from '../loaders/content.data'
import { QUESTIONS } from '../../../data/questions'
import { pickDaily, streak, recentDays } from '../composables/daily'
import { useStore, storeReady, todayStr } from '../composables/useStore'
import { SECTIONS, SECTION_MAP, type SectionKey } from '../../sections'
import QuizCard from './QuizCard.vue'
import type { BankQuiz } from '../loaders/content.data'

const store = useStore()
const PER_DAY = 5

const bank = computed<BankQuiz[]>(() => {
  const seen = new Set<string>()
  const all: BankQuiz[] = []
  for (const q of [...data.quizzes, ...QUESTIONS]) {
    if (seen.has(q.id)) continue
    seen.add(q.id)
    all.push(q as BankQuiz)
  }
  return all
})

const today = ref('')
watch(storeReady, (v) => v && (today.value = todayStr()), { immediate: true })

const todays = computed(() => (today.value ? pickDaily(today.value, bank.value, PER_DAY) : []))
const todayRecord = computed(() => store.daily[today.value] ?? {})
const doneCount = computed(() => todays.value.filter((q) => todayRecord.value[q.id] != null).length)
const correctCount = computed(
  () => todays.value.filter((q) => todayRecord.value[q.id] === q.answer).length
)
const checkedIn = computed(() => store.checkins.includes(today.value))
const streakDays = computed(() => (today.value ? streak(store.checkins, today.value) : 0))
const heat = computed(() => (today.value ? recentDays(today.value, 84) : []))
const checkSet = computed(() => new Set(store.checkins))

function onAnswered(q: BankQuiz, choice: number) {
  if (!store.daily[today.value]) store.daily[today.value] = {}
  store.daily[today.value][q.id] = choice
  if (doneCount.value >= todays.value.length && !checkedIn.value) {
    store.checkins.push(today.value)
  }
}

// 自由练习
const freeSection = ref<SectionKey | 'all'>('all')
const freeIdx = ref(0)
const freePool = computed(() =>
  freeSection.value === 'all' ? bank.value : bank.value.filter((q) => q.section === freeSection.value)
)
const freeQ = computed(() => freePool.value[freeIdx.value % Math.max(1, freePool.value.length)])
function nextFree() {
  freeIdx.value = Math.floor(Math.random() * freePool.value.length)
}
const bySection = computed(() =>
  SECTIONS.map((s) => ({ ...s, count: bank.value.filter((q) => q.section === s.key).length }))
)
</script>

<template>
  <div v-if="today" class="fs-daily">
    <div class="fs-card summary">
      <div class="stat">
        <b>{{ streakDays }}</b><span>连续打卡（天）</span>
      </div>
      <div class="stat">
        <b>{{ store.checkins.length }}</b><span>累计打卡（天）</span>
      </div>
      <div class="stat">
        <b>{{ doneCount }}/{{ todays.length }}</b><span>今日进度</span>
      </div>
      <div class="stat">
        <b>{{ bank.length }}</b><span>题库总量</span>
      </div>
    </div>

    <div class="fs-card">
      <h3>📅 打卡日历（近 12 周）</h3>
      <div class="heat" role="img" :aria-label="`近 12 周打卡 ${heat.filter((d) => checkSet.has(d)).length} 天`">
        <i
          v-for="d in heat"
          :key="d"
          :class="{ on: checkSet.has(d), today: d === today }"
          :title="d + (checkSet.has(d) ? ' 已打卡' : '')"
        />
      </div>
    </div>

    <h2>今日 {{ PER_DAY }} 题 · {{ today }}</h2>
    <p v-if="checkedIn" class="fs-explain ok">
      🎉 今日已打卡！答对 {{ correctCount }} / {{ todays.length }} 题。明天会换一组新题，记得回来哦。
    </p>
    <p v-else class="fs-muted">做完今天的 {{ PER_DAY }} 道题就自动打卡。题目每天按日期更新，同一天打开看到的都是同一组。</p>
    <QuizCard
      v-for="(q, i) in todays"
      :key="today + q.id"
      :item="q"
      :index="i"
      :from="q.from"
      @answered="(_ok: boolean, c: number) => onAnswered(q, c)"
    />

    <h2>🎯 自由练习</h2>
    <div class="fs-row">
      <button
        type="button"
        class="fs-btn"
        :class="{ active: freeSection === 'all' }"
        @click="(freeSection = 'all'), nextFree()"
      >
        全部 ({{ bank.length }})
      </button>
      <button
        v-for="s in bySection"
        :key="s.key"
        type="button"
        class="fs-btn"
        :class="{ active: freeSection === s.key }"
        @click="(freeSection = s.key), nextFree()"
      >
        {{ s.emoji }} {{ s.name }} ({{ s.count }})
      </button>
    </div>
    <template v-if="freeQ">
      <QuizCard :key="'free' + freeQ.id + freeIdx" :item="freeQ" :from="freeQ.from" />
      <p class="fs-muted">来自「{{ SECTION_MAP[freeQ.section as SectionKey]?.name }}」板块</p>
      <button type="button" class="fs-btn primary" @click="nextFree">换一题 →</button>
    </template>
  </div>
  <p v-else class="fs-muted">正在加载今日题目……</p>
</template>

<style scoped>
.summary {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  text-align: center;
}
.stat b {
  display: block;
  font-size: 26px;
  color: var(--vp-c-brand-1);
  line-height: 1.4;
}
.stat span {
  font-size: 12.5px;
  color: var(--vp-c-text-2);
}
.heat {
  display: grid;
  grid-template-rows: repeat(7, 1fr);
  grid-auto-flow: column;
  grid-auto-columns: 1fr;
  gap: 4px;
  max-width: 520px;
}
.heat i {
  aspect-ratio: 1;
  border-radius: 3px;
  background: var(--vp-c-default-soft);
}
.heat i.on {
  background: var(--vp-c-brand-2);
}
.heat i.today {
  outline: 2px solid var(--vp-c-brand-1);
}
@media (max-width: 520px) {
  .summary {
    grid-template-columns: repeat(2, 1fr);
    row-gap: 10px;
  }
}
</style>
