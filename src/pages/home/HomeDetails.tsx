import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import Pressable from '../../components/common/Pressable'
import Sheet from '../../components/common/Sheet'
import { selectDeviceTotals, selectDistanceBuckets, selectGoodRatio, selectTodayTodos } from '../../store/selectors'
import { useMiraStore } from '../../store/useMiraStore'
import type { DeviceId, TodoKind } from '../../types'
import { addDays, dateFromDateTime, dayOfWeek, startOfWeek } from '../../utils/date'
import styles from './HomeDetails.module.css'

const DAY_START_HOUR = 6
const DAY_END_HOUR = 24
const DEVICE_ORDER: DeviceId[] = ['mira', 'tablet', 'smartphone']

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
  return `${rounded >= 0 ? '+' : ''}${rounded.toFixed(1)}%`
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
    // 時刻はデモ seed の点眼時刻（朝8:00・昼12:00・夜21:00）。Figma 5:1411「寝る前の点眼 21:00」
    if (slot === 'night') return { title: '寝る前の点眼', subtitle: '21:00' }
    if (slot === 'noon') return { title: '昼の点眼', subtitle: '12:00' }
    if (slot === 'morning') return { title: '朝の点眼', subtitle: '08:00' }
  }
  if (kind === 'scanFollowUp' && title === '眼科検診の結果を登録') return { title, subtitle: 'カメラでスキャンする' }
  if (kind === 'appointment') return { title, subtitle: '予約を確認する' }
  return { title, subtitle: '' }
}

/** PCでは .appShell が縮小表示されるため、画面上のpxを内部pxに直す */
function pageScale(el: HTMLElement) {
  return el.offsetWidth > 0 ? el.getBoundingClientRect().width / el.offsetWidth || 1 : 1
}

type SheetStage = 'normal' | 'raised'
const DRAG_THRESHOLD = 6
const FLICK_VELOCITY = 0.45 // px/ms
const RAISED_SHEET_TOP = 99 // Figma 5:1278

/**
 * H07 「直近の記録」シートの2段階吸着（通常 ⇔ 引き上げ）。
 * 親の .homeScroll（App側）はスクロールを止め、シート自身が引き上げ時だけスクロールする。
 * offset = 0 で通常位置、offset = -travel で引き上げ位置。
 */
