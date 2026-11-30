import { selectDeviceTotals, selectDistanceBuckets, selectGoodRatio, selectTodayTodos } from '../../store/selectors'
import { useMiraStore } from '../../store/useMiraStore'
import type { DeviceId, TodoKind } from '../../types'
import { addDays, dateFromDateTime, startOfWeek } from '../../utils/date'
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

function IconPlaceholder({ label }: { label: string }) {
  return <span className={styles.iconPlaceholder} role="img" aria-label={`${label}アイコン素材待ち`} />
}

function AlertIcon() {
  return <svg className={styles.alertIcon} aria-hidden="true" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeWidth="1.5" /><path d="M8 4.5v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /><circle cx="8" cy="11.25" r="0.75" fill="currentColor" /></svg>
}

function getTodoCopy(kind: TodoKind, refId: string | undefined, title: string) {
  if (kind === 'medication') {
    const slot = refId?.slice(refId.lastIndexOf('_') + 1)
    if (slot === 'night') return { title: '寝る前の点眼', subtitle: '夜の点眼' }
    if (slot === 'noon') return { title: '昼の点眼', subtitle: '昼の点眼' }
    if (slot === 'morning') return { title: '朝の点眼', subtitle: '朝の点眼' }
  }
  if (kind === 'scanFollowUp') return { title, subtitle: 'カメラでスキャンする' }
  if (kind === 'appointment') return { title, subtitle: '予約を確認する' }
  return { title, subtitle: '' }
}

export default function HomeDetails() {
  const state = useMiraStore()
  const { activeProfileId, demoDateTime, toggleTodo, switchTab, pushScreen } = state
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
  const devices = selectDeviceTotals(activeProfileId, 'day', state)
    .sort((left, right) => DEVICE_ORDER.indexOf(left.deviceId) - DEVICE_ORDER.indexOf(right.deviceId))
  const bucketByHour = new Map(dailyBuckets.map((bucket) => [Number(bucket.key), bucket]))
  const changeLabel = formatChange(weekChange)
  const changeClass = weekChange !== null && weekChange < 0 ? styles.changeNegative : styles.changePositive
  const openRecords = () => switchTab('records')

  return (
    <section className={styles.details} data-node-id="5:1309" aria-label="ホームの詳細">
      <div className={styles.sheetHandle} aria-hidden="true" />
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
        {todos.length > 0 && <div className={styles.todoCard}>
          {todos.map((todo, index) => {
            const copy = getTodoCopy(todo.kind, todo.refId, todo.title)
            const iconLabel = todo.kind === 'medication' ? '点眼' : 'スキャン'
            const icon = <span className={styles.todoIcon}><IconPlaceholder label={iconLabel} /></span>
            const rowClass = `${styles.todoRow} ${index < todos.length - 1 ? styles.todoRowBorder : ''}`

            if (todo.kind === 'medication') {
              return <div className={rowClass} key={todo.id}>
                {icon}
                <span className={styles.todoCopy}><span className={styles.todoTitle}>{copy.title}</span><span className={styles.todoSubtitle}>{copy.subtitle}</span></span>
                <button className={styles.todoCheckbox} type="button" onClick={() => toggleTodo(todo.id)} aria-label={`${copy.title}を完了する`} aria-pressed={todo.done} />
              </div>
            }

            return <button className={`${styles.todoNavigation} ${rowClass}`} key={todo.id} type="button" onClick={() => todo.kind === 'scanFollowUp' ? pushScreen('scan') : switchTab('consultation')} aria-label={`${copy.title}を開く`}>
              {icon}
              <span className={styles.todoCopy}>
                <span className={styles.todoHeading}><span className={styles.todoTitle}>{copy.title}</span>{todo.kind === 'scanFollowUp' && <span className={styles.newBadge}>NEW</span>}</span>
                {copy.subtitle && <span className={styles.todoSubtitle}>{copy.subtitle}</span>}
              </span>
              <ChevronIcon className={styles.todoChevron} />
            </button>
          })}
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
    </section>
  )
}
