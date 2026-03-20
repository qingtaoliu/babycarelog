interface SummaryCardProps {
  label: string
  count: number
  accentClassName: string
  testId: string
}

export function SummaryCard({ label, count, accentClassName, testId }: SummaryCardProps) {
  return (
    <article className={`summary-card ${accentClassName}`} data-testid={testId}>
      <span className="summary-label">{label}</span>
      <strong className="summary-count">{count}</strong>
      <span className="summary-foot">{count === 0 ? '今天还没记' : `今天 ${count} 次`}</span>
    </article>
  )
}