function useSheetStages() {
  const sheetRef = useRef<HTMLElement>(null)
  const scrollerRef = useRef<HTMLDivElement>(null)
  const [stage, setStage] = useState<SheetStage>('normal')
  const [travel, setTravel] = useState(0)
  const [sheetHeight, setSheetHeight] = useState<number | undefined>()
  const [dragY, setDragY] = useState<number | null>(null) // ドラッグ中の offset（負）
  const drag = useRef<{ id: number; startY: number; startOffset: number; moved: boolean; samples: { t: number; y: number }[] } | null>(null)
  const suppressClick = useRef(false)
  const lastWheel = useRef(0)

  const measure = useCallback(() => {
    const sheet = sheetRef.current
    const parent = sheet?.offsetParent as HTMLElement | null
    if (!sheet || !parent) return
    const raisedTop = RAISED_SHEET_TOP
    setTravel(Math.max(0, sheet.offsetTop - raisedTop))
    setSheetHeight(Math.max(0, parent.clientHeight - raisedTop))
  }, [])

  // 上部コンテンツやビューポートのサイズ変化を追う。
  useLayoutEffect(() => {
    const sheet = sheetRef.current
    const parent = sheet?.offsetParent as HTMLElement | null
    if (!sheet || !parent) return
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(parent)
    Array.from(parent.children).forEach((child) => { if (child !== sheet) observer.observe(child) })
    return () => observer.disconnect()
  }, [measure])

  useEffect(() => {
    if (stage === 'normal' && scrollerRef.current) scrollerRef.current.scrollTop = 0
  }, [stage])

  const targetOffset = stage === 'raised' ? -travel : 0
  const offset = dragY ?? targetOffset

  const settle = (next: SheetStage) => { setDragY(null); setStage(next) }

  const beginDrag = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType === 'mouse' && event.button > 0) return
    drag.current = { id: event.pointerId, startY: event.clientY, startOffset: targetOffset, moved: false, samples: [{ t: event.timeStamp, y: event.clientY }] }
    if (event.target instanceof Element) event.target.setPointerCapture(event.pointerId)
  }

  const moveDrag = (event: ReactPointerEvent<HTMLElement>) => {
    const d = drag.current
    if (!d || d.id !== event.pointerId) return
    const delta = (event.clientY - d.startY) / pageScale(event.currentTarget)
    if (!d.moved) {
      if (Math.abs(delta) < DRAG_THRESHOLD) return
      d.moved = true
    }
    d.samples.push({ t: event.timeStamp, y: event.clientY })
    if (d.samples.length > 6) d.samples.shift()
    setDragY(Math.min(0, Math.max(-travel, d.startOffset + delta)))
  }

  const endDrag = (event: ReactPointerEvent<HTMLElement>) => {
    const d = drag.current
    if (!d || d.id !== event.pointerId) return
    drag.current = null
    if (!d.moved) return
    suppressClick.current = true
    window.setTimeout(() => { suppressClick.current = false }, 0)
    const first = d.samples[0]
    const last = d.samples[d.samples.length - 1]
    const dt = Math.max(1, last.t - first.t)
    const velocity = (last.y - first.y) / dt / pageScale(event.currentTarget) // 負 = 上向き
    const current = Math.min(0, Math.max(-travel, d.startOffset + (event.clientY - d.startY) / pageScale(event.currentTarget)))
    if (Math.abs(velocity) > FLICK_VELOCITY) settle(velocity < 0 ? 'raised' : 'normal')
    else settle(current < -travel / 2 ? 'raised' : 'normal')
  }

  const cancelDrag = (event: ReactPointerEvent<HTMLElement>) => {
    if (drag.current?.id !== event.pointerId) return
    drag.current = null
    setDragY(null)
  }

  const handlers = { onPointerDown: beginDrag, onPointerMove: moveDrag, onPointerUp: endDrag, onPointerCancel: cancelDrag }

  const toggle = () => setStage((current) => (current === 'raised' ? 'normal' : 'raised'))

  // マウスホイール：通常位置で下へ回す＝引き上げ、引き上げ中に先頭でさらに上へ回す＝下げる
  const onWheel = (event: React.WheelEvent<HTMLElement>) => {
    const now = event.timeStamp
    if (now - lastWheel.current < 400) return
    if (stage === 'normal' && event.deltaY > 4) { lastWheel.current = now; settle('raised') }
    else if (stage === 'raised' && event.deltaY < -4 && (scrollerRef.current?.scrollTop ?? 0) <= 0) { lastWheel.current = now; settle('normal') }
  }

  const onClickCapture = (event: React.MouseEvent) => {
    if (suppressClick.current) { event.stopPropagation(); event.preventDefault() }
  }

  return { sheetRef, scrollerRef, stage, offset, sheetHeight, dragging: dragY !== null, handlers, toggle, onWheel, onClickCapture }
}

