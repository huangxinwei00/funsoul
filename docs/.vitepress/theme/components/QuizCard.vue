<script setup lang="ts">
import { computed, ref } from 'vue'
import type { QuizItem } from '../types'
import { useStore } from '../composables/useStore'

const props = defineProps<{ item: QuizItem; index?: number; from?: { title: string; url: string } }>()
const emit = defineEmits<{ answered: [correct: boolean, choice: number] }>()
const store = useStore()

const picked = ref<number | null>(null)
const done = computed(() => picked.value !== null)
const correct = computed(() => picked.value === props.item.answer)

function choose(i: number) {
  if (done.value) return
  picked.value = i
  const ok = i === props.item.answer
  store.quiz[props.item.id] = { correct: ok, at: Date.now() }
  emit('answered', ok, i)
}
function retry() {
  picked.value = null
}
const letters = 'ABCDEFGH'
</script>

<template>
  <div class="fs-card fs-quiz">
    <div class="head">
      <span class="fs-tag">情景测验{{ index != null ? ` ${index + 1}` : '' }}</span>
      <span v-if="item.scene" class="fs-tag gray">#{{ item.scene }}</span>
    </div>
    <p class="q">{{ item.q }}</p>
    <div role="group" :aria-label="item.q">
      <button
        v-for="(opt, i) in item.options"
        :key="i"
        type="button"
        class="fs-opt"
        :class="{
          ok: done && i === item.answer,
          bad: done && i === picked && i !== item.answer
        }"
        :disabled="done"
        :aria-pressed="picked === i"
        @click="choose(i)"
      >
        <b>{{ letters[i] }}.</b> {{ opt }}
      </button>
    </div>
    <div v-if="done" class="fs-explain" :class="correct ? 'ok' : 'bad'" aria-live="polite">
      <b>{{ correct ? '👏 答对了！' : `🤔 参考答案是 ${letters[item.answer]}` }}</b>
      <p>{{ item.explain }}</p>
      <div class="fs-row">
        <button type="button" class="fs-btn" @click="retry">再做一次</button>
        <a v-if="from" class="fs-muted" :href="from.url">出自：{{ from.title }} →</a>
      </div>
    </div>
  </div>
</template>

<style scoped>
.head {
  margin-bottom: 4px;
}
.q {
  font-weight: 600;
  font-size: 1.05em;
  margin: 8px 0 4px !important;
}
.fs-explain p {
  margin: 6px 0 10px !important;
}
</style>
