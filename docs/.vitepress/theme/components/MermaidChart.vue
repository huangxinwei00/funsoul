<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useData } from 'vitepress'
import { useStore } from '../composables/useStore'

const props = defineProps<{ code: string }>()
const el = ref<HTMLElement>()
const error = ref('')
const { isDark } = useData()
const store = useStore()
let seq = 0

const palettes: Record<string, { primary: string; line: string }> = {
  warm: { primary: '#f6e3d3', line: '#c85a24' },
  tech: { primary: '#dde8fd', line: '#2f6feb' },
  cartoon: { primary: '#ffe0ea', line: '#e23d6d' }
}

async function render() {
  if (!el.value) return
  try {
    const mermaid = (await import('mermaid')).default
    const p = palettes[store.settings.skin] ?? palettes.warm
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      theme: isDark.value ? 'dark' : 'base',
      fontFamily: 'inherit',
      themeVariables: isDark.value
        ? { lineColor: p.line }
        : { primaryColor: p.primary, primaryBorderColor: p.line, lineColor: p.line, fontSize: '15px' }
    })
    const id = `fs-mmd-${Math.random().toString(36).slice(2)}-${seq++}`
    const { svg } = await mermaid.render(id, decodeURIComponent(props.code))
    el.value.innerHTML = svg
    error.value = ''
  } catch (e: any) {
    error.value = '图表渲染失败：' + (e?.message ?? e)
  }
}

onMounted(render)
watch([isDark, () => store.settings.skin], render)
</script>

<template>
  <div class="fs-mermaid">
    <div ref="el" class="svg" />
    <pre v-if="error" class="err">{{ error }}</pre>
  </div>
</template>

<style scoped>
.fs-mermaid {
  margin: 20px 0;
  padding: 12px;
  border-radius: var(--fs-radius);
  background: var(--vp-c-bg-soft);
  overflow-x: auto;
}
.svg {
  display: flex;
  justify-content: center;
}
.svg :deep(svg) {
  max-width: 100%;
  height: auto;
}
.err {
  color: var(--fs-bad);
  font-size: 13px;
  white-space: pre-wrap;
}
</style>
