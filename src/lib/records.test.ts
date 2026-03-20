import { getRecordMeta, getRecordSummary } from './records'
import type { CareRecord } from '../types'

describe('record presentation helpers', () => {
  it('returns stable meta for each record type', () => {
    expect(getRecordMeta('feeding')).toMatchObject({ label: '吃奶', action: '记吃奶' })
    expect(getRecordMeta('poop')).toMatchObject({ label: '拉屎', action: '记拉屎' })
    expect(getRecordMeta('pumping')).toMatchObject({ label: '吸奶', action: '记吸奶' })
  })

  it('builds readable summaries for poop and pumping records', () => {
    const poop: CareRecord = {
      id: 'poop-2',
      type: 'poop',
      timestamp: new Date().toISOString(),
      operator: '爸爸',
      poopStatus: '正常',
      color: '黄',
    }

    const pumping: CareRecord = {
      id: 'pump-2',
      type: 'pumping',
      timestamp: new Date().toISOString(),
      operator: '妈妈',
      side: '双侧',
      amount: 150,
      duration: 20,
    }

    expect(getRecordSummary(poop)).toBe('正常 · 黄色')
    expect(getRecordSummary(pumping)).toBe('双侧 · 150 ml · 20 分钟')
  })
})
