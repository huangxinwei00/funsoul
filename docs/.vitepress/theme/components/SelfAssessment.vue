<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { ASSESSMENTS } from '../../../data/assessments'
import { scoreAssessment } from '../composables/score'
import { useStore, storeReady } from '../composables/useStore'
import RadarChart from './RadarChart.vue'

const props = defineProps<{ id: string }>()
const store = useStore()
const a = computed(() => ASSESSMENTS.find((x) => x.id === props.id))
const answers = ref<Array<number | undefined>>([])
const showResult = ref(false)

watch(
  a,
  (v) => {
    answers.value = v ? new Array(v.items.length).fill(undefined) : []
    showResult.value = false
  },
  { immediate: true }
)

const answered = computed(() => answers.value.filter((x) => x != null).length)
const total = computed(() => a.value?.items.length ?? 0)
const saved = computed(() => (storeReady.value ? store.assessments[props.id] : undefined))
const scores = computed(() =>
  showResult.value && a.value ? scoreAssessment(a.value, answers.value) : saved.value?.scores
)

const scale = ['很不符合', '不太符合', '说不清', '比较符合', '非常符合']

function submit() {
  if (!a.value) return
  const s = scoreAssessment(a.value, answers.value)
  store.assessments[props.id] = { scores: s, at: Date.now() }
  showResult.value = true
  requestAnimationFrame(() =>
    document.getElementById(`res-${props.id}`)?.scrollIntoView({ behavior: 'smooth' })
  )
}
function restart() {
  answers.value = new Array(total.value).fill(undefined)
  showResult.value = false
  delete store.assessments[props.id]
}
function level(v: number) {
  return v >= 70 ? '高' : v >= 40 ? '中' : '低'
}
</script>

<template>
  <div v-if="a" class="fs-assess">
    <p class="intro">{{ a.intro }}</p>

    <div v-if="scores && !showResult && saved" class="fs-card">
      <p>
        你在 {{ new Date(saved.at).toLocaleDateString('zh-CN') }} 完成过这份量表。可以直接查看结果，或重新测一次。
      </p>
      <div class="fs-row">
        <button type="button" class="fs-btn primary" @click="showResult = true">查看上次结果</button>
        <button type="button" class="fs-btn" @click="restart">重新测试</button>
      </div>
    </div>

    <template v-if="!showResult">
      <div class="sticky">
        <div class="fs-progress"><i :style="{ width: (answered / total) * 100 + '%' }" /></div>
        <span class="fs-muted">{{ answered }} / {{ total }}</span>
      </div>
      <ol class="items">
        <li v-for="(it, i) in a.items" :key="i" class="fs-card item">
          <p class="text">{{ it.text }}</p>
          <div class="scale" role="radiogroup" :aria-label="it.text">
            <button
              v-for="(s, v) in scale"
              :key="v"
              type="button"
              role="radio"
              :aria-checked="answers[i] === v + 1"
              :class="['pt', { on: answers[i] === v + 1 }]"
              @click="answers[i] = v + 1"
            >
              {{ s }}
            </button>
          </div>
        </li>
      </ol>
      <div class="fs-row">
        <button type="button" class="fs-btn primary" :disabled="answered < total" @click="submit">
          {{ answered < total ? `还有 ${total - answered} 题未答` : '查看结果' }}
        </button>
      </div>
    </template>

    <div v-if="showResult && scores" :id="`res-${id}`" class="fs-card result">
      <h3>📊 你的结果</h3>
      <RadarChart :labels="a.dimensions.map((d) => d.name)" :values="a.dimensions.map((d) => scores![d.key])" />
      <div v-for="d in a.dimensions" :key="d.key" class="dim">
        <div class="fs-row">
          <b>{{ d.name }}</b>
          <span class="fs-tag">{{ scores[d.key] }} 分 · {{ level(scores[d.key]) }}</span>
        </div>
        <div class="fs-progress"><i :style="{ width: scores[d.key] + '%' }" /></div>
        <p>{{ scores[d.key] >= 50 ? d.high : d.low }}</p>
      </div>
      <p class="fs-muted">
        说明：量表只是帮助自我觉察的小工具，不是心理诊断。结果会随心境和经历变化，过一段时间可以再测一次，看看自己的成长。
      </p>
      <div class="fs-row">
        <button type="button" class="fs-btn" @click="restart">重新测试</button>
        <a class="fs-btn" href="../tests/">换一份量表</a>
      </div>
    </div>
  </div>
  <p v-else>未找到量表：{{ id }}</p>
</template>

<style scoped>
.intro {
  color: var(--vp-c-text-2);
}
.sticky {
  position: sticky;
  top: calc(var(--vp-nav-height) + 8px);
  z-index: 5;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  border-radius: var(--fs-radius);
  background: var(--vp-c-bg-elv);
  border: var(--fs-border);
}
.sticky .fs-progress {
  flex: 1;
}
.items {
  padding-left: 0 !important;
  list-style: none;
}
.item {
  margin: 12px 0;
}
.text {
  margin: 0 0 10px !important;
  font-weight: 500;
}
.scale {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 6px;
}
.pt {
  min-height: 44px;
  padding: 4px;
  border-radius: calc(var(--fs-radius) * 0.7);
  border: 1px solid var(--vp-c-divider);
  font-size: 13px;
  line-height: 1.3;
  color: var(--vp-c-text-2);
  cursor: pointer;
}
.pt.on {
  background: var(--vp-c-brand-2);
  border-color: var(--vp-c-brand-2);
  color: #fff;
}
.dim {
  margin: 16px 0;
}
.dim p {
  margin: 6px 0 !important;
  font-size: 14.5px;
}
@media (max-width: 480px) {
  .pt {
    font-size: 12px;
  }
}
</style>
