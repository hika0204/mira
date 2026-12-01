import type { DoseSlotStatus, DoseStatus } from '../../store/selectors'
import styles from './DoseRing.module.css'

interface DoseRingProps {
  status: Pick<DoseStatus, 'planned' | 'taken' | 'slots' | 'kind'>
  size?: number
  selected?: boolean
  animate?: boolean
  label?: string
  centerLabel?: string
}

function pointAt(angle: number, center: number, radius: number) {
  const radians = (angle * Math.PI) / 180
  return { x: center + Math.cos(radians) * radius, y: center + Math.sin(radians) * radius }
}

function segmentPath(index: number, count: number, center: number, radius: number) {
  const gap = count === 1 ? 12 : 10
  const sector = 360 / count
  const start = -90 + index * sector + gap / 2
  const end = -90 + (index + 1) * sector - gap / 2
  const first = pointAt(start, center, radius)
  const last = pointAt(end, center, radius)
  const largeArc = end - start > 180 ? 1 : 0
  return `M ${first.x} ${first.y} A ${radius} ${radius} 0 ${largeArc} 1 ${last.x} ${last.y}`
}

export function DoseRing({ status, size = 42, selected = false, animate = false, label, centerLabel }: DoseRingProps) {
  const center = 22
  const radius = 17.4
  const planned = status.planned
  const slots: DoseSlotStatus[] = status.slots
  const kind = status.kind

  return (
    <span
      className={`${styles.ring} ${selected ? styles.selected : ''} ${animate ? styles.animate : ''}`}
      data-kind={kind}
      aria-label={label ?? (planned > 0 ? `${status.taken}/${planned}回` : '点眼設定なし')}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 44 44" width={size} height={size} aria-hidden="true">
        {planned === 0 ? (
          <circle className={styles.noSchedule} cx={center} cy={center} r={radius} />
        ) : slots.map((slot, index) => {
          const path = segmentPath(index, planned, center, radius)
          return (
            <g key={`${slot.scheduleId}_${slot.slot}`}>
              <path className={styles.track} d={path} />
              <path className={styles.completed} d={path} pathLength="100" data-taken={slot.taken ? 'true' : 'false'} />
            </g>
          )
        })}
      </svg>
      <span className={styles.center}>{centerLabel ?? (status.taken > 0 ? status.taken : '')}</span>
    </span>
  )
}

export default DoseRing
