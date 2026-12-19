import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import { inBrowser } from 'vitepress'

import 'katex/dist/katex.min.css'
import './styles/skins.css'
import './styles/reading-mode.css'
import './styles/components.css'

import Layout from './Layout.vue'
import QuizCard from './components/QuizCard.vue'
import SubtextFlip from './components/SubtextFlip.vue'
import RewriteDrill from './components/RewriteDrill.vue'
import ArticleExercises from './components/ArticleExercises.vue'
import SelfAssessment from './components/SelfAssessment.vue'
import AssessmentList from './components/AssessmentList.vue'
import RadarChart from './components/RadarChart.vue'
import FallacyHunt from './components/FallacyHunt.vue'
import DailyPractice from './components/DailyPractice.vue'
import QuoteLibrary from './components/QuoteLibrary.vue'
import MermaidChart from './components/MermaidChart.vue'
import SectionList from './components/SectionList.vue'
import MyCenter from './components/MyCenter.vue'
import HomeSections from './components/HomeSections.vue'

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    app.component('QuizCard', QuizCard)
    app.component('SubtextFlip', SubtextFlip)
    app.component('RewriteDrill', RewriteDrill)
    app.component('ArticleExercises', ArticleExercises)
    app.component('SelfAssessment', SelfAssessment)
    app.component('AssessmentList', AssessmentList)
    app.component('RadarChart', RadarChart)
    app.component('FallacyHunt', FallacyHunt)
    app.component('DailyPractice', DailyPractice)
    app.component('QuoteLibrary', QuoteLibrary)
    app.component('MermaidChart', MermaidChart)
    app.component('SectionList', SectionList)
    app.component('MyCenter', MyCenter)
    app.component('HomeSections', HomeSections)

    if (inBrowser) {
      const isNative = !!(window as any).Capacitor?.isNativePlatform?.()
      if (isNative) {
        // Android：资源已内嵌在 APK 中，不注册 Service Worker；处理返回键
        import('@capacitor/app').then(({ App }) => {
          App.addListener('backButton', ({ canGoBack }) => {
            if (canGoBack) window.history.back()
            else App.exitApp()
          })
        })
      } else if ('serviceWorker' in navigator && import.meta.env.PROD) {
        import('virtual:pwa-register').then(({ registerSW }) => registerSW({ immediate: true }))
      }
    }
  }
} satisfies Theme
