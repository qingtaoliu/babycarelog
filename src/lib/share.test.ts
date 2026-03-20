import { buildTodayShareText } from './share'
import type { Baby, CareRecord } from '../types'

describe('share helpers', () => {
  const baby: Baby = {
    id: 'baby-1',
    name: '熙熙',
  }

  it('builds a readable text report for sharing', () => {
    const records: CareRecord[] = [
      {
        id: 'feed-1',
        type: 'feeding',
        timestamp: new Date(2026, 2, 20, 8, 15).toISOString(),
        operator: '妈妈',
        feedingMode: '瓶喂',
        amount: 120,
      },
      {
        id: 'poop-1',
        type: 'poop',
        timestamp: new Date(2026, 2, 20, 10, 5).toISOString(),
        operator: '爸爸',
        poopStatus: '正常',
        color: '黄',
      },
    ]

    const text = buildTodayShareText(
      baby,
      records,
      { feeding: 1, poop: 1, pumping: 0 },
      new Date(2026, 2, 20, 12, 0),
    )

    expect(text).toContain('熙熙 3月20日星期五 护理记录')
    expect(text).toContain('今日汇总：吃奶 1 次，拉屎 1 次，吸奶 0 次')
    expect(text).toContain('08:15 吃奶｜瓶喂 · 120 ml｜妈妈')
    expect(text).toContain('10:05 拉屎｜正常 · 黄色｜爸爸')
  })

  it('handles empty days gracefully', () => {
    const text = buildTodayShareText(
      baby,
      [],
      { feeding: 0, poop: 0, pumping: 0 },
      new Date(2026, 2, 20, 12, 0),
    )

    expect(text).toContain('今天还没有新增记录。')
  })
})
