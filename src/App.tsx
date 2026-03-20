import { useEffect, useMemo, useState } from 'react'
import './App.css'
import { RecordCard } from './components/RecordCard'
import { RecordEditor } from './components/RecordEditor'
import { SummaryCard } from './components/SummaryCard'
import { createEmptyDraft, draftFromRecord, draftToRecord, type RecordDraft } from './lib/draft'
import { getRecordMeta } from './lib/records'
import { buildTodayShareText, shareTodayText } from './lib/share'
import { getTodayRecords, getTodaySummary, loadBaby, loadRecords, removeRecord, upsertRecord } from './lib/storage'
import { formatHeaderDate } from './lib/time'
import type { CareRecord, RecordType } from './types'
import { RECORD_TYPES } from './types'

function App() {
  const [baby, setBaby] = useState(() => loadBaby())
  const [records, setRecords] = useState<CareRecord[]>(() => loadRecords())
  const [draft, setDraft] = useState<RecordDraft | null>(null)
  const [editingRecordId, setEditingRecordId] = useState<string | null>(null)
  const [shareFeedback, setShareFeedback] = useState('')

  useEffect(() => {
    const sync = () => {
      setRecords(loadRecords())
      setBaby(loadBaby())
    }

    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  const todaySummary = useMemo(() => getTodaySummary(records), [records])
  const todayRecords = useMemo(() => getTodayRecords(records), [records])
  const today = new Date()

  useEffect(() => {
    if (!shareFeedback) {
      return
    }

    const timer = window.setTimeout(() => setShareFeedback(''), 2400)
    return () => window.clearTimeout(timer)
  }, [shareFeedback])

  const openCreate = (type: RecordType) => {
    setDraft(createEmptyDraft(type))
    setEditingRecordId(null)
  }

  const openEdit = (record: CareRecord) => {
    setDraft(draftFromRecord(record))
    setEditingRecordId(record.id)
  }

  const closeEditor = () => {
    setDraft(null)
    setEditingRecordId(null)
  }

  const handleSave = () => {
    if (!draft) {
      return
    }

    const next = upsertRecord(draftToRecord(draft, editingRecordId ?? undefined))
    setRecords(next)
    closeEditor()
  }

  const handleDelete = () => {
    if (!editingRecordId) {
      return
    }

    if (!window.confirm('确定删除这条记录吗？')) {
      return
    }

    const next = removeRecord(editingRecordId)
    setRecords(next)
    closeEditor()
  }

  const handleShare = async () => {
    const title = `${baby.name} 今日护理记录`
    const text = buildTodayShareText(baby, todayRecords, todaySummary, today)

    try {
      const result = await shareTodayText(title, text)
      setShareFeedback(result === 'shared' ? '已打开系统分享' : '已复制今日汇总')
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return
      }

      setShareFeedback('分享失败，请稍后重试')
    }
  }

  return (
    <div className="app-shell">
      <div className="ambient ambient--one" aria-hidden="true" />
      <div className="ambient ambient--two" aria-hidden="true" />

      <main className="phone-frame">
        <section className="hero-panel">

          <div className="hero-panel__content">
            <div>
              <p className="eyebrow">Baby Care Log</p>
              <h1>{baby.name} 的今天</h1>
              <p className="hero-copy">
                打开就能记，几秒内完成喂养、便便和吸奶记录，方便随时交接。
              </p>
            </div>
            <div className="hero-date-card">
              <span className="hero-date-card__day">今天</span>
              <strong>{formatHeaderDate(today)}</strong>
            </div>
          </div>
        </section>

        <section className="summary-grid" aria-label="今日摘要">
          <SummaryCard
            label="吃奶"
            count={todaySummary.feeding}
            accentClassName="summary-card--feeding"
            testId="summary-feeding"
          />
          <SummaryCard
            label="拉屎"
            count={todaySummary.poop}
            accentClassName="summary-card--poop"
            testId="summary-poop"
          />
          <SummaryCard
            label="吸奶"
            count={todaySummary.pumping}
            accentClassName="summary-card--pumping"
            testId="summary-pumping"
          />
        </section>

        <section className="quick-actions">
          <div className="section-heading">
            <div>
              <p className="eyebrow">快速记录</p>
              <h2>常用动作放首页</h2>
            </div>
            <span className="hint-copy">目标：5-10 秒记完一条</span>
          </div>
          <div className="quick-actions__grid">
            {RECORD_TYPES.map((type) => {
              const meta = getRecordMeta(type)
              return (
                <button
                  key={type}
                  className={`quick-action quick-action--${type}`}
                  type="button"
                  onClick={() => openCreate(type)}
                >
                  <span className="quick-action__icon" aria-hidden="true">
                    {meta.icon}
                  </span>
                  <span className="quick-action__title">{meta.action}</span>
                  <span className="quick-action__subtitle">默认当前时间，保存后立刻进今天列表</span>
                </button>
              )
            })}
          </div>
        </section>

        <section className="timeline-panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">今日列表</p>
              <h2>最近记录</h2>
            </div>
            <div className="section-heading__actions">
              <span className="hint-copy">{todayRecords.length} 条</span>
              <button className="share-button" type="button" onClick={handleShare}>
                导出分享
              </button>
            </div>
          </div>

          {shareFeedback ? (
            <p className="share-feedback" role="status">
              {shareFeedback}
            </p>
          ) : null}

          {todayRecords.length === 0 ? (
            <div className="empty-state">
              <p className="empty-state__icon" aria-hidden="true">
                🌿
              </p>
              <h3>今天还没有记录</h3>
              <p>从上面的快捷按钮开始，第一条默认只需要补最少字段。</p>
            </div>
          ) : (
            <div className="record-list">
              {todayRecords.map((record) => (
                <RecordCard key={record.id} record={record} onClick={openEdit} />
              ))}
            </div>
          )}
        </section>
      </main>

      {draft ? (
        <RecordEditor
          draft={draft}
          mode={editingRecordId ? 'edit' : 'create'}
          onChange={setDraft}
          onClose={closeEditor}
          onSubmit={handleSave}
          onDelete={editingRecordId ? handleDelete : undefined}
        />
      ) : null}
    </div>
  )
}

export default App
