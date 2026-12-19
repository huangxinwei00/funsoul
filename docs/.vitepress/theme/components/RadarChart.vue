<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{ labels: string[]; values: number[]; size?: number; max?: number }>(),
  { size: 300, max: 100 }
)

const c = computed(() => props.size / 2)
const r = computed(() => props.size / 2 - 48)
const n = computed(() => props.labels.length)

function point(i: number, ratio: number) {
  const angle = (Math.PI * 2 * i) / n.value - Math.PI / 2
  return [c.value + Math.cos(angle) * r.value * ratio, c.value + Math.sin(angle) * r.value * ratio]
}
const rings = [0.25, 0.5, 0.75, 1]
const ringPath = (ratio: number) =>
  props.labels.map((_, i) => point(i, ratio).join(',')).join(' ')
const dataPath = computed(() =>
  props.values.map((v, i) => point(i, Math.max(0, Math.min(1, v / props.max))).join(',')).join(' ')
)
const labelPos = computed(() =>
  props.labels.map((l, i) => {
    const [x, y] = point(i, 1.2)
    const anchor = Math.abs(x - c.value) < 4 ? 'middle' : x > c.value ? 'start' : 'end'
    return { l, x, y, anchor }
  })
)
</script>

<template>
  <svg
    :viewBox="`0 0 ${size} ${size}`"
    class="fs-radar"
    role="img"
    :aria-label="labels.map((l, i) => `${l} ${values[i]} 分`).join('，')"
  >
    <polygon v-for="ratio in rings" :key="ratio" :points="ringPath(ratio)" class="ring" />
    <line
      v-for="(_, i) in labels"
      :key="'a' + i"
      :x1="c"
      :y1="c"
      :x2="point(i, 1)[0]"
      :y2="point(i, 1)[1]"
      class="axis"
    />
    <polygon :points="dataPath" class="data" />
    <circle
      v-for="(v, i) in values"
      :key="'p' + i"
      :cx="point(i, v / max)[0]"
      :cy="point(i, v / max)[1]"
      r="4"
      class="dot"
    />
    <text
      v-for="p in labelPos"
      :key="p.l"
      :x="p.x"
      :y="p.y"
      :text-anchor="p.anchor"
      dominant-baseline="middle"
      class="label"
    >
      {{ p.l }}
    </text>
  </svg>
</template>

<style scoped>
.fs-radar {
  width: 100%;
  max-width: 360px;
  display: block;
  margin: 0 auto;
}
.ring {
  fill: none;
  stroke: var(--vp-c-divider);
}
.axis {
  stroke: var(--vp-c-divider);
}
.data {
  fill: var(--vp-c-brand-soft);
  stroke: var(--vp-c-brand-2);
  stroke-width: 2;
}
.dot {
  fill: var(--vp-c-brand-2);
}
.label {
  font-size: 12px;
  fill: var(--vp-c-text-1);
}
</style>
