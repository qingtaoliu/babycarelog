import type { Baby, CareRecord, TodaySummary } from '../types'
import { isSameDay } from './time'

const RECORDS_KEY = 'babycarelog.records.v1'
const BABY_KEY = 'babycarelog.baby.v1'

export const DEFAULT_BABY: Baby = {
  id: 'baby-1',
  name: '熙熙',
}

function getStorage(): Storage | null {
  if (typeof window === 'undefined') {
    return null
  }

  return window.localStorage
}

function sortRecords(records: CareRecord[]): CareRecord[] {
  return [...records].sort(
    (left, right) => new Date(right.timestamp).getTime() - new Date(left.timestamp).getTime(),
  )
}

function isRecord(value: unknown): value is CareRecord {
  if (!value || typeof value !== 'object') {
    return false
  }

  const maybeRecord = value as Partial<CareRecord>
  return (
    typeof maybeRecord.id === 'string' &&
    typeof maybeRecord.type === 'string' &&
    typeof maybeRecord.timestamp === 'string' &&
    typeof maybeRecord.operator === 'string'
  )
}

export function loadBaby(storage: Storage | null = getStorage()): Baby {
  if (!storage) {
    return DEFAULT_BABY
  }

  const raw = storage.getItem(BABY_KEY)
  if (!raw) {
    storage.setItem(BABY_KEY, JSON.stringify(DEFAULT_BABY))
    return DEFAULT_BABY
  }

  try {
    const parsed = JSON.parse(raw) as Baby
    if (parsed?.id && parsed?.name) {
      return parsed
    }
  } catch {
    return DEFAULT_BABY
  }

  return DEFAULT_BABY
}

export function loadRecords(storage: Storage | null = getStorage()): CareRecord[] {
  if (!storage) {
    return []
  }

  const raw = storage.getItem(RECORDS_KEY)
  if (!raw) {
    return []
  }

  try {
    const parsed = JSON.parse(raw) as unknown[]
    if (!Array.isArray(parsed)) {
      return []
    }

    return sortRecords(parsed.filter(isRecord))
  } catch {
    return []
  }
}

export function saveRecords(records: CareRecord[], storage: Storage | null = getStorage()): CareRecord[] {
  const sorted = sortRecords(records)
  if (storage) {
    storage.setItem(RECORDS_KEY, JSON.stringify(sorted))
  }
  return sorted
}

export function upsertRecord(record: CareRecord, storage: Storage | null = getStorage()): CareRecord[] {
  const records = loadRecords(storage)
  const next = records.filter((item) => item.id !== record.id)
  next.push(record)
  return saveRecords(next, storage)
}

export function removeRecord(id: string, storage: Storage | null = getStorage()): CareRecord[] {
  return saveRecords(
    loadRecords(storage).filter((item) => item.id !== id),
    storage,
  )
}

export function getTodayRecords(records: CareRecord[], now: Date = new Date()): CareRecord[] {
  return records.filter((record) => isSameDay(new Date(record.timestamp), now))
}

export function getTodaySummary(records: CareRecord[], now: Date = new Date()): TodaySummary {
  const today = getTodayRecords(records, now)
  return today.reduce<TodaySummary>(
    (summary, record) => {
      summary[record.type] += 1
      return summary
    },
    { feeding: 0, poop: 0, pumping: 0 },
  )
}
