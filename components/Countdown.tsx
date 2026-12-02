'use client'

import { useNow } from './useNow'

export default function Countdown({ target, className = '' }: { target: string; className?: string }) {
  const now = useNow(1000)
  const diff = new Date(target).getTime() - (now ?? 0)
  if (Number.isNaN(diff)) return null

  if (now === null) return <span className={`countdown ${className}`}>—</span>
  if (diff <= 0) return <span className={`countdown passed ${className}`}>已截止</span>

  const total = Math.floor(diff / 1000)
  const days = Math.floor(total / 86400)
  const hours = Math.floor((total % 86400) / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const seconds = total % 60
  const level = days < 7 ? 'urgent' : days < 30 ? 'soon' : 'ok'
  const pad = (n: number) => String(n).padStart(2, '0')

  return (
    <span className={`countdown ${level} ${className}`}>
      {days > 0 && (
        <>
          <b>{days}</b>天{' '}
        </>
      )}
      <b>{pad(hours)}</b>:<b>{pad(minutes)}</b>:<b>{pad(seconds)}</b>
    </span>
  )
}
