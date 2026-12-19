<script setup lang="ts">
import { useData } from 'vitepress'
import { computed } from 'vue'
import { useStore, type ReadMode } from '../composables/useStore'
import { SECTION_MAP, type SectionKey } from '../../sections'

const { frontmatter } = useData()
const store = useStore()

const section = computed(() => SECTION_MAP[frontmatter.value.section as SectionKey])
const rt = computed(() => frontmatter.value.readingTime ?? {})
const modes: Array<{ v: ReadMode; label: string; key: 'quick' | 'std' | 'deep' }> = [
  { v: 'quick', label: '速读', key: 'quick' },
  { v: 'std', label: '标准', key: 'std' },
  { v: 'deep', label: '深度', key: 'deep' }
]
</script>

<template>
  <div class="fs-meta">
    <div class="tags">
      <span v-if="section" class="fs-tag">{{ section.emoji }} {{ section.name }}</span>
      <span v-for="a in frontmatter.audience || []" :key="a" class="fs-tag gray">{{ a }}</span>
      <span v-for="s in frontmatter.scenes || []" :key="s" class="fs-tag gray">#{{ s }}</span>
    </div>
    <div class="modes" role="radiogroup" aria-label="阅读模式">
      <button
        v-for="m in modes"
        :key="m.v"
        type="button"
        role="radio"
        :aria-checked="store.settings.read === m.v"
        :class="['mode', { on: store.settings.read === m.v }]"
        @click="store.settings.read = m.v"
      >
        {{ m.label }}<small v-if="rt[m.key]"> · {{ rt[m.key] }} 分钟</small>
      </button>
    </div>
  </div>
</template>

<style scoped>
.fs-meta {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-bottom: 18px;
}
.modes {
  display: inline-flex;
  padding: 3px;
  border-radius: 999px;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
}
.mode {
  min-height: 36px;
  padding: 0 14px;
  border-radius: 999px;
  font-size: 14px;
  color: var(--vp-c-text-2);
  cursor: pointer;
}
.mode small {
  font-size: 12px;
  opacity: 0.8;
}
.mode.on {
  background: var(--vp-c-brand-2);
  color: #fff;
}
</style>
