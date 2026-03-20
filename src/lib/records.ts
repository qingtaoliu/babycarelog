import type { CareRecord, RecordType } from '../types'

const typeMeta: Record<RecordType, { label: string; action: string; icon: string }> = {
  feeding: { label: '吃奶', action: '记吃奶', icon: '🍼' },
  poop: { label: '拉屎', action: '记拉屎', icon: '🧸' },
  pumping: { label: '吸奶', action: '记吸奶', icon: '🌼' },
}

export function getRecordMeta(type: RecordType) {
  return typeMeta[type]
}

export function getRecordSummary(record: CareRecord): string {
  switch (record.type) {
    case 'feeding': {
      const extras = [record.amount ? `${record.amount} ml` : '', record.duration ? `${record.duration} 分钟` : '']
        .filter(Boolean)
        .join(' · ')
      return [record.feedingMode, extras].filter(Boolean).join(' · ')
    }
    case 'poop':
      return [record.poopStatus, record.color ? `${record.color}色` : ''].filter(Boolean).join(' · ')
    case 'pumping': {
      const extras = [record.amount ? `${record.amount} ml` : '', record.duration ? `${record.duration} 分钟` : '']
        .filter(Boolean)
        .join(' · ')
      return [record.side, extras].filter(Boolean).join(' · ')
    }
  }
}
