import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { SegmentedControl } from 'glisse'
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
const MIN_PLOT_HEIGHT = 100
const COLLAPSED_SHEET_GAP = 206
const SHEET_CONTENT_TOP_INSET = 24
const MIN_VISIBLE_TITLE_AFTER_NAV = 5
const SEGMENT_GAP = 2
const HOUR_STEPS = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 80, 100]

type BucketStatus = {
  good: number
  tooClose: number
  unmeasured: number
  notYet: number
}

function getStatuses(
  bucket: ReturnType<typeof selectDistanceBuckets>[number],
): BucketStatus {
  return {
    good: Math.max(0, bucket.good),
    tooClose: Math.max(0, bucket.tooClose),
    unmeasured: Math.max(0, bucket.unmeasured),
    notYet: Math.max(0, bucket.notYet),
  }
}

/** Axis maximum follows the measured time only. 未経過 never stretches the scale. */
function niceScaleMaximum(value: number, period: DistancePeriod) {
  if (period === 'day') {
    const step = Math.max(15, Math.ceil(Math.max(value, 60) / 4 / 15) * 15)
    return step * 4
  }
  const hours = Math.max(value / 60, 4)
  const step = HOUR_STEPS.find((candidate) => candidate * 4 >= hours) ?? Math.ceil(hours / 4)
  return step * 4 * 60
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

function getSegmentHeight(value: number, scaleMaximum: number, statusCount: number, plotHeight: number) {
  const availableHeight = Math.max(0, plotHeight - Math.max(0, statusCount - 1) * SEGMENT_GAP)
  return Math.min(availableHeight, Math.max(0, value / scaleMaximum * availableHeight))
}

function getBucketTitle(label: string, period: DistancePeriod) {
  if (period === 'week') return `${label}曜`
  if (period === 'month') return `${label}日`
  return label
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
  const periodRef = useRef<HTMLDivElement>(null)
  const [plotHeight, setPlotHeight] = useState(PLOT_HEIGHT)
  const state = useMiraStore()
  const { activeProfileId } = state
  const buckets = selectDistanceBuckets(activeProfileId, period, state)
  const visibleBuckets = getVisibleBuckets(buckets, period)
  const statuses = visibleBuckets.map(getStatuses)
  const selectedRatio = showSummary ? selectGoodRatio(activeProfileId, period, state) : null
  const scaleMaximum = niceScaleMaximum(
    Math.max(0, ...statuses.map((status) => status.good + status.tooClose + status.unmeasured)),
    period,
  )
  const scope = `${period}|${activeProfileId}`
  const [selection, setSelection] = useState<{ scope: string; key: string } | null>(null)
  const selectedKey = selection?.scope === scope ? selection.key : null
  const toggleBar = (key: string) => setSelection(selectedKey === key ? null : { scope, key })
  const axisLabels = getAxisLabels(scaleMaximum, period)
  const xLabels = getXLabels(visibleBuckets, period)
  const unitLabel = period === 'day' ? '分' : '時間'

  useLayoutEffect(() => {
    const selector = periodRef.current
    if (!selector) return
    const chartSection = selector.closest('section')
    const plot = chartSection?.querySelector<HTMLElement>('[data-records-plot]')
    const xAxis = chartSection?.querySelector<HTMLElement>('[data-records-x-axis]')
    const navigation = document.querySelector<HTMLElement>('nav[aria-label="メインナビゲーション"]')
    const updateTabWidth = () => {
      // Use layout CSS pixels: the PC app shell is visually scaled, so its
      // transformed bounding box is narrower than the width Glisse measures.
      const width = selector.offsetWidth
      selector.style.setProperty('--lg-tab-width', `${(width - 8) / PERIODS.length}px`)
    }
    const updatePlotHeight = () => {
      if (!plot || !xAxis || !navigation) return
      const plotRect = plot.getBoundingClientRect()
      const axisBottom = xAxis.getBoundingClientRect().bottom
      const visibleBottom = navigation.getBoundingClientRect().bottom
      const targetAxisBottom = visibleBottom - COLLAPSED_SHEET_GAP - SHEET_CONTENT_TOP_INSET + MIN_VISIBLE_TITLE_AFTER_NAV
      const nextHeight = Math.max(MIN_PLOT_HEIGHT, Math.min(PLOT_HEIGHT, plotRect.height + targetAxisBottom - axisBottom))
      setPlotHeight((current) => Math.abs(current - nextHeight) < 0.5 ? current : nextHeight)
    }
    const updateLayout = () => {
      updateTabWidth()
      updatePlotHeight()
    }
    updateLayout()
    const observer = new ResizeObserver(updateLayout)
    observer.observe(selector)
    if (chartSection) observer.observe(chartSection)
    if (plot) observer.observe(plot)
    if (navigation) observer.observe(navigation)
    window.addEventListener('resize', updateLayout)
    window.visualViewport?.addEventListener('resize', updateLayout)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', updateLayout)
      window.visualViewport?.removeEventListener('resize', updateLayout)
    }
  }, [period, activeProfileId])

  return (
    <section className={styles.chartSection} aria-label="距離の記録グラフ" style={{ '--plot-height': `${plotHeight}px` } as CSSProperties}>
      {showSummary && <div className={styles.metricSummary}>
        <p className={styles.metricLabel}>目にやさしい距離の時間</p>
        <p className={styles.metricValue}>
          {selectedRatio === null
            ? '—'
            : <><span>{Math.round(selectedRatio * 100)}</span><span className={styles.percentageSymbol}>%</span></>}
        </p>
      </div>}

      <SegmentedControl
        ref={periodRef}
        className={styles.periodSelector}
        aria-label="記録期間"
        data-theme="light"
        size="lg"
        items={PERIODS.map(({ value, label }) => ({
          value,
          label: <span style={{ color: period === value ? 'var(--mira-color-violet, #7565fb)' : 'var(--mira-color-white, #fff)' }}>{label}</span>,
        }))}
        value={period}
        onValueChange={(value) => onPeriodChange(value as DistancePeriod)}
      />

      <div className={styles.chart}>
        <p className={styles.unitLabel}>{unitLabel}</p>
        <div className={styles.plotRow}>
          <div className={styles.axisLabels} aria-hidden="true">
            {axisLabels.map((label, index) => <span key={`${label}-${index}`}>{label}</span>)}
          </div>
          <div className={styles.plot} data-records-plot role="group" aria-label="距離の記録。棒を押すと値が表示されます">
            <div className={styles.gridLines} aria-hidden="true">
              {axisLabels.map((label, index) => <i key={`${label}-${index}`} />)}
            </div>
            <div
              key={scope}
              className={`${styles.bars} ${period === 'week' ? styles.weekBars : ''} ${period === 'day' ? styles.dayBars : ''} ${period === 'month' ? styles.monthBars : ''} ${period === 'year' ? styles.yearBars : ''}`}
              style={{ gridTemplateColumns: `repeat(${visibleBuckets.length}, minmax(0, 1fr))` }}
            >
              {visibleBuckets.map((bucket, index) => {
                const status = statuses[index]
                const segments = [
                  { key: 'good', value: status.good, className: styles.goodSegment },
                  { key: 'tooClose', value: status.tooClose, className: styles.tooCloseSegment },
                  { key: 'unmeasured', value: status.unmeasured, className: styles.unmeasuredSegment },
                ].filter((segment) => segment.value > 0)
                const heights = segments.map((segment) => getSegmentHeight(segment.value, scaleMaximum, segments.length, plotHeight))
                const stackHeight = heights.reduce((sum, height) => sum + height, 0) + Math.max(0, segments.length - 1) * SEGMENT_GAP
                const hasMeasured = segments.length > 0
                // 未経過は値を持たない薄い枠だけ。測定済みの上の残り高さを超えない。
                const ghostHeight = status.notYet > 0
                  ? Math.max(0, Math.min(getSegmentHeight(status.notYet, scaleMaximum, 1, plotHeight), plotHeight - stackHeight - (hasMeasured ? SEGMENT_GAP : 0)))
                  : 0
                const selected = selectedKey === bucket.key
                const title = getBucketTitle(bucket.label, period)
                const edge = index < visibleBuckets.length * 0.2 ? styles.bubbleStart : index >= visibleBuckets.length * 0.8 ? styles.bubbleEnd : ''

                return (
                  <span
                    className={`${styles.barCell} ${selectedKey !== null && !selected ? styles.barDimmed : ''}`}
                    key={bucket.key}
                    style={{ '--bar-index': index } as CSSProperties}
                  >
                    <button
                      className={styles.barButton}
                      type="button"
                      disabled={!hasMeasured}
                      aria-pressed={hasMeasured ? selected : undefined}
                      aria-label={describeBucket(title, status)}
                      onClick={() => toggleBar(bucket.key)}
                    >
                      <span className={styles.barStack}>
                        {segments.map((segment, segmentIndex) => (
                          <i
                            key={segment.key}
                            className={`${styles.barSegment} ${segment.className}`}
                            style={{ height: `${heights[segmentIndex]}px` }}
                          />
                        ))}
                      </span>
                      {ghostHeight > 0 && <i className={styles.notYetGhost} style={{ height: `${ghostHeight}px` }} />}
                    </button>
                    {selected && <span className={`${styles.bubble} ${edge}`} style={{ bottom: `${stackHeight + 8}px` }} role="status">
                      <strong>{title}</strong>
                      <span>目にやさしい {formatDuration(status.good)}</span>
                      <span>近すぎる {formatDuration(status.tooClose)}</span>
                      {status.unmeasured > 0 && <span>未計測 {formatDuration(status.unmeasured)}</span>}
                    </span>}
                  </span>
                )
              })}
            </div>
          </div>
        </div>
        <div className={styles.xAxisRow}>
          <span className={styles.axisSpacer} aria-hidden="true" />
          {period === 'day' ? (
            <div className={`${styles.dayLabels} ${styles.xAxisLabels}`} data-records-x-axis data-node-id="5:2166" aria-hidden="true">
              {xLabels.map((item) => <span key={item.key}>{item.label}</span>)}
            </div>
          ) : (
            <div
              className={`${styles.xAxisLabels} ${period === 'month' ? styles.monthLabels : ''} ${period === 'year' ? styles.yearLabels : ''}`}
              data-records-x-axis
              data-node-id="5:2166"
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
