import type { CSSProperties, KeyboardEvent } from 'react'
import { referenceAverage } from '../../data/referenceAverage'
import type { VisionPoint } from '../../store/selectors'
import styles from './LineChart.module.css'

export interface AgeVisionPoint extends VisionPoint {
  age: number
}

interface LineChartProps {
  eye: 'right' | 'left'
  points: AgeVisionPoint[]
  selectedRecordId: string | null
  onSelectPoint: (point: AgeVisionPoint) => void
  onOpenDetail: (recordId: string) => void
}

const AGE_TICKS = [6, 7, 8, 9, 10, 11]
const VALUE_TICKS = [1.2, 0.9, 0.6, 0.3]
const PLOT = { left: 30, right: 364, top: 8, bottom: 137 }
const CHART_WIDTH = 370
const CHART_HEIGHT = 176

function xForAge(age: number) {
  return PLOT.left + ((age - 6) / 5) * (PLOT.right - PLOT.left)
}

function yForValue(value: number) {
  return PLOT.top + ((1.2 - value) / 0.9) * (PLOT.bottom - PLOT.top)
}

function formatVisionValue(value: number) {
  return value.toFixed(2).replace(/0$/, '')
}

function createPath(points: Array<{ age: number; value: number }>) {
  return points
    .filter((point) => point.age >= 6 && point.age <= 11 && point.value >= 0.3 && point.value <= 1.2)
    .map((point, index) => `${index === 0 ? 'M' : 'L'} ${xForAge(point.age)} ${yForValue(point.value)}`)
    .join(' ')
}

function createAreaPath(points: Array<{ age: number; value: number }>) {
  const visiblePoints = points.filter((point) => point.age >= 6 && point.age <= 11 && point.value >= 0.3 && point.value <= 1.2)
  if (visiblePoints.length < 2) return ''
  const first = visiblePoints[0]
  const last = visiblePoints[visiblePoints.length - 1]
  return `${createPath(visiblePoints)} L ${xForAge(last.age)} ${PLOT.bottom} L ${xForAge(first.age)} ${PLOT.bottom} Z`
}

function meanAtAge(age: number) {
  return referenceAverage.find((point) => point.age === age)?.value
}

function handlePointKeyDown(event: KeyboardEvent<SVGCircleElement>, point: AgeVisionPoint, onSelectPoint: (point: AgeVisionPoint) => void) {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    onSelectPoint(point)
  }
}

export default function LineChart({ eye, points, selectedRecordId, onSelectPoint, onOpenDetail }: LineChartProps) {
  const selectedPoint = points.find((point) => point.recordId === selectedRecordId)
  const latestRecordedAge = points.reduce((latest, point) => Math.max(latest, point.age), 0)
  const meanPath = createPath(referenceAverage)
  const visionPath = createPath(points)
  const visionAreaPath = createAreaPath(points)
  const areaGradientId = `vision-area-${eye}`

  return (
    <svg
      className={styles.chart}
      viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
      role="group"
      aria-label={`${eye === 'right' ? '右目' : '左目'}の裸眼視力の推移`}
      preserveAspectRatio="none"
    >
      {VALUE_TICKS.map((value) => {
        const y = yForValue(value)
        return (
          <g key={value}>
            <line className={styles.gridLine} x1={PLOT.left} x2={PLOT.right} y1={y} y2={y} />
            <text className={styles.axisValue} x="0" y={y + 4}>{value.toFixed(1)}</text>
          </g>
        )
      })}

      <defs>
        <linearGradient id={areaGradientId} x1="0" x2="0" y1={PLOT.top} y2={PLOT.bottom} gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#a59aff" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#7565fb" stopOpacity="0.02" />
        </linearGradient>
      </defs>

      {visionAreaPath && <path className={styles.visionArea} d={visionAreaPath} fill={`url(#${areaGradientId})`} />}
      <path className={styles.meanLine} d={meanPath} />
      {visionPath && <path className={styles.visionLine} d={visionPath} />}

      {selectedPoint && (
        <g aria-hidden="true">
          <line
            className={styles.selectionLine}
            x1={xForAge(selectedPoint.age)}
            x2={xForAge(selectedPoint.age)}
            y1={PLOT.top - 3}
            y2={PLOT.bottom + 3}
          />
          <path className={styles.selectionPointer} d={`M ${xForAge(selectedPoint.age) - 3} 2 L ${xForAge(selectedPoint.age) + 3} 2 L ${xForAge(selectedPoint.age)} 7 Z`} />
          <path className={styles.selectionPointer} d={`M ${xForAge(selectedPoint.age) - 3} ${PLOT.bottom + 6} L ${xForAge(selectedPoint.age) + 3} ${PLOT.bottom + 6} L ${xForAge(selectedPoint.age)} ${PLOT.bottom + 1} Z`} />
        </g>
      )}

      {points.map((point, index) => {
        const selected = point.recordId === selectedRecordId
        return (
          <circle
            key={point.recordId}
            className={selected ? styles.selectedPoint : styles.point}
            style={{ '--point-index': index } as CSSProperties}
            cx={xForAge(point.age)}
            cy={yForValue(point.value)}
            r={selected ? 4.5 : 3.7}
            role="button"
            tabIndex={0}
            aria-label={`${point.age}歳の検査、視力${formatVisionValue(point.value)}。選択して詳細を表示`}
            aria-pressed={selected}
            onClick={() => onSelectPoint(point)}
            onKeyDown={(event) => handlePointKeyDown(event, point, onSelectPoint)}
          />
        )
      })}

      {selectedPoint && (
        <g
          className={styles.tooltip}
          role="button"
          tabIndex={0}
          aria-label={`${selectedPoint.age}歳の検査詳細を開く`}
          onClick={() => onOpenDetail(selectedPoint.recordId)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault()
              onOpenDetail(selectedPoint.recordId)
            }
          }}
        >
          <rect
            x={Math.min(CHART_WIDTH - 84, Math.max(2, xForAge(selectedPoint.age) - 41))}
            y={Math.max(10, yForValue(selectedPoint.value) - 45)}
            width="82"
            height="37"
            rx="8"
          />
          <text
            x={Math.min(CHART_WIDTH - 84, Math.max(2, xForAge(selectedPoint.age) - 41)) + 41}
            y={Math.max(10, yForValue(selectedPoint.value) - 45) + 15}
            textAnchor="middle"
          >
            視力 {formatVisionValue(selectedPoint.value)}
          </text>
          <text
            className={styles.tooltipSecondary}
            x={Math.min(CHART_WIDTH - 84, Math.max(2, xForAge(selectedPoint.age) - 41)) + 41}
            y={Math.max(10, yForValue(selectedPoint.value) - 45) + 29}
            textAnchor="middle"
          >
            平均 {meanAtAge(selectedPoint.age)?.toFixed(2) ?? '—'}
          </text>
        </g>
      )}

      {referenceAverage.length > 0 && (
        <text className={styles.meanLabel} x={PLOT.right} y={yForValue(referenceAverage.at(-1)!.value) + 4} textAnchor="end">
          平均
        </text>
      )}

      {AGE_TICKS.map((age) => (
        <text className={age > latestRecordedAge ? styles.futureAge : styles.axisAge} key={age} x={xForAge(age)} y="164" textAnchor="middle">
          {age}歳
        </text>
      ))}
    </svg>
  )
}
