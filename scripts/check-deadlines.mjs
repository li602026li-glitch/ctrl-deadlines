#!/usr/bin/env node
/**
 * 数据校验脚本：schema 校验 + 日期合理性 + 官网链接可达性 + 过期检测。
 * 用法：
 *   node scripts/check-deadlines.mjs                  # 文本报告
 *   node scripts/check-deadlines.mjs --format markdown  # markdown 报告（供 CI 生成 issue）
 *   node scripts/check-deadlines.mjs --no-links          # 跳过网络检查
 * 退出码：0 正常；1 有错误；2 仅有警告。
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import yaml from 'js-yaml'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dataPath = path.join(root, 'data', 'conferences.yaml')

const args = process.argv.slice(2)
const format = args.includes('--format') ? args[args.indexOf('--format') + 1] ?? 'text' : 'text'
const skipLinks = args.includes('--no-links')

const NOW = Date.now()
const DAY = 86400000
const YEAR_MS = 365 * DAY
const ALLOWED_TAGS = new Set([
  'mpc', 'nonlinear', 'linear', 'estimation', 'robotics', 'learning', 'networked',
  'optimization', 'process', 'motion', 'adaptive', 'intelligent', 'systems', 'cyber',
])
const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/

const errors = []
const warnings = []

function parseDeadline(raw) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return new Date(`${raw}T23:59:00-12:00`)
  return new Date(raw)
}

function checkConference(c, index) {
  const where = (msg) => `#${index + 1} ${c.id ?? '(无 id)'}: ${msg}`
  const add = (msg) => errors.push(where(msg))
  const warn = (msg) => warnings.push(where(msg))
  const before = errors.length

  if (!c || typeof c !== 'object') return add('条目不是对象')
  if (!c.id || !SLUG_RE.test(c.id)) add('id 缺失或格式非法（小写字母/数字/连字符）')
  if (!c.short) add('short 缺失')
  if (!c.name) add('name 缺失')
  if (!c.series) add('series 缺失')
  if (!Number.isInteger(c.year) || c.year < 2000 || c.year > 2035) add('year 非法')
  if (!c.location) add('location 缺失')
  for (const f of ['date_start', 'date_end']) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(c[f] ?? '')) add(`${f} 格式应为 YYYY-MM-DD`)
  }
  if (!c.website || !/^https?:\/\//.test(c.website)) add('website 缺失或非 http(s) 链接')
  if (c.cfp && !/^https?:\/\//.test(c.cfp)) add('cfp 链接格式非法')
  if (!c.deadline) add('deadline 缺失')
  if (!Array.isArray(c.tags)) {
    add('tags 应为数组')
  } else {
    for (const t of c.tags) {
      if (!ALLOWED_TAGS.has(t)) warn(`tag "${t}" 不在推荐词汇表中（见文件头注释）`)
    }
  }

  if (errors.length > before) return

  const start = new Date(`${c.date_start}T00:00:00Z`).getTime()
  const end = new Date(`${c.date_end}T00:00:00Z`).getTime()
  if (start > end) warn('会期开始日期晚于结束日期')
  if (Math.abs(start - new Date(`${c.year}-06-01T00:00:00Z`).getTime()) > YEAR_MS) {
    warn(`year=${c.year} 与 date_start 年份不一致`)
  }

  for (const [field, label] of [
    ['deadline', '全文截稿'],
    ['abstract_deadline', '摘要截稿'],
    ['final_deadline', '终稿截止'],
  ]) {
    const raw = c[field]
    if (!raw) continue
    const d = parseDeadline(raw)
    if (Number.isNaN(d.getTime())) {
      add(`${field} 无法解析为日期（支持 YYYY-MM-DD 或 ISO 8601 含偏移）`)
      continue
    }
    if (d.getTime() < new Date('2000-01-01').getTime()) add(`${field} 日期异常（早于 2000 年）`)
    if (d.getTime() > NOW + 3 * YEAR_MS) warn(`${label}（${raw}）距现在超过 3 年，请确认`)
    if (d.getTime() < NOW - 2 * YEAR_MS) warn(`${label}（${raw}）已过去超过 2 年，建议更新为下一届`)
    if (d.getTime() > end) warn(`${label} 晚于会议结束日期（${c.date_end}），请确认`)
  }
}

function checkSeries(confs) {
  const bySeries = new Map()
  for (const c of confs) {
    if (!c.series) continue
    if (!bySeries.has(c.series)) bySeries.set(c.series, [])
    bySeries.get(c.series).push(c)
  }
  for (const [series, list] of bySeries) {
    const latestYear = Math.max(...list.map((c) => c.year))
    const hasFuture = list.some((c) =>
      [c.deadline, c.abstract_deadline, c.final_deadline].some(
        (raw) => raw && parseDeadline(raw).getTime() > NOW
      )
    )
    // 仅当该系列最新一届是今年或更早（数据可能停留在上一个周期）才提示补充下一届
    if (!hasFuture && latestYear <= new Date().getUTCFullYear()) {
      warnings.push(`系列 "${series}"：最新条目 ${latestYear} 年，没有未来的 deadline，建议添加下一届`)
    }
  }
}

async function checkLinks(confs) {
  const results = []
  const queue = [...confs]
  const workers = Array.from({ length: 5 }, async () => {
    while (queue.length) {
      const c = queue.shift()
      try {
        const res = await fetch(c.website, {
          method: 'GET',
          redirect: 'follow',
          signal: AbortSignal.timeout(15000),
          headers: { 'user-agent': 'CtrlDeadlines-Bot/1.0 (+https://github.com)' },
        })
        results.push({ conf: c, status: res.status })
      } catch {
        results.push({ conf: c, status: 0 })
      }
    }
  })
  await Promise.all(workers)
  for (const { conf, status } of results) {
    if (status === 0) warnings.push(`${conf.id}: 官网不可达（${conf.website}）`)
    else if (status >= 400) warnings.push(`${conf.id}: 官网返回 HTTP ${status}（${conf.website}）`)
  }
}

function tableRow(c) {
  const nextRaw =
    [c.deadline, c.abstract_deadline, c.final_deadline]
      .filter(Boolean)
      .map((r) => parseDeadline(r))
      .filter((d) => d.getTime() > NOW)
      .sort((a, b) => a - b)[0]
  const status = nextRaw
    ? `⏳ ${Math.ceil((nextRaw.getTime() - NOW) / DAY)} 天`
    : '✅ 已截稿'
  return { id: c.id, year: c.year, status }
}

function renderTable(confs) {
  const rows = confs.map(tableRow)
  const idW = Math.max(8, ...rows.map((r) => r.id.length))
  const head = `${'会议'.padEnd(idW)}  年份  状态`
  const body = rows
    .map((r) => `${r.id.padEnd(idW)}  ${String(r.year).padEnd(5)} ${r.status}`)
    .join('\n')
  return `${head}\n${'-'.repeat(head.length)}\n${body}`
}

function renderMarkdown(confs) {
  const rows = confs.map(tableRow)
  const lines = ['| 会议 | 年份 | 状态 |', '| --- | --- | --- |']
  for (const r of rows) lines.push(`| ${r.id} | ${r.year} | ${r.status} |`)
  return lines.join('\n')
}

function main() {
  let confs
  try {
    confs = yaml.load(fs.readFileSync(dataPath, 'utf8'), { schema: yaml.JSON_SCHEMA })
  } catch (e) {
    console.error(`❌ YAML 解析失败: ${e.message}`)
    process.exit(1)
  }
  if (!Array.isArray(confs)) {
    console.error('❌ data/conferences.yaml 顶层应为数组')
    process.exit(1)
  }

  const ids = new Set()
  confs.forEach((c, i) => {
    if (c?.id && ids.has(c.id)) errors.push(`id 重复: ${c.id}`)
    if (c?.id) ids.add(c.id)
    checkConference(c, i)
  })
  if (errors.length === 0) checkSeries(confs)

  const run = (async () => {
    if (!skipLinks && errors.length === 0) {
      console.log(`· 检查 ${confs.length} 个官网链接…`)
      await checkLinks(confs)
    }
    console.log('')
    console.log(format === 'markdown' ? renderMarkdown(confs) : renderTable(confs))
    console.log('')
    if (errors.length) {
      console.log(`❌ 错误 ${errors.length} 条：`)
      errors.forEach((e) => console.log(`  - ${e}`))
    }
    if (warnings.length) {
      console.log(`⚠️  警告 ${warnings.length} 条：`)
      warnings.forEach((w) => console.log(`  - ${w}`))
    }
    if (!errors.length && !warnings.length) console.log('✓ 数据全部正常')
    process.exit(errors.length ? 1 : warnings.length ? 2 : 0)
  })()
  return run
}

main()
