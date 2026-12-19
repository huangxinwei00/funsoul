import { createContentLoader } from 'vitepress'
import type { Exercise, QuizItem } from '../types'

export interface ArticleInfo {
  url: string
  title: string
  description: string
  section: string
  order: number
  readingTime?: { quick?: number; std?: number; deep?: number }
  audience: string[]
  scenes: string[]
}

export interface BankQuiz extends QuizItem {
  section: string
  from?: { title: string; url: string }
}

export interface ContentData {
  articles: ArticleInfo[]
  quizzes: BankQuiz[]
}

declare const data: ContentData
export { data }

export default createContentLoader(
  ['speak/*.md', 'humor/*.md', 'listen/*.md', 'think/*.md', 'stance/*.md'],
  {
    transform(raw): ContentData {
      const articles: ArticleInfo[] = []
      const quizzes: BankQuiz[] = []
      for (const page of raw) {
        const fm = page.frontmatter
        // 跳过板块导读页（/speak/）与没有 section 的页面
        if (!fm.section || page.url.endsWith('/') || page.url.endsWith('/index.html')) continue
        articles.push({
          url: page.url,
          title: fm.title,
          description: fm.description ?? '',
          section: fm.section,
          order: Number(fm.order ?? 999),
          readingTime: fm.readingTime,
          audience: fm.audience ?? [],
          scenes: fm.scenes ?? []
        })
        const ex: Exercise[] = Array.isArray(fm.exercises) ? fm.exercises : []
        for (const e of ex) {
          if (e.type === 'quiz') {
            quizzes.push({ ...e, section: fm.section, from: { title: fm.title, url: page.url } })
          }
        }
      }
      articles.sort((a, b) => (a.section === b.section ? a.order - b.order : a.section.localeCompare(b.section)))
      return { articles, quizzes }
    }
  }
)
