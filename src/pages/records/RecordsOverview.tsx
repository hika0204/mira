import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Glass } from 'glisse'
import { getSheetOffsetForFigmaTop, getSheetOffsetForProtectedBottom, useSheetDrag } from '../../components/common/useSheetDrag'
import {
  selectDeviceTotals,
  selectGoodRatio,
  type DistancePeriod,
} from '../../store/selectors'
import { useMiraStore } from '../../store/useMiraStore'
import { Icon } from '../../components/icons/Icon'
import type { IconName } from '../../components/icons/Icon'
import type { DeviceId, DistanceEvent, ISODate } from '../../types'
import {
  addDays,
  dateFromDateTime,
  endOfMonth,
  endOfYear,
  startOfMonth,
  startOfWeek,
  startOfYear,
} from '../../utils/date'
import styles from './RecordsOverview.module.css'
import { useCountUp } from '../../utils/useCountUp'

type Range = { startDate: ISODate; endDate: ISODate }

const DEVICE_ORDER: DeviceId[] = ['mira', 'tablet', 'smartphone']
const TIMELINE_ORDER: DeviceId[] = ['smartphone', 'mira', 'tablet']
function deviceIconName(deviceId: DeviceId): IconName {
  return deviceId === 'mira' ? 'lamp-desk' : deviceId
}
function getRanges(period: DistancePeriod, today: ISODate): { current: Range; previous: Range; previousLabel: string } {
  if (period === 'day') {
    const previousDate = addDays(today, -7)
    return {
      current: { startDate: today, endDate: today },
      previous: { startDate: previousDate, endDate: previousDate },
      previousLabel: '先週より',
    }
  }

  if (period === 'week') {
    const currentStart = startOfWeek(today)
    const previousStart = addDays(currentStart, -7)
    return {
      current: { startDate: currentStart, endDate: addDays(currentStart, 6) },
      previous: { startDate: previousStart, endDate: addDays(currentStart, -1) },
      previousLabel: '先週より',
    }
  }

  if (period === 'month') {
    const currentStart = startOfMonth(today)
    const previousEnd = addDays(currentStart, -1)
    const previousStart = startOfMonth(previousEnd)
    return {
      current: { startDate: currentStart, endDate: endOfMonth(today) },
      previous: { startDate: previousStart, endDate: previousEnd },
      previousLabel: '先月より',
    }
  }

  const currentStart = startOfYear(today)
  const previousStart = `${Number(currentStart.slice(0, 4)) - 1}-01-01`
  return {
    current: { startDate: currentStart, endDate: endOfYear(today) },
    previous: { startDate: previousStart, endDate: `${previousStart.slice(0, 4)}-12-31` },
    previousLabel: '前年より',
  }
}

function formatDuration(minutes: number) {
  const safeMinutes = Math.max(0, Math.round(minutes))
  const hours = Math.floor(safeMinutes / 60)
  const remainder = safeMinutes % 60
  return hours > 0 ? `${hours}時間${remainder}分` : `${remainder}分`
}

function formatChange(change: number | null) {
  if (change === null) return null
  const percentagePoints = Math.round(change * 1000) / 10
  return `${percentagePoints > 0 ? '+' : ''}${percentagePoints.toFixed(1)}%`
}

function formatClock(value: string) {
  return value.slice(11, 16)
}

function formatElapsed(seconds: number) {
  if (seconds < 60) return `${seconds}秒後`
  const minutes = Math.floor(seconds / 60)
  const remainder = seconds % 60
  return remainder > 0 ? `${minutes}分${remainder}秒後` : `${minutes}分後`
}

function getPreviousAlert(event: DistanceEvent, events: DistanceEvent[]) {
  return events
    .filter((candidate) =>
      candidate.profileId === event.profileId &&
      candidate.deviceId === event.deviceId &&
      candidate.at.slice(0, 10) === event.at.slice(0, 10) &&
      candidate.type === 'alert' &&
      candidate.at < event.at,
    )
    .sort((left, right) => right.at.localeCompare(left.at))[0]
}

function ChevronIcon({ className }: { className?: string }) {
  return <svg className={className} aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="m9 18 6-6-6-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
}

