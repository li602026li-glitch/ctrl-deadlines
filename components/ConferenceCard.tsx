import type { ClientConference } from '@/lib/shared'
import { tagLabel } from '@/lib/shared'
import { icsUrl } from '@/lib/site'
import Countdown from './Countdown'
import { useNow } from './useNow'

export function fmtLocal(iso: string): string {
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'short',
  }).format(new Date(iso))
}

export function fmtDateRange(start: string, end: string): string {
  const [sy, sm, sd] = start.split('-')
  const [, em, ed] = end.split('-')
  return sm === em ? `${sy}.${sm}.${sd} ~ ${em}.${ed}` : `${sy}.${sm}.${sd} ~ ${sy}.${em}.${ed}`
}

export default function ConferenceCard({ conf }: { conf: ClientConference }) {
  const now = useNow(60000)
  const nextType = conf.next?.type
  const isPassed = conf.status === 'passed'
  const days = conf.daysLeft

  return (
    <article className={`card ${isPassed ? 'passed' : days !== null && days < 7 ? 'urgent' : days !== null && days < 30 ? 'soon' : ''}`}>
      <header className="card-head">
        <div className="card-title">
          <span className="short-badge">{conf.short}</span>
          <div>
            <h3 className="card-name">
              {conf.name}
              {conf.name_zh && <span className="name-zh">（{conf.name_zh}）</span>}
            </h3>
            <div className="card-meta">
              {conf.series} · {conf.year}
              {conf.related && <span className="related-badge">相关领域</span>}
            </div>
          </div>
        </div>
      </header>

      <p className="card-location">
        {conf.country && !conf.location.includes(conf.country) ? `${conf.location} · ${conf.country}` : conf.location}
        {' · '}
        {fmtDateRange(conf.date_start, conf.date_end)}
      </p>

      <ul className="deadline-list">
        {conf.deadlines.map((dl) => {
          const isNext = dl.type === nextType
          const isPast = now !== null && new Date(dl.date).getTime() < now
          return (
            <li key={dl.type} className={isNext ? 'deadline-row main' : 'deadline-row'}>
              <span className="dl-label">{dl.label}</span>
              <span className="dl-time">
                {now === null ? '—' : fmtLocal(dl.date)}
                {dl.isAoE && '（AoE）'}
              </span>
              {isNext ? (
                <Countdown target={dl.date} className="dl-countdown" />
              ) : (
                isPast && <span className="passed-tag">已过</span>
              )}
            </li>
          )
        })}
      </ul>

      {conf.tags.length > 0 && (
        <div className="tags">
          {conf.tags.map((t) => (
            <span key={t} className="tag">
              {tagLabel(t)}
            </span>
          ))}
        </div>
      )}

      {conf.note && <p className="card-note">{conf.note}</p>}

      <footer className="card-links">
        <a href={conf.website} target="_blank" rel="noopener noreferrer">
          官网 ↗
        </a>
        {conf.cfp && (
          <a href={conf.cfp} target="_blank" rel="noopener noreferrer">
            CFP ↗
          </a>
        )}
        <a href={icsUrl(conf.id)} download className="ics-link">
          添加到日历
        </a>
      </footer>
    </article>
  )
}
