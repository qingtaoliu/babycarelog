import { createEmptyDraft, draftFromRecord, draftToRecord } from './draft'
import type { CareRecord } from '../types'

describe('draft helpers', () => {
  it('creates a minimal draft with sensible defaults', () => {
    const draft = createEmptyDraft('feeding')

    expect(draft).toMatchObject({
      type: 'feeding',
      operator: '妈妈',
      feedingMode: '母乳亲喂',
      poopStatus: '正常',
      color: '黄',
      side: '双侧',
    })
    expect(draft.timestamp).toContain('T')
  })

  it('maps existing records back into form drafts for every type', () => {
    const feeding: CareRecord = {
      id: 'feed-1',
      type: 'feeding',
      timestamp: new Date(2026, 2, 20, 8, 30).toISOString(),
      operator: '爸爸',
      feedingMode: '混合',
      amount: 120,
      duration: 18,
      note: '喝完就睡了',
    }

    const poop: CareRecord = {
      id: 'poop-1',
      type: 'poop',
      timestamp: new Date(2026, 2, 20, 9, 10).toISOString(),
      operator: '妈妈',
      poopStatus: '稀',
      color: '绿',
    }

    const pumping: CareRecord = {
      id: 'pump-1',
      type: 'pumping',
      timestamp: new Date(2026, 2, 20, 11, 0).toISOString(),
      operator: '妈妈',
      side: '左',
      amount: 90,
      duration: 15,
    }

    expect(draftFromRecord(feeding)).toMatchObject({
      type: 'feeding',
      operator: '爸爸',
      feedingMode: '混合',
      amount: '120',
      duration: '18',
      note: '喝完就睡了',
    })

    expect(draftFromRecord(poop)).toMatchObject({
      type: 'poop',
      poopStatus: '稀',
      color: '绿',
    })

    expect(draftFromRecord(pumping)).toMatchObject({
      type: 'pumping',
      side: '左',
      amount: '90',
      duration: '15',
    })
  })

  it('converts drafts back into typed records', () => {
    const poopRecord = draftToRecord({
      ...createEmptyDraft('poop'),
      timestamp: '2026-03-20T08:20',
      poopStatus: '多',
      color: '棕',
      note: '需要留意',
    })

    const pumpingRecord = draftToRecord({
      ...createEmptyDraft('pumping'),
      timestamp: '2026-03-20T10:45',
      side: '右',
      amount: '88',
      duration: '12',
    })

    expect(poopRecord).toMatchObject({
      type: 'poop',
      poopStatus: '多',
      color: '棕',
      note: '需要留意',
    })

    expect(pumpingRecord).toMatchObject({
      type: 'pumping',
      side: '右',
      amount: 88,
      duration: 12,
    })
  })
})
