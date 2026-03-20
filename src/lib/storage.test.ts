import { getTodayRecords, getTodaySummary, loadRecords, saveRecords, upsertRecord } from './storage'
import type { CareRecord } from '../types'

function buildDate(year: number, month: number, day: number, hour: number, minute: number) {
  return new Date(year, month - 1, day, hour, minute).toISOString()
}

describe('storage helpers', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('sorts records descending and only counts today in summary', () => {
    const records: CareRecord[] = [
      {
        id: 'yesterday',
        type: 'pumping',
        timestamp: buildDate(2026, 3, 19, 21, 10),
        operator: '妈妈',
        side: '双侧',
        amount: 110,
      },
      {
        id: 'latest',
        type: 'feeding',
        timestamp: buildDate(2026, 3, 20, 9, 30),
        operator: '爸爸',
        feedingMode: '瓶喂',
      },
      {
        id: 'earlier',
        type: 'poop',
        timestamp: buildDate(2026, 3, 20, 7, 45),
        operator: '妈妈',
        poopStatus: '正常',
      },
    ]

    saveRecords(records)
    const loaded = loadRecords()
    const now = new Date(2026, 2, 20, 12, 0)

    expect(loaded.map((record) => record.id)).toEqual(['latest', 'earlier', 'yesterday'])
    expect(getTodayRecords(loaded, now).map((record) => record.id)).toEqual(['latest', 'earlier'])
    expect(getTodaySummary(loaded, now)).toEqual({ feeding: 1, poop: 1, pumping: 0 })
  })

  it('updates an existing record when upserting the same id', () => {
    upsertRecord({
      id: 'record-1',
      type: 'feeding',
      timestamp: buildDate(2026, 3, 20, 6, 20),
      operator: '妈妈',
      feedingMode: '母乳亲喂',
    })

    const updated = upsertRecord({
      id: 'record-1',
      type: 'feeding',
      timestamp: buildDate(2026, 3, 20, 8, 15),
      operator: '爸爸',
      feedingMode: '混合',
      amount: 90,
    })

    expect(updated).toHaveLength(1)
    expect(updated[0]).toMatchObject({
      id: 'record-1',
      operator: '爸爸',
      feedingMode: '混合',
      amount: 90,
    })
  })
})
