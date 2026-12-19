<script setup lang="ts">
import { reactive } from 'vue'
import type { SubtextItem } from '../types'

const props = defineProps<{ item: SubtextItem }>()
const flipped = reactive<Record<number, boolean>>({})

function flip(i: number) {
  flipped[i] = !flipped[i]
}
function flipAll(v: boolean) {
  props.item.items.forEach((_, i) => (flipped[i] = v))
}
</script>

<template>
  <div class="fs-card">
    <div class="fs-row head">
      <span class="fs-tag">听懂潜台词</span>
      <b>{{ item.title || '先猜一猜，再翻开看看真实意思' }}</b>
    </div>
    <div class="grid">
      <button
        v-for="(it, i) in item.items"
        :key="i"
        type="button"
        class="flip"
        :class="{ on: flipped[i] }"
        :aria-pressed="!!flipped[i]"
        :aria-label="flipped[i] ? `真实意思：${it.mean}` : `原话：${it.say}，点击翻开`"
        @click="flip(i)"
      >
        <span class="inner">
          <span class="face front">
            <small>TA 说</small>
            <span class="say">“{{ it.say }}”</span>
            <small class="hint">点击翻开 ↻</small>
          </span>
          <span class="face back">
            <small>TA 的意思可能是</small>
            <span class="mean">{{ it.mean }}</span>
            <small v-if="it.tip" class="tip">💡 {{ it.tip }}</small>
          </span>
        </span>
      </button>
    </div>
    <div class="fs-row">
      <button type="button" class="fs-btn" @click="flipAll(true)">全部翻开</button>
      <button type="button" class="fs-btn" @click="flipAll(false)">全部合上</button>
    </div>
  </div>
</template>

<style scoped>
.head {
  margin-bottom: 12px;
}
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 14px;
  margin-bottom: 14px;
}
.flip {
  perspective: 900px;
  min-height: 170px;
  padding: 0;
  background: none;
  cursor: pointer;
  text-align: left;
}
.inner {
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  min-height: 170px;
  transition: transform 0.5s;
  transform-style: preserve-3d;
}
.flip.on .inner {
  transform: rotateY(180deg);
}
.face {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 8px;
  padding: 16px;
  border-radius: var(--fs-radius);
  border: var(--fs-border);
  backface-visibility: hidden;
  line-height: 1.6;
}
.front {
  background: var(--vp-c-bg-soft);
}
.back {
  background: var(--vp-c-brand-soft);
  transform: rotateY(180deg);
}
.say {
  font-size: 1.08em;
  font-weight: 600;
}
.mean {
  font-weight: 600;
  color: var(--vp-c-brand-1);
}
small {
  color: var(--vp-c-text-2);
  font-size: 12.5px;
}
.hint {
  align-self: flex-end;
}
@media (prefers-reduced-motion: reduce) {
  .inner {
    transition: none;
  }
}
</style>
