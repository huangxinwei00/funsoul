<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useStore, type Skin, type FontSize, type ReadMode } from '../composables/useStore'

const store = useStore()
const open = ref(false)
const root = ref<HTMLElement>()

const skins: Array<{ v: Skin; label: string; dot: string }> = [
  { v: 'warm', label: '温暖文艺', dot: '#e8743b' },
  { v: 'tech', label: '清爽科技', dot: '#2f6feb' },
  { v: 'cartoon', label: '活泼卡通', dot: '#ff5c8a' }
]
const fonts: Array<{ v: FontSize; label: string }> = [
  { v: 'm', label: '标准' },
  { v: 'l', label: '大' },
  { v: 'xl', label: '特大' }
]
const modes: Array<{ v: ReadMode; label: string; tip: string }> = [
  { v: 'quick', label: '速读', tip: '只看要点' },
  { v: 'std', label: '标准', tip: '完整正文' },
  { v: 'deep', label: '深度', tip: '正文+延伸' }
]

function onDoc(e: MouseEvent) {
  if (open.value && root.value && !root.value.contains(e.target as Node)) open.value = false
}
function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') open.value = false
}
onMounted(() => {
  document.addEventListener('click', onDoc)
  document.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  document.removeEventListener('click', onDoc)
  document.removeEventListener('keydown', onKey)
})
</script>

<template>
  <div ref="root" class="fs-settings">
    <button
      class="trigger"
      type="button"
      :aria-expanded="open"
      aria-haspopup="dialog"
      aria-label="阅读设置"
      title="阅读设置"
      @click="open = !open"
    >
      Aa
    </button>
    <div v-if="open" class="panel" role="dialog" aria-label="阅读设置">
      <div class="group">
        <div class="label">皮肤</div>
        <div class="opts">
          <button
            v-for="s in skins"
            :key="s.v"
            type="button"
            class="fs-btn"
            :class="{ active: store.settings.skin === s.v }"
            :aria-pressed="store.settings.skin === s.v"
            @click="store.settings.skin = s.v"
          >
            <span class="dot" :style="{ background: s.dot }" />{{ s.label }}
          </button>
        </div>
      </div>
      <div class="group">
        <div class="label">字号</div>
        <div class="opts">
          <button
            v-for="f in fonts"
            :key="f.v"
            type="button"
            class="fs-btn"
            :class="{ active: store.settings.font === f.v }"
            :aria-pressed="store.settings.font === f.v"
            @click="store.settings.font = f.v"
          >
            {{ f.label }}
          </button>
        </div>
      </div>
      <div class="group">
        <div class="label">阅读模式</div>
        <div class="opts">
          <button
            v-for="m in modes"
            :key="m.v"
            type="button"
            class="fs-btn"
            :class="{ active: store.settings.read === m.v }"
            :aria-pressed="store.settings.read === m.v"
            :title="m.tip"
            @click="store.settings.read = m.v"
          >
            {{ m.label }}
          </button>
        </div>
      </div>
      <p class="fs-muted hint">深色模式请使用右侧的太阳/月亮开关。</p>
    </div>
  </div>
</template>

<style scoped>
.fs-settings {
  position: relative;
  display: flex;
  align-items: center;
  margin-left: 8px;
}
.trigger {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  font-weight: 700;
  font-size: 15px;
  color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
  cursor: pointer;
}
.panel {
  position: absolute;
  top: 48px;
  right: 0;
  width: 300px;
  max-width: calc(100vw - 24px);
  padding: 16px;
  border-radius: var(--fs-radius);
  border: var(--fs-border);
  background: var(--vp-c-bg-elv);
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
  z-index: 100;
}
.group + .group {
  margin-top: 14px;
}
.label {
  font-size: 13px;
  color: var(--vp-c-text-2);
  margin-bottom: 6px;
}
.opts {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.opts .fs-btn {
  min-height: 36px;
  padding: 0 12px;
  font-size: 13.5px;
}
.dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  display: inline-block;
}
.hint {
  margin: 12px 0 0;
}
</style>
