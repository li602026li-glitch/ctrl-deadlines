#!/usr/bin/env node
/**
 * 生成 ICS 日历文件：
 *   public/calendar.ics    — 全部会议（截稿事件 + 会期事件，含提前 7 天 / 2 天提醒）
 *   public/ics/<id>.ics    — 单个会议的日历文件
 * 由 predev / prebuild 自动执行。
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import yaml from 'js-yaml'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dataPath = path.join(root, 'data', 'conferences.yaml')
const publicDir = path.join(root, 'public')
const icsDir = path.join(publicDir, 'ics')

const DEADLINE_LABELS = { paper: '全文截稿', abstract: '摘要截稿', final: '终稿截止' }

const esc = (s = '') =>
  String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n')

/** ISO 字符串（可能仅日期或带偏移）→ UTC 的 ICS 格式 YYYYMMDDTHHMMSSZ */
function toUtc(iso) {
  const d = /^\d{4}-\d{2}-\d{2}$/.test(iso) ? new Date(`${iso}T23:59:00-12:00`) : new Date(iso)
  const pad = (n) => String(n).padStart(2, '0')
  return (
    `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}` +
    `T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`
  )
}

const stamp = () => {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`
}

/** "Hamburg, Germany" + country "Germany" → 只保留一份国家名 */
function fullLocation(conf) {
  if (conf.country && conf.location && !conf.location.includes(conf.country)) {
    return `${conf.location}, ${conf.country}`
  }
  return conf.location
}

function deadlineEvent(conf) {
  const lines = []
  for (const [type, raw] of [
    ['paper', conf.deadline],
    ['abstract', conf.abstract_deadline],
    ['final', conf.final_deadline],
  ]) {
    if (!raw) continue
    const dt = toUtc(raw)
    lines.push('BEGIN:VEVENT')
    lines.push(`UID:ctrl-deadlines-${conf.id}-${type}`)
    lines.push(`DTSTAMP:${stamp()}`)
    lines.push(`DTSTART:${dt}`)
    lines.push(`DTEND:${dt}`)
    lines.push(`SUMMARY:${esc(`【截稿】${conf.short} ${conf.year} ${DEADLINE_LABELS[type]}`)}`)
    lines.push(
      `DESCRIPTION:${esc(
        [
          conf.name,
          fullLocation(conf),
          `会期: ${conf.date_start} ~ ${conf.date_end}`,
          conf.website,
          '数据来源: CtrlDeadlines（以官网为准）',
        ].join('\\n')
      )}`
    )
    if (conf.website) lines.push(`URL:${esc(conf.website)}`)
    for (const [days, msg] of [
      [7, `【7 天提醒】${conf.short} ${conf.year} ${DEADLINE_LABELS[type]}`],
      [2, `【2 天提醒】${conf.short} ${conf.year} ${DEADLINE_LABELS[type]}`],
    ]) {
      lines.push('BEGIN:VALARM')
      lines.push('ACTION:DISPLAY')
      lines.push(`DESCRIPTION:${esc(msg)}`)
      lines.push(`TRIGGER:-P${days}D`)
      lines.push('END:VALARM')
    }
    lines.push('END:VEVENT')
  }
  return lines
}

function conferenceEvent(conf) {
  const toDate = (s) => s.replace(/-/g, '')
  const end = new Date(`${conf.date_end}T00:00:00Z`)
  end.setUTCDate(end.getUTCDate() + 1)
  const endStr = `${end.toISOString().slice(0, 10).replace(/-/g, '')}`
  return [
    'BEGIN:VEVENT',
    `UID:ctrl-deadlines-${conf.id}-conf`,
    `DTSTAMP:${stamp()}`,
    `DTSTART;VALUE=DATE:${toDate(conf.date_start)}`,
    `DTEND;VALUE=DATE:${endStr}`,
    `SUMMARY:${esc(`${conf.short} ${conf.year} · ${conf.name}`)}`,
    `DESCRIPTION:${esc([conf.name, fullLocation(conf), conf.website].join('\\n'))}`,
    `LOCATION:${esc(fullLocation(conf))}`,
    conf.website ? `URL:${esc(conf.website)}` : null,
    'END:VEVENT',
  ].filter(Boolean)
}

function buildCalendar(confs) {
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//CtrlDeadlines//控制会议截稿日历//ZH',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:CtrlDeadlines 控制会议截稿',
    'X-WR-TIMEZONE:UTC',
    ...confs.flatMap((c) => [...conferenceEvent(c), ...deadlineEvent(c)]),
    'END:VCALENDAR',
    '',
  ].join('\r\n')
}

function main() {
  const confs = yaml.load(fs.readFileSync(dataPath, 'utf8'), { schema: yaml.JSON_SCHEMA })
  fs.mkdirSync(icsDir, { recursive: true })
  fs.writeFileSync(path.join(publicDir, 'calendar.ics'), buildCalendar(confs))
  for (const c of confs) {
    fs.writeFileSync(path.join(icsDir, `${c.id}.ics`), buildCalendar([c]))
  }
  console.log(`✓ 已生成 calendar.ics 与 ${confs.length} 个单会议 ICS（public/）`)
}

main()
