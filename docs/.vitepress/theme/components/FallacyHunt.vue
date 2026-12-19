<script setup lang="ts">
import { computed, ref } from 'vue'
import { FALLACIES } from '../../../data/fallacies'
import { useStore, storeReady } from '../composables/useStore'

const store = useStore()
const idx = ref(0)
const pickedLine = ref<number | null>(null)
const pickedType = ref<number | null>(null)

const cur = computed(() => FALLACIES[idx.value])
const lineOk = computed(() => pickedLine.value === cur.value.wrongLine)
const answerIdx = computed(() => cur.value.options.indexOf(cur.value.fallacy))
const typeOk = computed(() => pickedType.value === answerIdx.value)
const finished = computed(() => pickedType.value !== null)
const solved = computed(
  () => (storeReady.value ? Object.values(store.fallacy).filter((x) => x.correct).length : 0)
)

function chooseLine(i: number) {
  if (pickedLine.value !== null) return
  pickedLine.value = i
}
function chooseType(i: number) {
  if (pickedType.value !== null) return
  pickedType.value = i
  store.fallacy[cur.value.id] = { correct: lineOk.value && i === answerIdx.value, at: Date.now() }
}
function go(d: number) {
  idx.value = (idx.value + d + FALLACIES.length) % FALLACIES.length
  pickedLine.value = null
  pickedType.value = null
}
function random() {
  go(Math.floor(Math.random() * (FALLACIES.length - 1)) + 1)
}
</script>

<template>
  <div class="fs-hunt">
    <div class="fs-row top">
      <span class="fs-tag">第 {{ idx + 1 }} / {{ FALLACIES.length }} 关</span>
      <span class="fs-tag gray">已完全答对 {{ solved }} 关</span>
    </div>
    <div class="fs-card">
      <h3>{{ cur.title }}</h3>
      <p class="fs-muted">第一步：点出<b>犯了逻辑谬误</b>的那句话。</p>
      <button
        v-for="(l, i) in cur.lines"
        :key="i"
        type="button"
        class="fs-opt line"
        :class="{
          ok: pickedLine !== null && i === cur.wrongLine,
          bad: pickedLine === i && i !== cur.wrongLine
        }"
        :disabled="pickedLine !== null"
        @click="chooseLine(i)"
      >
        <b>{{ l.who }}：</b>{{ l.text }}
      </button>

      <template v-if="pickedLine !== null">
        <p class="step" aria-live="polite">
          {{ lineOk ? '👍 找对了！' : '😅 不是这句，正确的句子已经标绿。' }}
          第二步：它犯的是哪种谬误？
        </p>
        <div class="types">
          <button
            v-for="(o, i) in cur.options"
            :key="o"
            type="button"
            class="fs-opt"
            :class="{
              ok: finished && i === answerIdx,
              bad: pickedType === i && i !== answerIdx
            }"
            :disabled="finished"
            @click="chooseType(i)"
          >
            {{ o }}
          </button>
        </div>
      </template>

      <div v-if="finished" class="fs-explain" :class="lineOk && typeOk ? 'ok' : 'bad'">
        <b>{{ lineOk && typeOk ? '🎉 完全正确！' : `正确答案：${cur.fallacy}` }}</b>
        <p>{{ cur.explain }}</p>
      </div>
    </div>
    <div class="fs-row">
      <button type="button" class="fs-btn" @click="go(-1)">← 上一关</button>
      <button type="button" class="fs-btn primary" @click="go(1)">下一关 →</button>
      <button type="button" class="fs-btn" @click="random">🎲 随机一关</button>
    </div>
  </div>
</template>

<style scoped>
.top {
  margin-bottom: 4px;
}
.line {
  font-size: 15px;
}
.step {
  margin: 14px 0 4px !important;
  font-weight: 600;
}
.types {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 0 10px;
}
.fs-explain p {
  margin: 6px 0 !important;
}
</style>
