import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'CtrlDeadlines · 控制会议截稿日历',
  description:
    '控制理论与控制工程领域会议截稿时间聚合站：秒级倒计时、iCal 日历订阅、社区开源维护。收录 CDC / ACC / ECC / CCC / IFAC 等控制领域会议。',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  )
}
