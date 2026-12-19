import type MarkdownIt from 'markdown-it'
import container from 'markdown-it-container'

/**
 * 三档阅读模式容器：
 *  ::: quick 标题   —— 仅「速读」显示的要点卡片
 *  ::: deep 标题    —— 仅「深度」显示的延伸内容
 *  ::: keep         —— 三档都显示（例如关键图示）
 */
export function readingContainers(md: MarkdownIt) {
  const defs: Array<[string, string, string]> = [
    ['quick', 'fs-quick', '⚡ 速读要点'],
    ['deep', 'fs-deep', '🔭 深度延伸'],
    ['keep', 'fs-keep', '']
  ]
  for (const [name, cls, defaultTitle] of defs) {
    md.use(container, name, {
      render(tokens: any[], idx: number) {
        const token = tokens[idx]
        if (token.nesting === 1) {
          const info = token.info.trim().slice(name.length).trim()
          const title = info || defaultTitle
          const titleHtml = title
            ? `<p class="fs-block-title">${md.utils.escapeHtml(title)}</p>\n`
            : ''
          return `<div class="${cls} fs-block">\n${titleHtml}`
        }
        return `</div>\n`
      }
    })
  }
}

/** ```mermaid 代码块 → <MermaidChart>，客户端懒加载本地 mermaid 渲染 */
export function mermaidFence(md: MarkdownIt) {
  const fallback = md.renderer.rules.fence!
  md.renderer.rules.fence = (tokens, idx, options, env, self) => {
    const token = tokens[idx]
    if (token.info.trim() === 'mermaid') {
      const code = encodeURIComponent(token.content)
      return `<ClientOnly><MermaidChart code="${code}" /></ClientOnly>`
    }
    return fallback(tokens, idx, options, env, self)
  }
}
