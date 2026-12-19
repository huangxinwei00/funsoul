<script setup lang="ts">
import { computed, ref } from 'vue'
import type { RewriteItem } from '../types'
import { useStore, storeReady } from '../composables/useStore'

const props = defineProps<{ item: RewriteItem }>()
const store = useStore()
const showHints = ref(false)
const showRef = ref(false)

const answer = computed({
  get: () => (storeReady.value ? store.rewrites[props.item.id] ?? '' : ''),
  set: (v: string) => {
    store.rewrites[props.item.id] = v
  }
})
</script>

<template>
  <div class="fs-card">
    <div class="fs-row">
      <span class="fs-tag">对话改写</span>
      <span v-if="item.scene" class="fs-tag gray">#{{ item.scene }}</span>
    </div>
    <p class="bad">❌ 原句：“{{ item.bad }}”</p>
    <label class="fs-muted" :for="`rw-${item.id}`">试着把它改写得更好（自动保存在本机）：</label>
    <textarea
      :id="`rw-${item.id}`"
      v-model="answer"
      class="fs-textarea"
      placeholder="在这里写下你的版本……"
    />
    <div class="fs-row actions">
      <button type="button" class="fs-btn" @click="showHints = !showHints">
        {{ showHints ? '收起提示' : '💡 看提示' }}
      </button>
      <button type="button" class="fs-btn primary" @click="showRef = !showRef">
        {{ showRef ? '收起参考' : '对照参考答案' }}
      </button>
    </div>
    <ul v-if="showHints" class="hints">
      <li v-for="h in item.hints" :key="h">{{ h }}</li>
    </ul>
    <div v-if="showRef" class="fs-explain ok" aria-live="polite">
      <b>✅ 参考说法</b>
      <p>“{{ item.reference }}”</p>
      <p class="fs-muted">参考答案不是唯一标准。对照一下：你的版本是否做到了上面的提示？对方听了会是什么感受？</p>
    </div>
  </div>
</template>

<style scoped>
.bad {
  font-weight: 600;
  margin: 10px 0 !important;
}
.actions {
  margin-top: 10px;
}
.hints {
  margin: 10px 0 0;
}
.fs-explain p {
  margin: 6px 0 !important;
}
</style>
