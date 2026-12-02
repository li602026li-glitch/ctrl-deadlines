// 客户端可安全引用的纯类型与常量（不含任何 Node 依赖）

export type DeadlineType = 'paper' | 'abstract' | 'final'

export interface Conference {
  id: string
  short: string
  name: string
  name_zh?: string
  series: string
  year: number
  location: string
  country?: string
  date_start: string
  date_end: string
  deadline: string
  abstract_deadline?: string
  final_deadline?: string
  website: string
  cfp?: string
  tags: string[]
  note?: string
  related?: boolean
}

export interface DeadlineItem {
  type: DeadlineType
  label: string
  raw: string
  date: Date
  isAoE: boolean
}

export interface ConferenceWithStatus extends Conference {
  deadlines: DeadlineItem[]
  /** 最近的未来 deadline（没有则为 null） */
  next: DeadlineItem | null
  status: 'upcoming' | 'passed'
  /** 距最近 deadline 的天数（向下取整），无则 null */
  daysLeft: number | null
}

export type ClientDeadline = Omit<DeadlineItem, 'date'> & { date: string }
export type ClientConference = Omit<ConferenceWithStatus, 'deadlines' | 'next'> & {
  deadlines: ClientDeadline[]
  next: ClientDeadline | null
}

export const TAG_LABELS: Record<string, string> = {
  mpc: '模型预测控制',
  nonlinear: '非线性控制',
  linear: '线性系统',
  estimation: '估计与滤波',
  robotics: '机器人',
  learning: '机器学习',
  networked: '网络化系统',
  optimization: '优化',
  process: '过程控制',
  motion: '运动控制',
  adaptive: '自适应控制',
  intelligent: '智能控制',
  systems: '系统理论',
  cyber: '信息物理系统',
}

export function tagLabel(tag: string): string {
  return TAG_LABELS[tag] ?? tag
}
