'use client'

import { useEffect, useState } from 'react'

/** 挂载后开始计时，保证 SSR 与客户端首帧一致（返回 null 表示尚未挂载） */
export function useNow(intervalMs = 1000): number | null {
  const [now, setNow] = useState<number | null>(null)

  useEffect(() => {
    setNow(Date.now())
    const timer = setInterval(() => setNow(Date.now()), intervalMs)
    return () => clearInterval(timer)
  }, [intervalMs])

  return now
}
