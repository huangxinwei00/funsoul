<script setup lang="ts">
import { ASSESSMENTS } from '../../../data/assessments'
import { useStore, storeReady } from '../composables/useStore'
import { withBase } from 'vitepress'

const store = useStore()
</script>

<template>
  <div class="fs-grid">
    <a v-for="a in ASSESSMENTS" :key="a.id" class="fs-card link" :href="withBase(`/tests/${a.id}.html`)">
      <h3>{{ a.title }}</h3>
      <p class="fs-muted">{{ a.items.length }} 题 · 约 {{ Math.ceil(a.items.length / 6) }} 分钟</p>
      <p>{{ a.intro }}</p>
      <span v-if="storeReady && store.assessments[a.id]" class="fs-tag">✅ 已完成</span>
      <span v-else class="fs-tag gray">未测试</span>
    </a>
    <a class="fs-card link" :href="withBase('/tests/fallacy.html')">
      <h3>🕵️ 谬误找茬</h3>
      <p class="fs-muted">对话找错 · 游戏化练习</p>
      <p>读一段对话，找出哪句话犯了逻辑谬误，并判断是哪一种。</p>
      <span class="fs-tag gray">练习</span>
    </a>
  </div>
</template>

<style scoped>
.link {
  display: block;
  margin: 0;
  color: inherit;
  text-decoration: none !important;
  transition: transform 0.15s;
}
.link:hover {
  transform: translateY(-2px);
}
.link p {
  font-size: 14px;
  margin: 6px 0 !important;
}
</style>
