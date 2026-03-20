export const RECORD_TYPES = ['feeding', 'poop', 'pumping'] as const
export type RecordType = (typeof RECORD_TYPES)[number]

export const OPERATORS = ['妈妈', '爸爸'] as const
export type Operator = (typeof OPERATORS)[number]

export const FEEDING_MODES = ['母乳亲喂', '瓶喂', '混合'] as const
export type FeedingMode = (typeof FEEDING_MODES)[number]

export const POOP_STATUSES = ['正常', '稀', '干', '多'] as const
export type PoopStatus = (typeof POOP_STATUSES)[number]

export const POOP_COLORS = ['黄', '绿', '棕', '其他'] as const
export type PoopColor = (typeof POOP_COLORS)[number]

export const PUMPING_SIDES = ['左', '右', '双侧'] as const
export type PumpingSide = (typeof PUMPING_SIDES)[number]

export interface Baby {
  id: string
  name: string
  birthDate?: string
}

export interface BaseRecord {
  id: string
  type: RecordType
  timestamp: string
  operator: Operator
  note?: string
}

export interface FeedingRecord extends BaseRecord {
  type: 'feeding'
  feedingMode: FeedingMode
  amount?: number
  duration?: number
}

export interface PoopRecord extends BaseRecord {
  type: 'poop'
  poopStatus: PoopStatus
  color?: PoopColor
}

export interface PumpingRecord extends BaseRecord {
  type: 'pumping'
  side: PumpingSide
  amount?: number
  duration?: number
}

export type CareRecord = FeedingRecord | PoopRecord | PumpingRecord

export interface TodaySummary {
  feeding: number
  poop: number
  pumping: number
}
