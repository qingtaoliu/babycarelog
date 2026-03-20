import type { CareRecord } from '../types'
import { getRecordMeta, getRecordSummary } from '../lib/records'
import { formatTime } from '../lib/time'

interface RecordCardProps {
  record: CareRecord
  onClick: (record: CareRecord) => void
}

export function RecordCard({ record, onClick }: RecordCardProps) {
  const meta = getRecordMeta(record.type)

  return (
    <button className="record-card" type="button" onClick={() => onClick(record)}>
      <div className="record-card__top">
        <div className="record-card__title-wrap">
          <span className="record-card__icon" aria-hidden="true">
            {meta.icon}
          </span>
          <div>
            <p className="record-card__title">{meta.label}</p>
            <p className="record-card__summary">{getRecordSummary(record)}</p>
          </div>
        </div>
        <time className="record-card__time">{formatTime(record.timestamp)}</time>
      </div>
      <div className="record-card__bottom">
        <span className="record-card__operator">{record.operator}记录</span>
        <span className="record-card__hint">点开可编辑</span>
      </div>
      {record.note ? <p className="record-card__note">{record.note}</p> : null}
    </button>
  )
}
