import { defineConfig } from 'vitepress'
import { withPwa } from '@vite-pwa/vitepress'
import katexPlugin from '@vscode/markdown-it-katex'
import { buildSidebar } from './sidebar'
import { readingContainers, mermaidFence } from './markdown'

const base = (process.env.BASE || '/') as `/${string}/` | '/'
const katex: any = (katexPlugin as any).default ?? katexPlugin

// 首屏前同步主题设置，避免闪烁
const bootScript = `;(function(){try{var s=(JSON.parse(localStorage.getItem('funsoul:v1')||'{}').settings)||{};var d=document.documentElement;d.dataset.skin=s.skin||'warm';d.dataset.font=s.font||'m';d.dataset.read=s.read||'std';}catch(e){var d=document.documentElement;d.dataset.skin='warm';d.dataset.font='m';d.dataset.read='std';}})();`

export default withPwa(
  defineConfig({
    lang: 'zh-CN',
    title: '有趣的灵魂',
    description: '会说话·会听话·会思考·有主见 —— 做一个有趣的灵魂',
    base,
    cleanUrls: false,
    lastUpdated: false,
    head: [
      ['meta', { name: 'theme-color', content: '#E8743B' }],
      ['meta', { name: 'viewport', content: 'width=device-width,initial-scale=1,viewport-fit=cover' }],
      ['link', { rel: 'icon', href: `${base}favicon.svg`, type: 'image/svg+xml' }],
      ['link', { rel: 'apple-touch-icon', href: `${base}icons/icon-192.png` }],
      ['script', {}, bootScript]
    ],
    markdown: {
      lineNumbers: false,
      config(md) {
        md.use(katex)
        md.use(readingContainers)
        md.use(mermaidFence)
      }
    },
    vite: {
      build: { chunkSizeWarningLimit: 4000 }
    },
    themeConfig: {
      logo: '/favicon.svg',
      siteTitle: '有趣的灵魂',
      nav: [
        { text: '会说话', link: '/speak/', activeMatch: '^/speak/' },
        { text: '有幽默', link: '/humor/', activeMatch: '^/humor/' },
        { text: '会听话', link: '/listen/', activeMatch: '^/listen/' },
        { text: '会思考', link: '/think/', activeMatch: '^/think/' },
        { text: '有主见', link: '/stance/', activeMatch: '^/stance/' },
        {
          text: '练习',
          items: [
            { text: '每日一练', link: '/daily/' },
            { text: '金句案例库', link: '/quotes/' },
            { text: '自测量表', link: '/tests/' },
            { text: '谬误找茬', link: '/tests/fallacy' }
          ]
        },
        { text: '我的', link: '/me/' }
      ],
      sidebar: buildSidebar(),
      outline: { level: [2, 3], label: '本页目录' },
      docFooter: { prev: '上一篇', next: '下一篇' },
      darkModeSwitchLabel: '外观',
      lightModeSwitchTitle: '切换到浅色模式',
      darkModeSwitchTitle: '切换到深色模式',
      sidebarMenuLabel: '目录',
      returnToTopLabel: '回到顶部',
      langMenuLabel: '语言',
      notFound: {
        title: '页面走丢了',
        quote: '有趣的灵魂偶尔也会迷路，回首页重新出发吧。',
        linkText: '回到首页'
      },
      footer: {
        message: '内容原创 · 纯前端 · 可离线使用',
        copyright: '有趣的灵魂 fun-soul'
      },
      search: {
        provider: 'local',
        options: {
          translations: {
            button: { buttonText: '搜索', buttonAriaLabel: '搜索' },
            modal: {
              displayDetails: '显示详情',
              resetButtonTitle: '清除',
              backButtonTitle: '关闭',
              noResultsText: '没有找到相关内容',
              footer: { selectText: '选择', navigateText: '切换', closeText: '关闭' }
            }
          },
          miniSearch: {
            options: {
              tokenize: (text: string) => {
                const seg = new Intl.Segmenter('zh-CN', { granularity: 'word' })
                const out: string[] = []
                for (const s of seg.segment(text)) {
                  if (s.isWordLike) out.push(s.segment)
                }
                return out
              }
            },
            searchOptions: {
              fuzzy: 0.1,
              prefix: true,
              boost: { title: 4, text: 2, titles: 1 },
              combineWith: 'AND'
            }
          }
        }
      }
    },
    pwa: {
      registerType: 'autoUpdate',
      injectRegister: false,
      includeManifestIcons: false,
      manifest: {
        name: '有趣的灵魂',
        short_name: '有趣的灵魂',
        description: '会说话·会听话·会思考·有主见',
        lang: 'zh-CN',
        theme_color: '#E8743B',
        background_color: '#FBF7F0',
        display: 'standalone',
        start_url: base,
        scope: base,
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      generateSW: {
        globPatterns: ['**/*.{html,js,css,svg,png,ico,woff,woff2,ttf,json,txt}'],
        maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
        cleanupOutdatedCaches: true
      }
    }
  })
)