function AlertIcon() {
  return <svg className={styles.alertIcon} aria-hidden="true" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeWidth="1.5" /><path d="M8 4.5v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /><circle cx="8" cy="11.25" r="0.75" fill="currentColor" /></svg>
}

function EyePair() {
  return <span className={styles.eyePair} aria-hidden="true"><i /><i /></span>
}

function MetricEyePair({ period }: { period: DistancePeriod }) {
  if (period === 'week') {
    return <span className={`${styles.eyePair} ${styles.metricEyePair}`} aria-hidden="true">
      <span className={styles.metricWinkEye}><img src={`${import.meta.env.BASE_URL}assets/characters/eye-character-level3.svg`} alt="" /></span>
      <i />
    </span>
  }

  return <span className={`${styles.eyePair} ${styles.metricEyePair}`} aria-hidden="true">
    <i className={styles.metricClosedEye}><img src={`${import.meta.env.BASE_URL}assets/characters/eye-expression-90-80.svg`} alt="" /></i>
    <i className={styles.metricClosedEye}><img src={`${import.meta.env.BASE_URL}assets/characters/eye-expression-90-80.svg`} alt="" /></i>
  </span>
}

/** R04 / M05: 値が変わったら前の値から数えて動く */
function AnimatedDuration({ minutes }: { minutes: number }) {
  return <>{formatDuration(useCountUp(minutes))}</>
}

function AnimatedPercent({ ratio }: { ratio: number | null }) {
  const value = useCountUp(ratio === null ? 0 : ratio * 100)
  return ratio === null
    ? <>—</>
    : <><span>{Math.round(value)}</span><span className={styles.percentageSymbol}>%</span></>
}

function AnimatedChange({ change }: { change: number }) {
  const value = useCountUp(Math.round(change * 1000) / 10)
  const rounded = Math.round(value * 10) / 10
  return <>{`${rounded > 0 ? '+' : ''}${rounded.toFixed(1)}%`}</>
}

export function RecordsMetricSummary({ period }: { period: DistancePeriod }) {
  const state = useMiraStore()
  const today = dateFromDateTime(state.demoDateTime)
  const { current, previous, previousLabel } = getRanges(period, today)
  const ratio = selectGoodRatio(state.activeProfileId, current, state)
  const previousRatio = selectGoodRatio(state.activeProfileId, previous, state)
  const change = ratio === null || previousRatio === null ? null : ratio - previousRatio
  const changeLabel = formatChange(change)
  const roundedChange = change === null ? null : Math.round(change * 1000) / 10

  return <section className={styles.metricSummary} aria-label="距離記録の概要" data-node-id="5:3076">
    <div className={styles.metricHeader}>
      <div className={styles.metricValue}>
        <p className={styles.metricCaption}>目にやさしい距離の時間</p>
        <div className={styles.percentageSummary}>
          <p className={styles.percentage}><AnimatedPercent ratio={ratio} /></p>
          {changeLabel && <p className={`${styles.comparison} ${roundedChange !== null && roundedChange < 0 ? styles.comparisonNegative : ''}`}>
            <span>{previousLabel}</span><strong>{change === null ? changeLabel : <AnimatedChange change={change} />}</strong>
          </p>}
        </div>
      </div>
      <MetricEyePair period={period} />
    </div>
  </section>
}

