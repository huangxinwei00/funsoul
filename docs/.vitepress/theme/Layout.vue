<script setup lang="ts">
import DefaultTheme from 'vitepress/theme'
import { useData } from 'vitepress'
import { computed, onMounted } from 'vue'
import { initStore } from './composables/useStore'
import SettingsPanel from './components/SettingsPanel.vue'
import ArticleMeta from './components/ArticleMeta.vue'
import ArticleActions from './components/ArticleActions.vue'
import ArticleExercises from './components/ArticleExercises.vue'

const { Layout } = DefaultTheme
const { frontmatter, page } = useData()

const isArticle = computed(
  () => !!frontmatter.value.section && !page.value.relativePath.endsWith('index.md')
)
const hasExercises = computed(
  () => Array.isArray(frontmatter.value.exercises) && frontmatter.value.exercises.length > 0
)

onMounted(() => initStore())
</script>

<template>
  <Layout>
    <template #nav-bar-content-after>
      <SettingsPanel />
    </template>
    <template #doc-before>
      <ArticleMeta v-if="isArticle" />
    </template>
    <template #doc-after>
      <ArticleExercises v-if="hasExercises" :exercises="frontmatter.exercises" />
      <ArticleActions v-if="isArticle" />
    </template>
  </Layout>
</template>
