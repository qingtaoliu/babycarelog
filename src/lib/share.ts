import type { Baby, CareRecord, TodaySummary } from '../types'
import { getRecordMeta, getRecordSummary } from './records'
import { formatHeaderDate, formatTime } from './time'

export function buildTodayShareText(
  baby: Baby,
  records: CareRecord[],
  summary: TodaySummary,
  now: Date = new Date(),
) {
  const header = `${baby.name} ${formatHeaderDate(now)} 护理记录`
  const summaryLine = `今日汇总：吃奶 ${summary.feeding} 次，拉屎 ${summary.poop} 次，吸奶 ${summary.pumping} 次`

  if (records.length === 0) {
    return `${header}\n${summaryLine}\n\n今天还没有新增记录。`
  }

  const details = records
    .map((record) => {
      const meta = getRecordMeta(record.type)
      return `- ${formatTime(record.timestamp)} ${meta.label}｜${getRecordSummary(record)}｜${record.operator}`
    })
    .join('\n')

  return `${header}\n${summaryLine}\n\n详细记录：\n${details}`
}

async function copyToClipboard(text: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text)
    return
  }

  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.setAttribute('readonly', 'true')
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.select()
  document.execCommand('copy')
  document.body.removeChild(textarea)
}

export async function shareTodayText(title: string, text: string): Promise<'shared' | 'copied'> {
  if (navigator.share) {
    await navigator.share({ title, text })
    return 'shared'
  }

  await copyToClipboard(text)
  return 'copied'
}