export function RecordsAdvice({ period }: { period: DistancePeriod }) {
  const state = useMiraStore()
  const { activeProfileId, demoDateTime, distanceRecords } = state
  const today = dateFromDateTime(demoDateTime)
  const ranges = getRanges(period, today)
  const range = ranges.current
  const records = distanceRecords.filter((record) =>
    record.profileId === activeProfileId && record.date >= range.startDate && record.date <= range.endDate,
  )
  const closeMinutes = records.reduce((sum, record) => sum + record.tooCloseMin, 0)
  const smartphoneCloseMinutes = records
    .filter((record) => record.deviceId === 'smartphone')
    .reduce((sum, record) => sum + record.tooCloseMin, 0)
  const currentRatio = selectGoodRatio(activeProfileId, ranges.current, state)
  const previousRatio = selectGoodRatio(activeProfileId, ranges.previous, state)
  const weeklyImproved = currentRatio !== null && previousRatio !== null && currentRatio > previousRatio
  const hourTotals = records.reduce((totals, record) => {
    totals[record.hour] = (totals[record.hour] ?? 0) + record.tooCloseMin
    return totals
  }, {} as Record<number, number>)
  const peakHour = Object.entries(hourTotals).sort((left, right) => Number(right[1]) - Number(left[1]))[0]
  const timeOfDay = peakHour && Number(peakHour[0]) >= 16
    ? '夕方〜夜にかけて、机との距離が近い状態が多くなっています'
    : peakHour && Number(peakHour[0]) >= 12
      ? '午後に、机との距離が近い状態が多くなっています'
      : '日中に、机との距離が近い状態が多くなっています'

  if (period === 'week') {
    if (smartphoneCloseMinutes === 0) return null
  } else if (period !== 'day' || closeMinutes === 0) {
    return null
  }

  const isWeekly = period === 'week'

  return <section className={styles.insight} aria-label="記録からのアドバイス" data-period={period} data-node-id="5:2181">
    <div className={styles.insightHeader}>
      <EyePair />
      <Glass className={styles.insightMessage} data-node-id="5:2184">
        <span style={{ color: 'var(--mira-color-white, #fff)' }}>
          {isWeekly ? 'スマホの距離も意識してみて！' : '椅子の高さを見直すとイイかも？'}
        </span>
      </Glass>
      <span className={styles.sparkles} aria-hidden="true"><i /><i /><i /></span>
    </div>
    {isWeekly
      ? weeklyImproved && <p className={styles.insightDescription}>今週も少しずつ目に優しい距離が増えています。</p>
      : <p className={styles.insightDescription}>{timeOfDay}</p>}
  </section>
}

function DeviceUsageList() {
  const state = useMiraStore()
  const devices = selectDeviceTotals(state.activeProfileId, 'day', state)
    .sort((left, right) => DEVICE_ORDER.indexOf(left.deviceId) - DEVICE_ORDER.indexOf(right.deviceId))

  return <section className={styles.section} aria-labelledby="records-device-title" data-node-id="5:2213">
    <header className={styles.sectionHeader}>
      <h2 className={styles.sectionTitle} id="records-device-title">デバイス別の記録</h2>
      <span className={styles.addDevice} aria-label="デバイスを追加"><i aria-hidden="true" />デバイスを追加</span>
    </header>
    <div className={styles.deviceCard}>
      {devices.map((device, index) => {
        const closeIsDominant = device.tooCloseMin > device.goodMin
        return <div className={styles.deviceItem} key={device.deviceId}>
          <div className={styles.deviceRow}>
          <span className={styles.deviceIconCircle} data-device={device.deviceId}><Icon name={deviceIconName(device.deviceId)} /></span>
            <span className={styles.deviceDetails}>
              <span className={styles.deviceHeader}>
                <span className={styles.deviceNameGroup}>{closeIsDominant && <AlertIcon />}<span className={styles.deviceName}>{device.name}</span><ChevronIcon className={styles.deviceChevron} /></span>
                <span className={styles.goodTime}><AnimatedDuration minutes={device.goodMin} /></span>
              </span>
              <span className={styles.deviceUsageBar} aria-label={`目にやさしい距離 ${formatDuration(device.goodMin)}、近すぎる ${formatDuration(device.tooCloseMin)}、未計測 ${formatDuration(device.unmeasuredMin)}`}>
                {device.goodMin > 0 && <i className={styles.goodSegment} style={{ flexGrow: device.goodMin }} />}
                {device.tooCloseMin > 0 && <i className={styles.closeSegment} style={{ flexGrow: device.tooCloseMin }} />}
                {device.unmeasuredMin > 0 && <i className={styles.unmeasuredSegment} style={{ flexGrow: device.unmeasuredMin }} />}
              </span>
              <span className={styles.deviceSummary}><span><AnimatedDuration minutes={device.totalMin} />のうち</span><span>目にやさしい距離</span></span>
            </span>
          </div>
          {index < devices.length - 1 && <span className={styles.deviceDivider} />}
        </div>
      })}
    </div>
  </section>
}

