<script setup lang="ts">
import { useData } from 'vitepress'
import { computed, ref, watch } from 'vue'
import { useStore, storeReady, toggleFavorite } from '../composables/useStore'

const { page } = useData()
const store = useStore()
const path = computed(() => '/' + page.value.relativePath.replace(/\.md$/, '.html'))

const isRead = computed(() => storeReady.value && !!store.read[path.value])
const isFav = computed(() => storeReady.value && store.favorites.includes(path.value))
const showNote = ref(false)
const note = computed({
  get: () => store.notes[path.value] ?? '',
  set: (v: string) => {
    if (v.trim()) store.notes[path.value] = v
    else delete store.notes[path.value]
  }
})

watch(path, () => (showNote.value = false))

function toggleRead() {
  if (store.read[path.value]) delete store.read[path.value]
  else store.read[path.value] = Date.now()
}
</script>

<template>
  <div class="fs-actions">
    <div class="fs-row">
      <button type="button" class="fs-btn" :class="{ active: isRead }" @click="toggleRead">
        {{ isRead ? '✅ 已读完' : '☑️ 标记已读' }}
      </button>
      <button type="button" class="fs-btn" :class="{ active: isFav }" @click="toggleFavorite(path)">
        {{ isFav ? '⭐ 已收藏' : '☆ 收藏' }}
      </button>
      <button type="button" class="fs-btn" :class="{ active: showNote }" @click="showNote = !showNote">
        📝 {{ storeReady && store.notes[path] ? '我的笔记' : '写笔记' }}
      </button>
    </div>
    <div v-if="showNote" class="note">
      <textarea
        v-model="note"
        class="fs-textarea"
        placeholder="写下你的感悟、想练习的句子，或一个真实的场景……（自动保存在本机）"
        aria-label="笔记"
      />
    </div>
  </div>
</template>

<style scoped>
.fs-actions {
  margin: 32px 0 8px;
  padding-top: 20px;
  border-top: 1px dashed var(--vp-c-divider);
}
.note {
  margin-top: 12px;
}
</style>
