import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import type { DefaultTheme } from 'vitepress'
import { SECTIONS } from './sections'

const DOCS = path.resolve(__dirname, '..')

interface Entry {
  file: string
  title: string
  order: number
}

function readSection(dir: string): Entry[] {
  const abs = path.join(DOCS, dir)
  if (!fs.existsSync(abs)) return []
  return fs
    .readdirSync(abs)
    .filter((f) => f.endsWith('.md') && f !== 'index.md')
    .map((f) => {
      const { data } = matter(fs.readFileSync(path.join(abs, f), 'utf-8'))
      return {
        file: f.replace(/\.md$/, ''),
        title: String(data.title ?? f),
        order: Number(data.order ?? 999)
      }
    })
    .sort((a, b) => a.order - b.order)
}

export function buildSidebar(): DefaultTheme.Sidebar {
  const sidebar: DefaultTheme.Sidebar = {}
  for (const s of SECTIONS) {
    sidebar[`/${s.key}/`] = [
      {
        text: `${s.emoji} ${s.name}`,
        items: [
          { text: '板块导读', link: `/${s.key}/` },
          ...readSection(s.key).map((e) => ({
            text: `${String(e.order).padStart(2, '0')}. ${e.title}`,
            link: `/${s.key}/${e.file}`
          }))
        ]
      }
    ]
  }
  const practice: DefaultTheme.SidebarItem[] = [
    {
      text: '🏋️ 练习与工具',
      items: [
        { text: '每日一练', link: '/daily/' },
        { text: '金句案例库', link: '/quotes/' },
        { text: '自测量表', link: '/tests/' },
        { text: '谬误找茬', link: '/tests/fallacy' },
        { text: '我的', link: '/me/' }
      ]
    }
  ]
  sidebar['/daily/'] = practice
  sidebar['/quotes/'] = practice
  sidebar['/tests/'] = practice
  sidebar['/me/'] = practice
  sidebar['/about/'] = [
    {
      text: '关于',
      items: [
        { text: '关于本站', link: '/about/' },
        { text: '参考书目', link: '/about/references' },
        { text: 'Android 发布签名', link: '/about/release' }
      ]
    }
  ]
  return sidebar
}