function DeviceTimeLine() {
  const state = useMiraStore()
  const today = dateFromDateTime(state.demoDateTime)
  const devices = [...state.devices].sort((left, right) => TIMELINE_ORDER.indexOf(left.id) - TIMELINE_ORDER.indexOf(right.id))
  const todayRecords = state.distanceRecords.filter((record) => record.profileId === state.activeProfileId && record.date === today)

  return <section className={styles.section} aria-labelledby="records-device-time-title" data-node-id="5:2273">
    <header className={styles.sectionHeader}>
      <h2 className={styles.sectionTitle} id="records-device-time-title">デバイスごとの利用時間</h2>
      <ChevronIcon className={styles.sectionChevron} />
    </header>
    <div className={styles.timelineCard} role="img" aria-label="今日のデバイスごとの利用時間。6時から24時まで">
      <div className={styles.timelineRows}>
        {devices.map((device) => {
          const records = todayRecords.filter((record) => record.deviceId === device.id && record.hour >= 6 && record.hour < 24)
          return <div className={styles.timelineRow} key={device.id}>
            <span className={styles.timelineDeviceName}>{device.name}</span>
            <span className={styles.timelineTrack}>
              {records.map((record) => {
                const totalMin = record.goodMin + record.tooCloseMin + record.unmeasuredMin
                const left = ((record.hour - 6) / 18) * 100
                const width = (totalMin / (18 * 60)) * 100
                let segmentLeft = 0
                const segments = [
                  { key: 'good', value: record.goodMin },
                  { key: 'close', value: record.tooCloseMin },
                  { key: 'unmeasured', value: record.unmeasuredMin },
                ]
                return <span className={styles.timelineInterval} key={`${record.date}-${record.hour}`} style={{ left: `${left}%`, width: `${width}%` }} title={`${device.name} ${record.hour}:00から ${formatDuration(totalMin)}`}>
                  {segments.map((segment) => {
                    const offset = segmentLeft
                    segmentLeft += segment.value
                    return segment.value > 0 ? <i className={styles[`timeline${segment.key[0].toUpperCase()}${segment.key.slice(1)}` as 'timelineGood' | 'timelineClose' | 'timelineUnmeasured']} key={segment.key} style={{ left: `${(offset / totalMin) * 100}%`, width: `${(segment.value / totalMin) * 100}%` }} /> : null
                  })}
                </span>
              })}
            </span>
          </div>
        })}
        <div className={styles.timelineAxis} aria-hidden="true">
          <span className={styles.timelineAxisSpacer} />
          <span className={styles.timelineLabels}><span>6:00</span><span>12:00</span><span>18:00</span><span>0:00</span></span>
        </div>
      </div>
    </div>
  </section>
}

function TodayActivityLog() {
  const state = useMiraStore()
  const today = dateFromDateTime(state.demoDateTime)
  const events = state.distanceEvents
    .filter((event) => event.profileId === state.activeProfileId && event.at.slice(0, 10) === today)
    .sort((left, right) => right.at.localeCompare(left.at))
    .slice(0, 6)
  const deviceNames = new Map(state.devices.map((device) => [device.id, device.name]))

  return <section className={styles.section} aria-labelledby="records-log-title" data-node-id="5:2968">
    <header className={styles.sectionHeader}>
      <h2 className={styles.sectionTitle} id="records-log-title">今日のログ</h2>
      <ChevronIcon className={styles.sectionChevron} />
    </header>
    {events.length > 0 ? <div className={styles.activityCard}>
      {events.map((event) => {
        const alert = event.type === 'alert' ? undefined : getPreviousAlert(event, state.distanceEvents)
        const elapsed = alert ? Math.max(0, Math.round((Date.parse(event.at) - Date.parse(alert.at)) / 1000)) : null
        const title = event.type === 'alert' ? '近い距離を検知しました' : '近い距離が解消しました'
        const description = elapsed === null ? '距離の変化を記録しました' : `合図から${formatElapsed(elapsed)}`
        return <div className={styles.activityRow} key={event.id}>
          <time className={styles.activityTime} dateTime={event.at}>{formatClock(event.at)}</time>
          <span className={`${styles.activityIcon} ${event.type === 'alert' ? styles.activityIconAlert : ''}`} data-event-type={event.type}>
            <Icon name={deviceIconName(event.deviceId)} />
          </span>
          <span className={styles.activityCopy}>
            <span className={styles.activityTitle}>{title}</span>
            <span className={styles.activityDescription}>{description}・{deviceNames.get(event.deviceId) ?? ''}</span>
          </span>
        </div>
      })}
    </div> : <p className={styles.emptyLog}>今日の距離ログはありません</p>}
  </section>
}

