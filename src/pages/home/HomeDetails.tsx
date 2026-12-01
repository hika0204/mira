import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import Pressable from '../../components/common/Pressable'
import DemoResetSheet from '../../components/common/DemoResetSheet'
import { useSheetDrag } from '../../components/common/useSheetDrag'
import { selectDeviceTotals, selectDistanceBuckets, selectGoodRatio, selectTodayTodos } from '../../store/selectors'
import { useMiraStore } from '../../store/useMiraStore'
import type { DeviceId, TodoKind } from '../../types'
import { addDays, dateFromDateTime, dayOfWeek } from '../../utils/date'
import { DOSE_SLOT_LABEL, DOSE_SLOT_TIME } from '../../utils/medication'
import styles from './HomeDetails.module.css'

const DAY_START_HOUR = 6
const DAY_END_HOUR = 24
const TIMELINE_MINUTES = (DAY_END_HOUR - DAY_START_HOUR) * 60
const DEVICE_ORDER: DeviceId[] = ['mira', 'tablet', 'smartphone']

type TimelineStatus = 'good' | 'tooClose' | 'unmeasured' | 'future'
interface TimelineSegment {
  status: TimelineStatus
  start: number
  end: number
}

interface HomeDragAnchor {
  pointerId: number
  startY: number
  startOffset: number
  expandedOffset: number
  scale: number
}

function appendTimelineSegment(segments: TimelineSegment[], status: TimelineStatus, start: number, duration: number) {
  if (duration <= 0) return
  const end = start + duration
  const last = segments.at(-1)
  if (last?.status === status && last.end === start) {
    last.end = end
    return
  }
  segments.push({ status, start, end })
}

function formatDuration(minutes: number) {
  const safeMinutes = Math.max(0, Math.round(minutes))
  const hours = Math.floor(safeMinutes / 60)
  const remainder = safeMinutes % 60
  return hours > 0 ? `${hours}時間${remainder}分` : `${remainder}分`
}

function DeviceGoodTime({ minutes }: { minutes: number }) {
  const safeMinutes = Math.max(0, Math.round(minutes))
  const hours = Math.floor(safeMinutes / 60)
  const remainder = safeMinutes % 60

  return <span className={styles.deviceGoodTime}>
    {hours > 0 && <><span>{hours}</span><small>時間</small></>}
    <span>{remainder}</span><small>分</small>
  </span>
}

function formatPercent(value: number | null) {
  return value === null ? '—' : `${Math.round(value * 100)}%`
}

function formatChange(value: number | null) {
  if (value === null) return null
  const rounded = Math.round(value * 1000) / 10
  return `${rounded > 0 ? '+' : ''}${rounded.toFixed(1)}%`
}

function ChevronIcon({ className }: { className?: string }) {
  return <svg className={className} aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="m9 18 6-6-6-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
}

