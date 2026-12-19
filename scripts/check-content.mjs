import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'

const stage1 = process.argv.includes('--stage1')
const DOCS = path.resolve('docs')
const SECTIONS = ['speak', 'humor', 'listen', 'think', 'stance']

const errors = []
const warnings = []

/** 统计正文有效中文字符与英文字母数字数（排除 Markdown 符号与 Mermaid 代码） */
function countChars(md) {
  const clean = md
    .replace(/```[\s\S]*?```/g, '')
    .replace(/^:::.*$/gm, '')
    .replace(/[#>*`_\-\[\]()|!]/g, '')
    .replace(/\s+/g, '')
  return clean.length
}

function extractBlock(content, name) {
  const re = new RegExp(`:::\\s*${name}[^\\n]*\\n([\\s\\S]*?)\\n:::`, 'g')
  let out = ''
  let m
  while ((m = re.exec(content))) out += '\n' + m[1]
  return out
}

const quizIds = new Set()
let totalArticles = 0
let totalQuizzes = 0
let totalSubtext = 0
let totalRewrite = 0

for (const sec of SECTIONS) {
  const dir = path.join(DOCS, sec)
  if (!fs.existsSync(dir)) {
    errors.push(`缺少板块目录：docs/${sec}`)
    continue
  }
  const files = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.md') && f !== 'index.md')
    .sort()

  const minArticles = stage1 ? 2 : 15
  if (files.length < minArticles) {
    errors.push(`板块 ${sec} 文章数不足：当前 ${files.length}，至少需要 ${minArticles}`)
  }

  for (const f of files) {
    totalArticles++
    const rel = `docs/${sec}/${f}`
    const raw = fs.readFileSync(path.join(dir, f), 'utf-8')
    const { data: fm, content } = matter(raw)

    for (const field of ['title', 'description', 'section', 'order', 'readingTime', 'audience', 'scenes', 'exercises']) {
      if (fm[field] == null) errors.push(`${rel}: frontmatter 缺少字段 ${field}`)
    }
    if (fm.section && fm.section !== sec) {
      errors.push(`${rel}: section (${fm.section}) 与目录 (${sec}) 不一致`)
    }

    const quick = extractBlock(content, 'quick')
    const deep = extractBlock(content, 'deep')
    const stdBody = content
      .replace(/:::\s*quick[^\n]*\n[\s\S]*?\n:::/g, '')
      .replace(/:::\s*deep[^\n]*\n[\s\S]*?\n:::/g, '')

    const qLen = countChars(quick)
    const sLen = countChars(stdBody)
    const dLen = countChars(deep)
    const totalLen = qLen + sLen + dLen

    if (!quick.trim()) errors.push(`${rel}: 缺少 ::: quick 速读要点块`)
    if (!deep.trim()) errors.push(`${rel}: 缺少 ::: deep 深度延伸块`)
    if (qLen < 450) errors.push(`${rel}: 速读块过短（${qLen} 字，建议 ≥ 500 字）`)
    if (sLen < 1400) errors.push(`${rel}: 标准正文过短（${sLen} 字，建议 ≥ 1500 字）`)
    if (totalLen < 2800) errors.push(`${rel}: 含深度延伸总字数偏少（${totalLen} 字，建议 ≥ 3000 字）`)
    if (!/```mermaid/.test(content) && !/\$\$[\s\S]*?\$\$|\$[^$\n]+\$/.test(content)) {
      warnings.push(`${rel}: 未包含 Mermaid 图或 KaTeX 公式`)
    }

    if (Array.isArray(fm.exercises)) {
      let artQuiz = 0
      for (const ex of fm.exercises) {
        if (ex.type === 'quiz') {
          artQuiz++
          totalQuizzes++
          if (!ex.id) errors.push(`${rel}: quiz 缺少 id`)
          else if (quizIds.has(ex.id)) errors.push(`${rel}: quiz id 重复 (${ex.id})`)
          else quizIds.add(ex.id)

          if (!Array.isArray(ex.options) || ex.options.length < 3) {
            errors.push(`${rel} (${ex.id}): 选项少于 3 个`)
          } else if (typeof ex.answer !== 'number' || ex.answer < 0 || ex.answer >= ex.options.length) {
            errors.push(`${rel} (${ex.id}): answer 下标越界 (${ex.answer})`)
          }
          if (!ex.explain) errors.push(`${rel} (${ex.id}): 缺少 explain 解析`)
        } else if (ex.type === 'subtext') {
          totalSubtext++
          if (!Array.isArray(ex.items) || !ex.items.length) errors.push(`${rel}: subtext 缺少 items`)
        } else if (ex.type === 'rewrite') {
          totalRewrite++
          if (!ex.id || !ex.bad || !ex.reference) errors.push(`${rel}: rewrite 字段不完整`)
        } else {
          errors.push(`${rel}: 未知练习类型 ${ex.type}`)
        }
      }
      if (artQuiz < 2) errors.push(`${rel}: quiz 数量过少（${artQuiz}，至少 2 题）`)
    }
  }
}

// 统计补充题库、金句库、谬误找茬
function countMatches(file, re) {
  if (!fs.existsSync(file)) return 0
  const txt = fs.readFileSync(file, 'utf-8')
  return (txt.match(re) || []).length
}

const bankQuestions = countMatches(path.join(DOCS, 'data/questions.ts'), /type:\s*'quiz'/g)
const quoteCards = countMatches(path.join(DOCS, 'data/quotes.ts'), /id:\s*'q\d+'/g)
const fallacyCases = countMatches(path.join(DOCS, 'data/fallacies.ts'), /id:\s*'f\d+'/g)
const assessments = countMatches(path.join(DOCS, 'data/assessments.ts'), /dimensions:\s*\[/g)

const allQuizCount = totalQuizzes + bankQuestions
if (!stage1) {
  if (allQuizCount < 200) errors.push(`题库总数不足：当前 ${allQuizCount}，至少需要 200`)
  if (quoteCards < 100) errors.push(`金句案例卡不足：当前 ${quoteCards}，至少需要 100`)
  if (fallacyCases < 30) errors.push(`谬误找茬关卡不足：当前 ${fallacyCases}，至少需要 30`)
  if (assessments < 5) errors.push(`自测量表不足：当前 ${assessments}，至少需要 5`)
}

console.log('=== 内容校验报告 ===')
console.log(`模式：${stage1 ? '阶段①样板校验' : '全量校验'}`)
console.log(`文章数：${totalArticles}`)
console.log(`测验题：${totalQuizzes}（文章内）+ ${bankQuestions}（补充题库）= ${allQuizCount}`)
console.log(`潜台词翻卡组：${totalSubtext} | 对话改写题：${totalRewrite}`)
console.log(`金句案例卡：${quoteCards} | 谬误找茬：${fallacyCases} | 自测量表：${assessments}`)

if (warnings.length) {
  console.log(`\n⚠️ 提醒（${warnings.length}）：`)
  for (const w of warnings) console.log('  - ' + w)
}

if (errors.length) {
  console.error(`\n❌ 发现 ${errors.length} 个问题：`)
  for (const e of errors) console.error('  - ' + e)
  process.exit(1)
} else {
  console.log('\n✅ 全部通过！')
}
