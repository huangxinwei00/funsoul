<script setup lang="ts">
import type { Exercise } from '../types'
import QuizCard from './QuizCard.vue'
import SubtextFlip from './SubtextFlip.vue'
import RewriteDrill from './RewriteDrill.vue'

defineProps<{ exercises: Exercise[] }>()
</script>

<template>
  <section class="fs-exercises" aria-labelledby="fs-ex-title">
    <h2 id="fs-ex-title">🏋️ 动手练一练</h2>
    <template v-for="(ex, i) in exercises" :key="i">
      <QuizCard v-if="ex.type === 'quiz'" :item="ex" :index="i" />
      <SubtextFlip v-else-if="ex.type === 'subtext'" :item="ex" />
      <RewriteDrill v-else-if="ex.type === 'rewrite'" :item="ex" />
    </template>
  </section>
</template>

<style scoped>
.fs-exercises {
  margin-top: 40px;
}
h2 {
  font-size: 22px;
  font-weight: 700;
  padding-top: 20px;
  border-top: 1px solid var(--vp-c-divider);
}
</style>
