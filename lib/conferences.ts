import fs from 'node:fs'
import path from 'node:path'
import yaml from 'js-yaml'
import type { Conference, ConferenceWithStatus, ClientConference, DeadlineItem, DeadlineType } from './shared'

const dataPath = path.join(process.cwd(), 'data', 'conferences.yaml')

const DEADLINE_LABELS: Record<DeadlineType, string> = {
  paper: '全文截稿',
  abstract: '摘要截稿',
  final: '终稿截止',
}

/** 支持 "YYYY-MM-DD"（视为该日 23:59 AoE）与完整 ISO 字符串（含时区偏移） */
export function parseDeadline(raw: string): { date: Date; isAoE: boolean } {
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    return { date: new Date(`${raw}T23:59:00-12:00`), isAoE: true }
  }
  const isAoE = /-12:00$/.test(raw)
  return { date: new Date(raw), isAoE }
}

function collectDeadlines(c: Conference): DeadlineItem[] {
  const items: { type: DeadlineType; raw?: string }[] = [
    { type: 'paper', raw: c.deadline },
    { type: 'abstract', raw: c.abstract_deadline },
    { type: 'final', raw: c.final_deadline },
  ]
  return items
    .filter((i): i is { type: DeadlineType; raw: string } => Boolean(i.raw))
    .map(({ type, raw }) => {
      const { date, isAoE } = parseDeadline(raw)
      return { type, raw, date, isAoE, label: DEADLINE_LABELS[type] }
    })
}

export function loadConferences(now: Date = new Date()): ConferenceWithStatus[] {
  // JSON_SCHEMA：避免 YAML 1.1 隐式类型（如把 2027-09-13 解析成 Date 对象）
  const raw = yaml.load(fs.readFileSync(dataPath, 'utf8'), { schema: yaml.JSON_SCHEMA }) as Conference[]
  const list = raw.map((c) => {
    const deadlines = collectDeadlines(c)
    const next =
      deadlines
        .filter((d) => d.date.getTime() > now.getTime())
        .sort((a, b) => a.date.getTime() - b.date.getTime())[0] ?? null
    return {
      ...c,
      deadlines,
      next,
      status: next ? 'upcoming' : 'passed',
      daysLeft: next ? Math.floor((next.date.getTime() - now.getTime()) / 86400000) : null,
    } as ConferenceWithStatus
  })

  const upcoming = list
    .filter((c) => c.status === 'upcoming')
    .sort((a, b) => a.next!.date.getTime() - b.next!.date.getTime())
  const passed = list
    .filter((c) => c.status === 'passed')
    .sort((a, b) => b.year - a.year || b.deadline.localeCompare(a.deadline))
  return [...upcoming, ...passed]
}

/** 供客户端组件使用：Date 序列化为 ISO 字符串 */
export function conferencesForClient(confs: ConferenceWithStatus[]): ClientConference[] {
  return JSON.parse(JSON.stringify(confs))
}