/** Figma lucide/pipette（5:1411 内、48×48 の円の中に描かれたグリフ） */
function PipetteIcon() {
  return (
    <svg className={styles.pipetteIcon} aria-hidden="true" viewBox="0 0 48 48" fill="none">
      <path d="M23.9884 20.7405L14.8139 29.9149C14.4049 30.3238 14.1751 30.8784 14.1749 31.4567V32.9222C14.1748 33.5005 13.945 34.0551 13.536 34.464M13.536 34.464C13.9449 34.055 14.4995 33.8252 15.0778 33.8251H16.5433C17.1216 33.8249 17.6762 33.5951 18.0851 33.1861L27.2595 24.0116M13.536 34.464L13.0846 34.9154M30.5307 20.7405L30.9668 21.1766C31.1816 21.3914 31.352 21.6464 31.4682 21.927C31.5845 22.2077 31.6443 22.5085 31.6443 22.8122C31.6443 23.116 31.5845 23.4167 31.4682 23.6974C31.352 23.978 31.1816 24.233 30.9668 24.4478C30.752 24.6626 30.497 24.8329 30.2164 24.9492C29.9358 25.0654 29.635 25.1253 29.3312 25.1253C29.0275 25.1253 28.7267 25.0654 28.4461 24.9492C28.1654 24.8329 27.9105 24.6626 27.6957 24.4478L23.5522 20.3043C23.1184 19.8705 22.8747 19.2822 22.8747 18.6688C22.8747 18.365 22.9346 18.0642 23.0508 17.7836C23.1671 17.503 23.3374 17.248 23.5522 17.0332C23.767 16.8184 24.022 16.648 24.3026 16.5318C24.5833 16.4155 24.884 16.3557 25.1878 16.3557C25.8013 16.3557 26.3896 16.5994 26.8234 17.0332L27.2595 17.4693L30.9668 13.762C31.4006 13.3283 31.9889 13.0846 32.6024 13.0846C33.2158 13.0846 33.8042 13.3283 34.238 13.762C34.6717 14.1958 34.9154 14.7842 34.9154 15.3976C34.9154 16.0111 34.6717 16.5994 34.238 17.0332L30.5307 20.7405Z" stroke="#7565FB" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** Figma lucide/scan（5:1414、24×24） */
function ScanIcon() {
  return (
    <svg className={styles.scanIcon} aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <path d="M3 7V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H7M17 3H19C19.5304 3 20.0391 3.21071 20.4142 3.58579C20.7893 3.96086 21 4.46957 21 5V7M21 17V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21H17M7 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V17" stroke="#7565FB" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function AlertIcon() {
  return <svg className={styles.alertIcon} aria-hidden="true" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeWidth="1.5" /><path d="M8 4.5v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /><circle cx="8" cy="11.25" r="0.75" fill="currentColor" /></svg>
}

function getTodoCopy(kind: TodoKind, refId: string | undefined, title: string) {
  if (kind === 'medication') {
    const slot = refId?.slice(refId.lastIndexOf('_') + 1)
    if (slot === 'night' || slot === 'noon' || slot === 'morning') {
      return { title: DOSE_SLOT_LABEL[slot], subtitle: DOSE_SLOT_TIME[slot] }
    }
  }
  if (kind === 'scanFollowUp' && title === '眼科検診の結果を登録') return { title, subtitle: 'カメラでスキャンする' }
  if (kind === 'appointment') return { title, subtitle: '予約を確認する' }
  return { title, subtitle: '' }
}

type SheetStage = 'normal' | 'raised'
const RAISED_SHEET_TOP = 99 // Figma 5:1278

/** H07 「直近の記録」シート。ドラッグ処理は共通フックに集約する。 */
function useHomeSheet() {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const dragAnchor = useRef<HomeDragAnchor | null>(null)
  const [stage, setStage] = useState<SheetStage>('normal')
  const [sheetHeight, setSheetHeight] = useState<number | undefined>()
  const sheet = useSheetDrag<HTMLElement>({
    expanded: stage === 'raised',
    onExpandedChange: (expanded) => setStage(expanded ? 'raised' : 'normal'),
    getStops: (element) => ({ collapsed: 0, expanded: -Math.max(0, element.offsetTop - RAISED_SHEET_TOP) }),
    scrollerRef,
    canDrag: (expanded) => !expanded || (scrollerRef.current?.scrollTop ?? 0) <= 0,
    enableWheel: true,
  })

  const measure = useCallback(() => {
    const element = sheet.ref.current
    const parent = element?.offsetParent as HTMLElement | null
    if (!element || !parent) return
    setSheetHeight(Math.max(0, parent.clientHeight - RAISED_SHEET_TOP))
  }, [sheet.ref])

  useLayoutEffect(() => {
    const element = sheet.ref.current
    const parent = element?.offsetParent as HTMLElement | null
    if (!element || !parent) return
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(parent)
    Array.from(parent.children).forEach((child) => { if (child !== element) observer.observe(child) })
    return () => observer.disconnect()
  }, [measure, sheet.ref])

  useEffect(() => {
    if (stage === 'normal' && scrollerRef.current) scrollerRef.current.scrollTop = 0
  }, [stage])

  const setHeroOpacity = useCallback((progress: number) => {
    const element = sheet.ref.current
    const homeScroll = element?.closest<HTMLElement>('.homeScroll')
    if (!homeScroll) return
    homeScroll.style.setProperty('--home-hero-opacity', String(1 - Math.max(0, Math.min(1, progress))))
  }, [sheet.ref])

  useEffect(() => {
    setHeroOpacity(stage === 'raised' ? 1 : 0)
  }, [setHeroOpacity, stage])

  const onPointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const element = sheet.ref.current
    if (!element || (stage === 'raised' && (scrollerRef.current?.scrollTop ?? 0) > 0)) return
    const expandedOffset = -Math.max(0, element.offsetTop - RAISED_SHEET_TOP)
    const bounds = element.getBoundingClientRect()
    const scale = bounds.width / element.offsetWidth || 1
    const currentOffset = Number.parseFloat(getComputedStyle(element).getPropertyValue('--sheet-offset'))
    dragAnchor.current = {
      pointerId: event.pointerId,
      startY: event.clientY,
      startOffset: Number.isFinite(currentOffset) ? currentOffset : stage === 'raised' ? expandedOffset : 0,
      expandedOffset,
      scale,
    }
    element.closest<HTMLElement>('.homeScroll')?.setAttribute('data-sheet-dragging', 'true')
    sheet.handlers.onPointerDown(event)
  }

  const onPointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    sheet.handlers.onPointerMove(event)
    const anchor = dragAnchor.current
    if (!anchor || anchor.pointerId !== event.pointerId) return
    const offset = Math.max(anchor.expandedOffset, Math.min(0, anchor.startOffset + (event.clientY - anchor.startY) / anchor.scale))
    const progress = anchor.expandedOffset === 0 ? 0 : offset / anchor.expandedOffset
    setHeroOpacity(progress)
  }

  const finishPointer = (event: ReactPointerEvent<HTMLButtonElement>, cancelled = false) => {
    if (cancelled) sheet.handlers.onPointerCancel(event)
    else sheet.handlers.onPointerUp(event)
    const anchor = dragAnchor.current
    if (anchor?.pointerId === event.pointerId) dragAnchor.current = null
    sheet.ref.current?.closest<HTMLElement>('.homeScroll')?.removeAttribute('data-sheet-dragging')
    setHeroOpacity(cancelled ? (stage === 'raised' ? 1 : 0) : (stage === 'raised' ? 0 : 1))
  }

  return {
    ...sheet,
    scrollerRef,
    stage,
    sheetHeight,
    toggle: () => setStage((current) => current === 'raised' ? 'normal' : 'raised'),
    onPointerDown,
    onPointerMove,
    onPointerUp: (event: ReactPointerEvent<HTMLButtonElement>) => finishPointer(event),
    onPointerCancel: (event: ReactPointerEvent<HTMLButtonElement>) => finishPointer(event, true),
  }
}

export default function HomeDetails() {
  const state = useMiraStore()
  const { activeProfileId, demoDateTime, toggleTodo, switchTab, pushScreen } = state
  const today = dateFromDateTime(demoDateTime)
  const dailyBuckets = selectDistanceBuckets(activeProfileId, 'day', state)
  const dailyRatio = selectGoodRatio(activeProfileId, 'day', state)
  const previousDate = addDays(today, -7)
  const previousDayRatio = selectGoodRatio(activeProfileId, { startDate: previousDate, endDate: previousDate }, state)
  const weekChange = dailyRatio === null || previousDayRatio === null ? null : dailyRatio - previousDayRatio
  const todos = selectTodayTodos(activeProfileId, state).filter((todo) => !todo.done)
  const nextAppointment = state.appointments
    .filter((appointment) => appointment.profileId === activeProfileId && appointment.status === 'scheduled' && appointment.at > demoDateTime)
    .sort((a, b) => a.at.localeCompare(b.at))[0]
  const nextAppointmentDate = nextAppointment && dateFromDateTime(nextAppointment.at)
  const devices = selectDeviceTotals(activeProfileId, 'day', state)
    .filter((device) => device.totalMin > 0)
    .sort((left, right) => DEVICE_ORDER.indexOf(left.deviceId) - DEVICE_ORDER.indexOf(right.deviceId))
  const bucketByHour = new Map(dailyBuckets.map((bucket) => [Number(bucket.key), bucket]))
  const timelineSegments: TimelineSegment[] = []
  for (let hour = DAY_START_HOUR; hour < DAY_END_HOUR; hour += 1) {
    const bucket = bucketByHour.get(hour)
    const futureMinutes = Math.max(0, Math.min(60, bucket?.notYet ?? 60))
    const elapsedMinutes = 60 - futureMinutes
    const good = Math.min(bucket?.good ?? 0, elapsedMinutes)
    const tooClose = Math.min(bucket?.tooClose ?? 0, Math.max(0, elapsedMinutes - good))
    const unmeasured = Math.max(0, elapsedMinutes - good - tooClose)
    const start = (hour - DAY_START_HOUR) * 60
    let cursor = start
    appendTimelineSegment(timelineSegments, 'good', cursor, good)
    cursor += good
    appendTimelineSegment(timelineSegments, 'tooClose', cursor, tooClose)
    cursor += tooClose
    appendTimelineSegment(timelineSegments, 'unmeasured', cursor, unmeasured)
    cursor += unmeasured
    appendTimelineSegment(timelineSegments, 'future', cursor, futureMinutes)
  }
  const alertEvents = state.distanceEvents.filter((event) =>
    event.profileId === activeProfileId && event.at.slice(0, 10) === today && event.type === 'alert',
  )
  const changeLabel = formatChange(weekChange)
  const changeClass = weekChange !== null && weekChange < 0 ? styles.changeNegative : styles.changePositive
  const openRecords = () => switchTab('records')
  const sheet = useHomeSheet()
  const [confirmReset, setConfirmReset] = useState(false)

  return (
    <section
    ref={sheet.ref}
      className={`${styles.details} ${sheet.dragging ? styles.dragging : ''} ${sheet.stage === 'raised' ? styles.raised : ''}`}
      data-node-id="5:1309"
      data-stage={sheet.stage}
      aria-label="ホームの詳細"
      style={{ ...sheet.style, height: sheet.sheetHeight }}
      onWheel={sheet.onWheel}
      onClickCapture={sheet.onClickCapture}
    >
      <button
        className={styles.sheetHandle}
        type="button"
        aria-label={sheet.stage === 'raised' ? '直近の記録を下げる' : '直近の記録を引き上げる'}
        aria-expanded={sheet.stage === 'raised'}
        onClick={sheet.toggle}
        onPointerDown={sheet.onPointerDown}
        onPointerMove={sheet.onPointerMove}
        onPointerUp={sheet.onPointerUp}
        onPointerCancel={sheet.onPointerCancel}
      />
      <div className={styles.scroller} ref={sheet.scrollerRef}>
      <section className={styles.section} aria-labelledby="home-today-record-title">
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle} id="home-today-record-title">今日の記録</h2>
          <button className={styles.headerAction} type="button" onClick={openRecords} aria-label="記録タブを開く"><ChevronIcon /></button>
        </div>
        <div className={styles.recordCard} data-node-id="5:1315">
          <div className={styles.recordSummary}>
            <div className={styles.scoreGroup}>
              <p className={styles.score}>{formatPercent(dailyRatio)}</p>
              {changeLabel && <div className={styles.weekComparison} title="先週の同じ曜日との比較"><span className={changeClass}>{changeLabel}</span><span>先週より</span></div>}
            </div>
            <div className={styles.legend} aria-label="距離の状態">
              <span className={styles.legendItem}><i className={styles.goodMarker} /><span>目にやさしい</span></span>
              <span className={styles.legendItem}><i className={styles.closeMarker} /><span>近すぎる</span></span>
            </div>
          </div>
          <div className={styles.timeline} role="img" aria-label="今日の距離記録。紫は目にやさしい距離、オレンジは近すぎる距離、灰色は未計測、縞模様はこれからの時間です。">
            <div className={styles.timelineTrack} data-node-id="5:1596" aria-hidden="true">
              {timelineSegments.map((segment) => (
                <i
                  className={`${styles.timelineSegment} ${styles[`timeline${segment.status[0].toUpperCase()}${segment.status.slice(1)}`]}`}
                  key={`${segment.status}-${segment.start}`}
                  style={{ left: `${(segment.start / TIMELINE_MINUTES) * 100}%`, width: `${((segment.end - segment.start) / TIMELINE_MINUTES) * 100}%` }}
                />
              ))}
              {alertEvents.map((event) => {
                const [hour, minute] = event.at.slice(11, 16).split(':').map(Number)
                const eventMinute = (hour - DAY_START_HOUR) * 60 + minute
                if (eventMinute < 0 || eventMinute > TIMELINE_MINUTES) return null
                return <i className={styles.timelineEvent} key={event.id} style={{ left: `${(eventMinute / TIMELINE_MINUTES) * 100}%` }} />
              })}
            </div>
            <div className={styles.timelineLabels} aria-hidden="true"><span>6:00</span><span>12:00</span><span>18:00</span><span>0:00</span></div>
          </div>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="home-todo-title">
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle} id="home-todo-title">やることリスト</h2>
          <button className={styles.headerAction} type="button" onClick={openRecords} aria-label="記録タブを開く"><ChevronIcon /></button>
        </div>
        {(todos.length > 0 || nextAppointment) && <div className={styles.todoCard}>
          {todos.map((todo, index) => {
            const copy = getTodoCopy(todo.kind, todo.refId, todo.title)
            const icon = <span className={styles.todoIcon}>{todo.kind === 'medication' ? <PipetteIcon /> : <ScanIcon />}</span>
            const scanPrompt = todo.id === `${activeProfileId}-scan-follow-up`
            const rowClass = `${styles.todoRow} ${index < todos.length - 1 || nextAppointment ? styles.todoRowBorder : ''}`

            if (todo.kind === 'medication' || todo.kind === 'custom' || (todo.kind === 'scanFollowUp' && !scanPrompt)) {
              return <div className={rowClass} key={todo.id}>
                {icon}
                <span className={styles.todoCopy}><span className={styles.todoTitle}>{copy.title}</span><span className={styles.todoSubtitle}>{copy.subtitle}</span></span>
                <button className={styles.todoCheckbox} type="button" onClick={() => toggleTodo(todo.id)} aria-label={`${copy.title}を完了する`} aria-pressed={todo.done} />
              </div>
            }

            return <button className={`${styles.todoNavigation} ${rowClass}`} key={todo.id} type="button" onClick={() => scanPrompt ? pushScreen('scan-camera') : switchTab('consultation')} aria-label={`${copy.title}を開く`}>
              {icon}
              <span className={styles.todoCopy}>
                <span className={styles.todoHeading}><span className={styles.todoTitle}>{copy.title}</span>{todo.kind === 'scanFollowUp' && <span className={styles.newBadge}>NEW</span>}</span>
                {copy.subtitle && <span className={styles.todoSubtitle}>{copy.subtitle}</span>}
              </span>
              <ChevronIcon className={styles.todoChevron} />
            </button>
          })}
          {nextAppointment && nextAppointmentDate && nextAppointmentDate !== today && (
            <button className={`${styles.todoNavigation} ${styles.todoRow}`} type="button" onClick={() => switchTab('consultation')}>
              <span className={styles.todoCopy}>
                <span className={styles.todoTitle}>{nextAppointment.clinicName}の予約</span>
                <span className={styles.todoSubtitle}>
                  {Number(nextAppointmentDate.slice(5, 7))}/{Number(nextAppointmentDate.slice(8, 10))}（{'日月火水木金土'[dayOfWeek(nextAppointmentDate)]}） {nextAppointment.at.slice(11, 16)}
                </span>
              </span>
              <ChevronIcon className={styles.todoChevron} />
            </button>
          )}
        </div>}
      </section>

      <section className={styles.section} aria-labelledby="home-device-title">
        <div className={styles.deviceSectionHeader}>
          <h2 className={styles.sectionTitle} id="home-device-title">デバイス別の記録</h2>
          <button className={styles.addDevice} type="button" onClick={openRecords}><span className={styles.addIcon} aria-hidden="true" /><span>デバイスを追加</span></button>
        </div>
        <div className={styles.deviceCard} data-node-id="5:1429">
          {devices.map((device, index) => {
            const closeIsDominant = device.tooCloseMin > device.goodMin
            const iconSrc = `${import.meta.env.BASE_URL}assets/${device.icon}`
            return <div className={styles.deviceItem} key={device.deviceId}>
              <button className={styles.deviceRow} type="button" onClick={openRecords} aria-label={`${device.name}の記録を開く`}>
                <span className={styles.deviceIconCircle} data-device={device.deviceId}><img src={iconSrc} alt="" /></span>
                <span className={styles.deviceDetails}>
                  <span className={styles.deviceHeader}>
                    <span className={styles.deviceNameGroup}>{closeIsDominant && <AlertIcon />}<span className={styles.deviceName}>{device.name}</span><ChevronIcon className={styles.deviceChevron} /></span>
                    <DeviceGoodTime minutes={device.goodMin} />
                  </span>
                  <span className={styles.deviceUsageBar} aria-label={`目にやさしい距離 ${formatDuration(device.goodMin)}、近すぎる ${formatDuration(device.tooCloseMin)}、未計測 ${formatDuration(device.unmeasuredMin)}`}>
                    {device.goodMin > 0 && <i className={styles.deviceGoodSegment} style={{ flexGrow: device.goodMin }} />}
                    {device.tooCloseMin > 0 && <i className={styles.deviceCloseSegment} style={{ flexGrow: device.tooCloseMin }} />}
                    {device.unmeasuredMin > 0 && <i className={styles.deviceUnmeasuredSegment} style={{ flexGrow: device.unmeasuredMin }} />}
                  </span>
                  <span className={styles.deviceSummary}><span>{formatDuration(device.totalMin)}のうち</span><span className={styles.goodDistanceLabel}>目にやさしい距離</span></span>
                </span>
              </button>
              {index < devices.length - 1 && <span className={styles.deviceDivider} />}
            </div>
          })}
        </div>
      </section>
        <Pressable className={styles.resetDemo} onClick={() => setConfirmReset(true)}>デモデータをリセット</Pressable>
      </div>
      <DemoResetSheet open={confirmReset} onClose={() => setConfirmReset(false)} onReset={() => {
        if (sheet.stage === 'raised') sheet.toggle()
      }} />
    </section>
  )
}
