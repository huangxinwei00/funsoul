<script setup lang="ts">
import { computed } from 'vue'
import { withBase } from 'vitepress'
import { data } from '../loaders/content.data'
import { useStore, storeReady } from '../composables/useStore'
import { SECTION_MAP, type SectionKey } from '../../sections'

const props = defineProps<{ section: SectionKey }>()
const store = useStore()
const meta = computed(() => SECTION_MAP[props.section])
const list = computed(() => data.articles.filter((a) => a.section === props.section))
const readCount = computed(() =>
  storeReady.value ? list.value.filter((a) => store.read[a.url]).length : 0
)
const isRead = (url: string) => storeReady.value && !!store.read[url]
</script>

<template>
  <div class="fs-section">
    <div class="fs-card head">
      <div class="emoji">{{ meta.emoji }}</div>
      <div class="info">
        <p class="slogan">{{ meta.slogan }}</p>
        <p class="fs-muted">{{ meta.desc }}</p>
        <div class="fs-row">
          <div class="fs-progress bar"><i :style="{ width: list.length ? (readCount / list.length) * 100 + '%' : 0 }" /></div>
          <span class="fs-muted">已读 {{ readCount }} / {{ list.length }}</span>
        </div>
      </div>
    </div>
    <ol class="list">
      <li v-for="a in list" :key="a.url">
        <a :href="withBase(a.url)" class="item" :class="{ read: isRead(a.url) }">
          <span class="no">{{ String(a.order).padStart(2, '0') }}</span>
          <span class="body">
            <b>{{ a.title }}</b>
            <small v-if="a.description">{{ a.description }}</small>
            <small class="meta">
              <template v-if="a.readingTime?.std">⏱ {{ a.readingTime.std }} 分钟</template>
              <template v-for="s in a.scenes" :key="s"> · #{{ s }}</template>
            </small>
          </span>
          <span class="state">{{ isRead(a.url) ? '✅' : '' }}</span>
        </a>
      </li>
    </ol>
    <p v-if="!list.length" class="fs-muted">本板块文章正在撰写中……</p>
  </div>
</template>

<style scoped>
.head {
  display: flex;
  gap: 16px;
  align-items: center;
}
.emoji {
  font-size: 48px;
}
.info {
  flex: 1;
}
.slogan {
  font-size: 1.2em;
  font-weight: 700;
  margin: 0 !important;
}
.bar {
  flex: 1;
  min-width: 120px;
}
.list {
  list-style: none;
  padding: 0 !important;
}
.list li {
  margin: 0 !important;
}
.item {
  display: flex;
  gap: 14px;
  align-items: center;
  padding: 14px 16px;
  margin: 10px 0;
  border-radius: var(--fs-radius);
  border: var(--fs-border);
  background: var(--vp-c-bg-elv);
  color: inherit !important;
  text-decoration: none !important;
  transition: all 0.15s;
}
.item:hover {
  border-color: var(--vp-c-brand-2);
  transform: translateX(3px);
}
.item.read {
  opacity: 0.75;
}
.no {
  font-size: 22px;
  font-weight: 800;
  color: var(--vp-c-brand-2);
  min-width: 34px;
}
.body {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.body small {
  color: var(--vp-c-text-2);
  font-size: 13px;
  line-height: 1.6;
}
.meta {
  opacity: 0.85;
}
</style>