export function RecordsDeviceDetails({
  expanded = false,
  layoutKey,
  period,
  onToggleExpanded,
  onExpandedChange,
}: {
  expanded?: boolean
  layoutKey: string
  period: DistancePeriod
  onToggleExpanded?: () => void
  onExpandedChange?: (expanded: boolean) => void
}) {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const collapsedStop = (element: HTMLElement) => {
    const contentStop = getSheetOffsetForProtectedBottom(element, "[data-node-id='5:2166']", 206, 691)
    const appShell = element.closest<HTMLElement>('.appShell')
    const statusBarHeight = Number.parseFloat(
      appShell ? getComputedStyle(appShell).getPropertyValue('--mira-status-bar-height') : '',
    ) || 0
    // Keep the O-031 bottom hit target covered even when WebKit's text metrics
    // place the chart labels lower than Chromium's on short screens.
    const visibleStop = getSheetOffsetForFigmaTop(element, window.innerHeight - 53 + statusBarHeight)
    return Math.min(contentStop, visibleStop)
  }
  const sheet = useSheetDrag<HTMLDivElement>({
    expanded,
    onExpandedChange: onExpandedChange ?? ((next) => { if (next !== expanded) onToggleExpanded?.() }),
    layoutKey,
    getStops: (element) => {
      return {
        collapsed: window.innerHeight >= 800
          ? getSheetOffsetForFigmaTop(element, 691) // Figma 5:2211; app frame omits the 62px status bar
          : collapsedStop(element), // Short viewports keep the protected-content stop and at least 53px of sheet visible.
        expanded: getSheetOffsetForFigmaTop(element, period === 'week' ? 102 : 100), // Figma 18:3889 / 5:2522
      }
    },
    scrollerRef,
  })

  useEffect(() => {
    if (!expanded && scrollerRef.current) scrollerRef.current.scrollTop = 0
  }, [expanded])

  return <div ref={sheet.ref} className={`${styles.detailsPanel} ${sheet.dragging ? styles.dragging : ''}`} style={sheet.style} data-expanded={expanded} data-node-id="5:2211" data-testid="records-sheet">
    <button className={styles.sheetHandle} type="button" onClick={onToggleExpanded} aria-label={expanded ? 'デバイス別の記録を閉じる' : 'デバイス別の記録を広げる'} aria-expanded={expanded}>
      <span />
    </button>
    <div className={styles.sheetScroller} ref={scrollerRef} data-testid="records-scroller">
      <DeviceUsageList />
      <DeviceTimeLine />
      <TodayActivityLog />
    </div>
  </div>
}

export interface RecordsOverviewProps {
  period: DistancePeriod
  children?: ReactNode
  expanded?: boolean
  onToggleExpanded?: () => void
  onExpandedChange?: (expanded: boolean) => void
}

export default function RecordsOverview({ period, children, expanded, onToggleExpanded, onExpandedChange }: RecordsOverviewProps) {
  const [localExpanded, setLocalExpanded] = useState(false)
  const isExpanded = expanded ?? localExpanded
  const toggleExpanded = onToggleExpanded ?? (() => setLocalExpanded((value) => !value))
  const changeExpanded = onExpandedChange ?? ((next: boolean) => { if (next !== isExpanded) toggleExpanded() })
  const activeProfileId = useMiraStore((state) => state.activeProfileId)
  const sheetLayoutKey = `${activeProfileId}|${period}`

  return <div className={styles.overview} data-node-id="5:3075">
    <RecordsMetricSummary period={period} />
    {children}
    <RecordsAdvice period={period} />
    <RecordsDeviceDetails period={period} expanded={isExpanded} layoutKey={sheetLayoutKey} onToggleExpanded={toggleExpanded} onExpandedChange={changeExpanded} />
  </div>
}
