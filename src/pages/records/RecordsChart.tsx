import { selectDistanceBuckets, selectGoodRatio } from '../../store/selectors'
import type { DistancePeriod } from '../../store/selectors'
import { useMiraStore } from '../../store/useMiraStore'
import styles from './RecordsChart.module.css'

const PERIODS: Array<{ value: DistancePeriod; label: string }> = [
  { value: 'day', label: '日' },
  { value: 'week', label: '週' },
  { value: 'month', label: '月' },
  { value: 'year', label: '年' },
]

const PLOT_HEIGHT = 149
const SEGMENT_GAP = 2

type BucketStatus = {
  good: number
  tooClose: number
  unmeasured: number
  notYet: number
}

function formatPercent(ratio: number | null) {
  return ratio === null ? '—' : `${Math.round(ratio * 100)}%`
}

function getStatuses(
  bucket: ReturnType<typeof selectDistanceBuckets>[number],
  period: DistancePeriod,
): BucketStatus {
  const rawGood = Math.max(0, bucket.good)
  const rawTooClose = Math.max(0, bucket.tooClose)
  const rawUnmeasured = Math.max(0, bucket.unmeasured)
  const notYet = Math.max(0, bucket.notYet)

  if (period !== 'day') {
    return { good: rawGood, tooClose: rawTooClose, unmeasured: rawUnmeasured, notYet }
  }

  // Match the home timeline: overlapping device records are bounded to each
  // clock hour, and elapsed time without a distance status is shown as unmeasured.
  const elapsedMinutes = Math.max(0, 60 - notYet)
  const good = Math.min(rawGood, elapsedMinutes)
  const tooClose = Math.min(rawTooClose, Math.max(0, elapsedMinutes - good))
  const recordedUnmeasured = Math.min(rawUnmeasured, Math.max(0, elapsedMinutes - good - tooClose))
  const missingElapsedTime = Math.max(0, elapsedMinutes - good - tooClose - recordedUnmeasured)

  return { good, tooClose, unmeasured: recordedUnmeasured + missingElapsedTime, notYet }
}

function niceScaleMaximum(value: number, period: DistancePeriod) {
  if (period === 'day' && value <= 60) return 60
  if (period === 'week' && value <= 60 * 60) return 60 * 60

  const unit = period === 'day' ? 15 : 60
  const minimum = period === 'day' ? 60 : 4 * 60
  const step = Math.max(unit, Math.ceil(Math.max(value, minimum) / 4 / unit) * unit)
  return step * 4
}

function getAxisLabels(maximum: number, period: DistancePeriod) {
  return Array.from({ length: 5 }, (_, index) => {
    const minutes = maximum * (4 - index) / 4
    if (period === 'day') return String(Math.round(minutes))
    return String(Math.round(minutes / 60))
  })
}

function formatDuration(minutes: number) {
  const safeMinutes = Math.max(0, Math.round(minutes))
  const hours = Math.floor(safeMinutes / 60)
  const remainder = safeMinutes % 60
  return hours > 0 ? `${hours}時間${remainder}分` : `${remainder}分`
}

function getVisibleBuckets(buckets: ReturnType<typeof selectDistanceBuckets>, period: DistancePeriod) {
  if (period !== 'day') return buckets
  return buckets.filter((bucket) => Number(bucket.key) >= 6)
}

function getXLabels(buckets: ReturnType<typeof selectDistanceBuckets>, period: DistancePeriod) {
  if (period === 'day') {
    return ['6:00', '12:00', '18:00', '0:00'].map((label, index) => ({ label, key: String(index) }))
  }
  if (period === 'month') {
    return buckets.map((bucket, index) => ({
      label: Number(bucket.label) === 1 || Number(bucket.label) % 7 === 0 ? bucket.label : '',
      key: `${bucket.key}-${index}`,
    }))
  }
  return buckets.map((bucket) => ({ label: bucket.label, key: bucket.key }))
}

function getSegmentHeight(value: number, scaleMaximum: number, statusCount: number) {
  const availableHeight = Math.max(0, PLOT_HEIGHT - Math.max(0, statusCount - 1) * SEGMENT_GAP)
  return Math.min(availableHeight, Math.max(0, value / scaleMaximum * availableHeight))
}

function describeBucket(label: string, status: BucketStatus) {
  const details = [
    `目にやさしい ${formatDuration(status.good)}`,
    `近すぎる ${formatDuration(status.tooClose)}`,
    `未計測 ${formatDuration(status.unmeasured)}`,
  ]
  if (status.notYet > 0) details.push(`未経過 ${formatDuration(status.notYet)}`)
  return `${label}: ${details.join('、')}`
}

