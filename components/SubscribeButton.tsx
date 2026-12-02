'use client'

import { useState } from 'react'
import { icsUrl } from '@/lib/site'

export default function SubscribeButton() {
  const [copied, setCopied] = useState(false)
  const fullUrl = typeof window !== 'undefined' ? `${window.location.origin}${icsUrl()}` : icsUrl()

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(fullUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <span className="subscribe-group">
      <button className="btn primary" onClick={copy}>
        {copied ? '✓ 链接已复制' : '订阅日历（iCal）'}
      </button>
      <a className="btn ghost" href={icsUrl()} download>
        下载 .ics
      </a>
    </span>
  )
}
