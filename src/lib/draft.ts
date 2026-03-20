import type {
  CareRecord,
  FeedingMode,
  Operator,
  PoopColor,
  PoopStatus,
  PumpingSide,
  RecordType,
} from '../types'
import { formatDateTimeInputValue } from './time'

export interface RecordDraft {
  type: RecordType
  timestamp: string
  operator: Operator
  note: string
  feedingMode: FeedingMode
  amount: string
  duration: string
  poopStatus: PoopStatus
  color: PoopColor
  side: PumpingSide
}

function createId() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }

  return `record-${Date.now()}`
}

export function createEmptyDraft(type: RecordType = 'feeding'): RecordDraft {
  return {
    type,
    timestamp: formatDateTimeInputValue(new Date()),
    operator: '妈妈',
    note: '',
    feedingMode: '母乳亲喂',
    amount: '',
    duration: '',
    poopStatus: '正常',
    color: '黄',
    side: '双侧',
  }
}

export function draftFromRecord(record: CareRecord): RecordDraft {
  if (record.type === 'feeding') {
    return {
      type: record.type,
      timestamp: formatDateTimeInputValue(new Date(record.timestamp)),
      operator: record.operator,
      note: record.note ?? '',
      feedingMode: record.feedingMode,
      amount: record.amount ? `${record.amount}` : '',
      duration: record.duration ? `${record.duration}` : '',
      poopStatus: '正常',
      color: '黄',
      side: '双侧',
    }
  }

  if (record.type === 'poop') {
    return {
      type: record.type,
      timestamp: formatDateTimeInputValue(new Date(record.timestamp)),
      operator: record.operator,
      note: record.note ?? '',
      feedingMode: '母乳亲喂',
      amount: '',
      duration: '',
      poopStatus: record.poopStatus,
      color: record.color ?? '黄',
      side: '双侧',
    }
  }

  return {
    type: record.type,
    timestamp: formatDateTimeInputValue(new Date(record.timestamp)),
    operator: record.operator,
    note: record.note ?? '',
    feedingMode: '母乳亲喂',
    amount: record.amount ? `${record.amount}` : '',
    duration: record.duration ? `${record.duration}` : '',
    poopStatus: '正常',
    color: '黄',
    side: record.side,
  }
}

function parseNumber(value: string): number | undefined {
  if (!value.trim()) {
    return undefined
  }

  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : undefined
}

export function draftToRecord(draft: RecordDraft, existingId?: string): CareRecord {
  const shared = {
    id: existingId ?? createId(),
    timestamp: new Date(draft.timestamp).toISOString(),
    operator: draft.operator,
    note: draft.note.trim() || undefined,
  }

  if (draft.type === 'feeding') {
    return {
      ...shared,
      type: 'feeding',
      feedingMode: draft.feedingMode,
      amount: parseNumber(draft.amount),
      duration: parseNumber(draft.duration),
    }
  }

  if (draft.type === 'poop') {
    return {
      ...shared,
      type: 'poop',
      poopStatus: draft.poopStatus,
      color: draft.color,
    }
  }

  return {
    ...shared,
    type: 'pumping',
    side: draft.side,
    amount: parseNumber(draft.amount),
    duration: parseNumber(draft.duration),
  }
}
