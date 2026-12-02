'use client'

import { useMemo, useState } from 'react'
import type { ClientConference } from '@/lib/shared'
import { tagLabel } from '@/lib/shared'
import ConferenceCard from './ConferenceCard'

export default function ConferenceExplorer({ conferences }: { conferences: ClientConference[] }) {
  const [tab, setTab] = useState<'upcoming' | 'passed'>('upcoming')
  const [query, setQuery] = useState('')
  const [year, setYear] = useState<number | null>(null)
  const [activeTags, setActiveTags] = useState<Set<string>>(new Set())
  const [coreOnly, setCoreOnly] = useState(false)

  const upcoming = useMemo(() => conferences.filter((c) => c.status === 'upcoming'), [conferences])
  const passed = useMemo(() => conferences.filter((c) => c.status === 'passed'), [conferences])

  const years = useMemo(
    () => Array.from(new Set(upcoming.map((c) => c.year))).sort((a, b) => a - b),
    [upcoming]
  )
  const allTags = useMemo(() => {
    const counts = new Map<string, number>()
    upcoming.forEach((c) => c.tags.forEach((t) => counts.set(t, (counts.get(t) ?? 0) + 1)))
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1])
  }, [upcoming])

  const matches = (c: ClientConference) => {
    if (year !== null && c.year !== year) return false
    if (coreOnly && c.related) return false
    if (activeTags.size > 0 && !c.tags.some((t) => activeTags.has(t))) return false
    if (query.trim()) {
      const q = query.trim().toLowerCase()
      const haystack = [c.name, c.name_zh, c.short, c.series, c.location, c.country, ...c.tags.map(tagLabel)]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      if (!haystack.includes(q)) return false
    }
    return true
  }

  const toggleTag = (t: string) => {
    setActiveTags((prev) => {
      const next = new Set(prev)
      if (next.has(t)) next.delete(t)
      else next.add(t)
      return next
    })
  }

  const list = (tab === 'upcoming' ? upcoming : passed).filter(matches)

  return (
    <section className="explorer">
      <div className="toolbar">
        <div className="tabs" role="tablist">
          <button
            className={tab === 'upcoming' ? 'tab active' : 'tab'}
            onClick={() => setTab('upcoming')}
          >
            即将截稿 <span className="tab-count">{upcoming.length}</span>
          </button>
          <button
            className={tab === 'passed' ? 'tab active' : 'tab'}
            onClick={() => setTab('passed')}
          >
            已截稿 <span className="tab-count">{passed.length}</span>
          </button>
        </div>

        <input
          className="search"
          type="search"
          placeholder="搜索会议名 / 缩写 / 地点…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {tab === 'upcoming' && (
        <div className="filters">
          <div className="chip-group">
            <button className={year === null ? 'chip active' : 'chip'} onClick={() => setYear(null)}>
              全部年份
            </button>
            {years.map((y) => (
              <button key={y} className={year === y ? 'chip active' : 'chip'} onClick={() => setYear(year === y ? null : y)}>
                {y}
              </button>
            ))}
          </div>
          <div className="chip-group">
            {allTags.map(([t, n]) => (
              <button key={t} className={activeTags.has(t) ? 'chip active' : 'chip'} onClick={() => toggleTag(t)}>
                {tagLabel(t)} · {n}
              </button>
            ))}
          </div>
          <label className="core-toggle">
            <input type="checkbox" checked={coreOnly} onChange={(e) => setCoreOnly(e.target.checked)} />
            仅看核心控制
          </label>
        </div>
      )}

      {list.length === 0 ? (
        <p className="empty">没有匹配的会议。试试清除筛选条件，或去 GitHub 贡献数据。</p>
      ) : (
        <div className="grid">
          {list.map((c) => (
            <ConferenceCard key={c.id} conf={c} />
          ))}
        </div>
      )}
    </section>
  )
}