export default function HomeDetails() {
  const state = useMiraStore()
  const { activeProfileId, demoDateTime, toggleTodo, switchTab, pushScreen, resetDemo } = state
  const today = dateFromDateTime(demoDateTime)
  const dailyBuckets = selectDistanceBuckets(activeProfileId, 'day', state)
  const dailyRatio = selectGoodRatio(activeProfileId, 'day', state)
  const currentWeekRatio = selectGoodRatio(activeProfileId, 'week', state)
  const weekStart = startOfWeek(today)
  const previousWeekRatio = selectGoodRatio(activeProfileId, {
    startDate: addDays(weekStart, -7),
    endDate: addDays(weekStart, -1),
  }, state)
  const weekChange = currentWeekRatio === null || previousWeekRatio === null ? null : currentWeekRatio - previousWeekRatio
  const todos = selectTodayTodos(activeProfileId, state).filter((todo) => !todo.done)
  const nextAppointment = state.appointments
    .filter((appointment) => appointment.profileId === activeProfileId && appointment.status === 'scheduled' && appointment.at > demoDateTime)
    .sort((a, b) => a.at.localeCompare(b.at))[0]
  const nextAppointmentDate = nextAppointment && dateFromDateTime(nextAppointment.at)
  const devices = selectDeviceTotals(activeProfileId, 'day', state)
    .sort((left, right) => DEVICE_ORDER.indexOf(left.deviceId) - DEVICE_ORDER.indexOf(right.deviceId))
  const bucketByHour = new Map(dailyBuckets.map((bucket) => [Number(bucket.key), bucket]))
  const changeLabel = formatChange(weekChange)
  const changeClass = weekChange !== null && weekChange < 0 ? styles.changeNegative : styles.changePositive
  const openRecords = () => switchTab('records')
  const sheet = useSheetStages()
  const [confirmReset, setConfirmReset] = useState(false)

  return (
    <section
      ref={sheet.sheetRef}
      className={`${styles.details} ${sheet.dragging ? styles.dragging : ''} ${sheet.stage === 'raised' ? styles.raised : ''}`}
      data-node-id="5:1309"
      data-stage={sheet.stage}
      aria-label="ホームの詳細"
      style={{ transform: `translateY(${sheet.offset}px)`, height: sheet.sheetHeight }}
      onWheel={sheet.onWheel}
      onClickCapture={sheet.onClickCapture}
      {...(sheet.stage === 'normal' ? sheet.handlers : {})}
    >
      <button
        className={styles.sheetHandle}
        type="button"
        aria-label={sheet.stage === 'raised' ? '直近の記録を下げる' : '直近の記録を引き上げる'}
        aria-expanded={sheet.stage === 'raised'}
        onClick={sheet.toggle}
        {...(sheet.stage === 'raised' ? sheet.handlers : {})}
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
              {changeLabel && <div className={styles.weekComparison}><span className={changeClass}>{changeLabel}</span><span>先週より</span></div>}
            </div>
            <div className={styles.legend} aria-label="距離の状態">
              <span className={styles.legendItem}><i className={styles.goodMarker} /><span>目にやさしい</span></span>
              <span className={styles.legendItem}><i className={styles.closeMarker} /><span>近すぎる</span></span>
            </div>
          </div>
          <div className={styles.timeline} role="img" aria-label="今日の距離記録。紫は目にやさしい距離、オレンジは近すぎる距離、灰色は未計測、縞模様はこれからの時間です。">
            <div className={styles.timelineTrack}>
              {Array.from({ length: DAY_END_HOUR - DAY_START_HOUR }, (_, index) => {
                const hour = DAY_START_HOUR + index
                const bucket = bucketByHour.get(hour)
                const futureMinutes = bucket?.notYet ?? 0
                const elapsedMinutes = 60 - futureMinutes
                const good = Math.min(bucket?.good ?? 0, elapsedMinutes)
                const tooClose = Math.min(bucket?.tooClose ?? 0, Math.max(0, elapsedMinutes - good))
                const recordedUnmeasured = Math.min(bucket?.unmeasured ?? 0, Math.max(0, elapsedMinutes - good - tooClose))
                const noRecord = Math.max(0, elapsedMinutes - good - tooClose - recordedUnmeasured)
                const unmeasured = recordedUnmeasured + noRecord
                const statusTotal = good + tooClose + unmeasured + futureMinutes

                return (
                  <span className={styles.timelineHour} key={hour} title={`${hour}:00 — 目にやさしい ${formatDuration(good)}、近すぎる ${formatDuration(tooClose)}、未計測 ${formatDuration(unmeasured)}${futureMinutes > 0 ? `、これから ${formatDuration(futureMinutes)}` : ''}`} aria-hidden="true">
                    {good > 0 && <i className={styles.timelineGood} style={{ flexGrow: good }} />}
                    {tooClose > 0 && <i className={styles.timelineClose} style={{ flexGrow: tooClose }} />}
                    {unmeasured > 0 && <i className={styles.timelineUnmeasured} style={{ flexGrow: unmeasured }} />}
                    {futureMinutes > 0 && <i className={styles.timelineFuture} style={{ flexGrow: futureMinutes }} />}
                    {statusTotal === 0 && <i className={styles.timelineUnmeasured} />}
                  </span>
                )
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
      <Sheet open={confirmReset} onClose={() => setConfirmReset(false)} title="デモデータをリセット">
        <p>点眼記録・予約・メモなどを初期状態に戻しますか？</p>
        <Pressable className={styles.resetDemo} onClick={() => {
          resetDemo()
          setConfirmReset(false)
          if (sheet.stage === 'raised') sheet.toggle()
        }}>初期状態に戻す</Pressable>
        <Pressable className={styles.resetDemo} onClick={() => setConfirmReset(false)}>キャンセル</Pressable>
      </Sheet>
    </section>
  )
}