export type RecordsChartProps = {
  period: DistancePeriod
  onPeriodChange: (period: DistancePeriod) => void
  showSummary?: boolean
}

export default function RecordsChart({ period, onPeriodChange, showSummary = false }: RecordsChartProps) {
  const state = useMiraStore()
  const { activeProfileId } = state
  const buckets = selectDistanceBuckets(activeProfileId, period, state)
  const visibleBuckets = getVisibleBuckets(buckets, period)
  const statuses = visibleBuckets.map((bucket) => getStatuses(bucket, period))
  const selectedRatio = showSummary ? selectGoodRatio(activeProfileId, period, state) : null
  const scaleMaximum = niceScaleMaximum(
    Math.max(0, ...statuses.map((status) => status.good + status.tooClose + status.unmeasured + status.notYet)),
    period,
  )
  const axisLabels = getAxisLabels(scaleMaximum, period)
  const xLabels = getXLabels(visibleBuckets, period)
  const unitLabel = period === 'day' ? '分' : '時間'

  return (
    <section className={styles.chartSection} aria-label="距離の記録グラフ">
      {showSummary && <div className={styles.metricSummary}>
        <p className={styles.metricLabel}>目にやさしい距離の時間</p>
        <p className={styles.metricValue}>{formatPercent(selectedRatio)}</p>
      </div>}

      <div className={styles.periodSelector} role="group" aria-label="記録期間">
        {PERIODS.map(({ value, label }) => (
          <button
            key={value}
            className={`${styles.periodButton} ${period === value ? styles.periodButtonSelected : ''}`}
            type="button"
            aria-pressed={period === value}
            onClick={() => onPeriodChange(value)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className={styles.chart}>
        <p className={styles.unitLabel}>{unitLabel}</p>
        <div className={styles.plotRow}>
          <div className={styles.axisLabels} aria-hidden="true">
            {axisLabels.map((label, index) => <span key={`${label}-${index}`}>{label}</span>)}
          </div>
          <div className={styles.plot} role="img" aria-label={`距離の記録。${visibleBuckets.map((bucket, index) => describeBucket(bucket.label, statuses[index])).join('。')}`}>
            <div className={styles.gridLines} aria-hidden="true">
              {axisLabels.map((label, index) => <i key={`${label}-${index}`} />)}
            </div>
            <div
              className={`${styles.bars} ${period === 'week' ? styles.weekBars : ''} ${period === 'day' ? styles.dayBars : ''}`}
              style={{ gridTemplateColumns: `repeat(${visibleBuckets.length}, minmax(0, 1fr))` }}
              aria-hidden="true"
            >
              {visibleBuckets.map((bucket, index) => {
                const status = statuses[index]
                const segments = [
                  { key: 'good', value: status.good, className: styles.goodSegment },
                  { key: 'tooClose', value: status.tooClose, className: styles.tooCloseSegment },
                  { key: 'unmeasured', value: status.unmeasured, className: styles.unmeasuredSegment },
                  { key: 'notYet', value: status.notYet, className: styles.notYetSegment },
                ].filter((segment) => segment.value > 0)
                const label = bucket.label

                return (
                  <span className={styles.barGroup} key={bucket.key} title={describeBucket(label, status)}>
                    {segments.map((segment) => (
                      <i
                        key={segment.key}
                        className={`${styles.barSegment} ${segment.className}`}
                        style={{ height: `${getSegmentHeight(segment.value, scaleMaximum, segments.length)}px` }}
                      />
                    ))}
                  </span>
                )
              })}
            </div>
          </div>
        </div>
        <div className={styles.xAxisRow}>
          <span className={styles.axisSpacer} aria-hidden="true" />
          {period === 'day' ? (
            <div className={`${styles.dayLabels} ${styles.xAxisLabels}`} aria-hidden="true">
              {xLabels.map((item) => <span key={item.key}>{item.label}</span>)}
            </div>
          ) : (
            <div
              className={`${styles.xAxisLabels} ${period === 'month' ? styles.monthLabels : ''}`}
              style={{ gridTemplateColumns: `repeat(${xLabels.length}, minmax(0, 1fr))` }}
              aria-hidden="true"
            >
              {xLabels.map((item) => <span key={item.key}>{item.label}</span>)}
            </div>
          )}
        </div>
      </div>

      <div className={styles.legend} aria-label="グラフの凡例">
        <span className={styles.legendItem}><i className={styles.legendGood} />目にやさしい</span>
        <span className={styles.legendItem}><i className={styles.legendTooClose} />近すぎる</span>
        <span className={styles.legendItem}><i className={styles.legendUnmeasured} />未計測</span>
        <span className={styles.legendItem}><i className={styles.legendNotYet} />未経過</span>
      </div>
    </section>
  )
}
