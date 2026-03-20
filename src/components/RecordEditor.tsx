import type { ReactNode } from 'react'
import { FEEDING_MODES, OPERATORS, POOP_COLORS, POOP_STATUSES, PUMPING_SIDES, RECORD_TYPES } from '../types'
import type { RecordType } from '../types'
import { getRecordMeta } from '../lib/records'
import type { RecordDraft } from '../lib/draft'

interface RecordEditorProps {
  draft: RecordDraft
  mode: 'create' | 'edit'
  onChange: (draft: RecordDraft) => void
  onClose: () => void
  onSubmit: () => void
  onDelete?: () => void
}

interface PillGroupProps<T extends string> {
  label: string
  value: T
  options: readonly T[]
  onChange: (value: T) => void
}

function PillGroup<T extends string>({ label, value, options, onChange }: PillGroupProps<T>) {
  return (
    <div className="pill-group">
      <span className="field-label">{label}</span>
      <div className="pill-row" role="group" aria-label={label}>
        {options.map((option) => (
          <button
            key={option}
            className={`pill ${value === option ? 'pill--active' : ''}`}
            type="button"
            aria-pressed={value === option}
            onClick={() => onChange(option)}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      {children}
    </label>
  )
}

export function RecordEditor({
  draft,
  mode,
  onChange,
  onClose,
  onSubmit,
  onDelete,
}: RecordEditorProps) {
  const activeMeta = getRecordMeta(draft.type)

  const updateType = (type: RecordType) => {
    onChange({
      ...draft,
      type,
    })
  }

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div
        className="record-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="record-editor-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="record-sheet__grabber" aria-hidden="true" />
        <div className="record-sheet__header">
          <div>
            <p className="eyebrow">{mode === 'create' ? '新增记录' : '编辑记录'}</p>
            <h2 id="record-editor-title">
              {activeMeta.icon} {activeMeta.label}
            </h2>
          </div>
          <button className="ghost-button" type="button" onClick={onClose}>
            关闭
          </button>
        </div>

        <div className="type-switcher" role="tablist" aria-label="记录类型">
          {RECORD_TYPES.map((type) => {
            const meta = getRecordMeta(type)
            return (
              <button
                key={type}
                className={`type-chip ${draft.type === type ? 'type-chip--active' : ''}`}
                type="button"
                role="tab"
                aria-selected={draft.type === type}
                onClick={() => updateType(type)}
              >
                <span aria-hidden="true">{meta.icon}</span>
                {meta.label}
              </button>
            )
          })}
        </div>

        <div className="editor-fields">
          <Field label="时间">
            <input
              type="datetime-local"
              value={draft.timestamp}
              onChange={(event) => onChange({ ...draft, timestamp: event.target.value })}
            />
          </Field>

          <PillGroup
            label="记录人"
            value={draft.operator}
            options={OPERATORS}
            onChange={(operator) => onChange({ ...draft, operator })}
          />

          {draft.type === 'feeding' ? (
            <>
              <PillGroup
                label="吃奶方式"
                value={draft.feedingMode}
                options={FEEDING_MODES}
                onChange={(feedingMode) => onChange({ ...draft, feedingMode })}
              />
              <details className="optional-panel">
                <summary>补充信息（可选）</summary>
                <div className="optional-grid">
                  <Field label="奶量（ml）">
                    <input
                      type="number"
                      min="0"
                      inputMode="numeric"
                      value={draft.amount}
                      onChange={(event) => onChange({ ...draft, amount: event.target.value })}
                    />
                  </Field>
                  <Field label="时长（分钟）">
                    <input
                      type="number"
                      min="0"
                      inputMode="numeric"
                      value={draft.duration}
                      onChange={(event) => onChange({ ...draft, duration: event.target.value })}
                    />
                  </Field>
                </div>
              </details>
            </>
          ) : null}

          {draft.type === 'poop' ? (
            <>
              <PillGroup
                label="便便状态"
                value={draft.poopStatus}
                options={POOP_STATUSES}
                onChange={(poopStatus) => onChange({ ...draft, poopStatus })}
              />
              <details className="optional-panel">
                <summary>补充信息（可选）</summary>
                <PillGroup
                  label="颜色"
                  value={draft.color}
                  options={POOP_COLORS}
                  onChange={(color) => onChange({ ...draft, color })}
                />
              </details>
            </>
          ) : null}

          {draft.type === 'pumping' ? (
            <>
              <PillGroup
                label="吸奶侧别"
                value={draft.side}
                options={PUMPING_SIDES}
                onChange={(side) => onChange({ ...draft, side })}
              />
              <details className="optional-panel">
                <summary>补充信息（可选）</summary>
                <div className="optional-grid">
                  <Field label="奶量（ml）">
                    <input
                      type="number"
                      min="0"
                      inputMode="numeric"
                      value={draft.amount}
                      onChange={(event) => onChange({ ...draft, amount: event.target.value })}
                    />
                  </Field>
                  <Field label="时长（分钟）">
                    <input
                      type="number"
                      min="0"
                      inputMode="numeric"
                      value={draft.duration}
                      onChange={(event) => onChange({ ...draft, duration: event.target.value })}
                    />
                  </Field>
                </div>
              </details>
            </>
          ) : null}

          <Field label="备注">
            <textarea
              rows={3}
              placeholder="比如吐奶、有点闹、刚睡着"
              value={draft.note}
              onChange={(event) => onChange({ ...draft, note: event.target.value })}
            />
          </Field>
        </div>

        <div className="record-sheet__actions">
          {mode === 'edit' && onDelete ? (
            <button className="danger-button" type="button" onClick={onDelete}>
              删除记录
            </button>
          ) : (
            <span className="sheet-tip">默认保存到今天列表，另一端会同步看到。</span>
          )}
          <button className="primary-button" type="button" onClick={onSubmit}>
            {mode === 'create' ? '保存记录' : '更新记录'}
          </button>
        </div>
      </div>
    </div>
  )
}
