import { useEffect, useMemo, useRef, useState, type CSSProperties, type TouchEvent } from 'react'
import type { DoseSlot, ProfileId } from '../../types'
import { selectDoseStatus, selectRemaining, selectYearHeatmap } from '../../store/selectors'
import { useMiraStore } from '../../store/useMiraStore'
import DoseRing from '../../components/calendar/DoseRing'
import { getSheetOffsetForFigmaTop, getSheetOffsetForProtectedBottom, useSheetDrag } from '../../components/common/useSheetDrag'
import { DOSE_SLOT_LABEL, DOSE_SLOT_TIME, doseSlotsOnDate, scheduleActiveFrom } from '../../utils/medication'
import styles from './MedicationPage.module.css'
import { SegmentedControl } from 'glisse'
import GlassButton from '../../components/common/GlassButton'
import { Icon } from '../../components/icons/Icon'
import { useCountUp } from '../../utils/useCountUp'

const PROFILE_ORDER: ProfileId[] = ['yuki', 'aki']
const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土']

function RemainingDays({ scheduleId, days }: { scheduleId: string; days: number }) {
  const count = useCountUp(days)
  return <b data-testid={`medication-remaining-${scheduleId}`}>{Math.round(count)}</b>
}

function RemainingPercent({ scheduleId, percent }: { scheduleId: string; percent: number }) {
  const count = useCountUp(percent)
  return <span data-testid={`medication-remaining-percent-${scheduleId}`}>{Math.round(count)}%</span>
}

type CalendarCell = { date: string; day: number; inMonth: boolean }
type MonthValue = { year: number; month: number }

function dateKey(year: number, month: number, day: number) {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

function monthCells({ year, month }: MonthValue): CalendarCell[] {
  const firstWeekday = new Date(year, month - 1, 1).getDay()
  const dayCount = new Date(year, month, 0).getDate()
  const count = Math.ceil((firstWeekday + dayCount) / 7) * 7
  const first = new Date(year, month - 1, 1 - firstWeekday)
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(first.getFullYear(), first.getMonth(), first.getDate() + index)
    const cellYear = date.getFullYear()
    const cellMonth = date.getMonth() + 1
    const day = date.getDate()
    return { date: dateKey(cellYear, cellMonth, day), day, inMonth: cellMonth === month }
  })
}

function monthLabel(date: string) {
  const [, month, day] = date.split('-').map(Number)
  return `${month}月${day}日`
}

function calendarDateStatus(profileId: ProfileId, date: string) {
  return selectDoseStatus(profileId, date)
}

function dateGridWeekOffset(month: MonthValue) {
  return new Date(month.year, month.month - 1, 1).getDay()
}

function monthChange(month: MonthValue, delta: number): MonthValue {
  const date = new Date(month.year, month.month - 1 + delta, 1)
  return { year: date.getFullYear(), month: date.getMonth() + 1 }
}

export function MedicationPage() {
  const state = useMiraStore()
  const profileId = state.activeProfileId
  const profile = state.profiles.find((item) => item.id === profileId)
  const today = state.demoDateTime.slice(0, 10)
  const todayParts = today.split('-').map(Number)
  const [view, setView] = useState<'month' | 'year'>('month')
  const [visibleMonth, setVisibleMonth] = useState<MonthValue>({ year: todayParts[0], month: todayParts[1] })
  const [selectedDate, setSelectedDate] = useState(today)
  const [expanded, setExpanded] = useState(false)
  const collapsedSheetOffset = useRef<number | null>(null)
  const [completedAnimation, setCompletedAnimation] = useState(false)
  const [slideDirection, setSlideDirection] = useState<'next' | 'prev' | null>(null)
  const previousCompletion = useRef<{ key: string; full: boolean } | null>(null)
  const heatSeen = useRef<Map<string, string>>(new Map())
  const [heatTodayOverride, setHeatTodayOverride] = useState<string | null>(null)
  const sheetScrollRef = useRef<HTMLDivElement | null>(null)
  const sheet = useSheetDrag<HTMLElement>({
    expanded,
    onExpandedChange: setExpanded,
    scrollerRef: sheetScrollRef,
    layoutKey: `${profileId}|${view}|${visibleMonth.year}-${visibleMonth.month}`,
    getStops: (element) => {
      const protectedSelector = view === 'year'
        ? '[data-sheet-stop="medication-year"]'
        : '[data-sheet-stop="medication-month"]'
      if (!expanded || collapsedSheetOffset.current === null) {
        const nextOffset = getSheetOffsetForProtectedBottom(element, protectedSelector, 32, 616) // Figma 18:5090/20:12444 → 18:5168: 32px
        if (!expanded) collapsedSheetOffset.current = nextOffset
      }
      return {
        collapsed: collapsedSheetOffset.current ?? getSheetOffsetForFigmaTop(element, 616),
        expanded: getSheetOffsetForFigmaTop(element, 240), // Figma 18:6782
      }
    },
  })
  useEffect(() => {
    if (!expanded && sheetScrollRef.current) sheetScrollRef.current.scrollTop = 0
  }, [expanded])
  const touchStart = useRef<{ x: number; y: number } | null>(null)
  const activeSchedules = state.medicationSchedules.filter((schedule) => schedule.profileId === profileId && scheduleActiveFrom(schedule) <= selectedDate)
  const selectedStatus = selectDoseStatus(profileId, selectedDate, state)
  const yearDates = selectYearHeatmap(profileId, visibleMonth.year, state)
  const yearDateMap = useMemo(() => new Map(yearDates.map((item) => [item.date, item])), [yearDates])
  const activeProfileIndex = PROFILE_ORDER.indexOf(profileId)
  const displayedName = profile?.displayName ?? 'プロフィール'
  const activeDisplay = selectedDate === today ? '今日の目薬' : `${monthLabel(selectedDate)}の点眼記録`
  const medicationsById = new Map(state.medications.map((item) => [item.id, item]))
  const fullToday = selectedStatus.planned > 0 && selectedStatus.taken === selectedStatus.planned

  // D02: 1日分がすべて完了した瞬間だけ1回跳ねる（初回表示・プロフィール切替・日付移動では跳ねない）
  const scheduleKey = activeSchedules.map((item) => `${item.id}:${item.timesPerDay}`).join(',')
  useEffect(() => {
    const key = `${profileId}_${selectedDate}_${scheduleKey}`
    const previous = previousCompletion.current
    previousCompletion.current = { key, full: fullToday }
    if (!fullToday) setCompletedAnimation(false)
    if (!previous || previous.key !== key || previous.full || !fullToday || selectedDate !== today) return
    const start = window.setTimeout(() => setCompletedAnimation(true), 320)
    const end = window.setTimeout(() => setCompletedAnimation(false), 320 + 340)
    return () => {
      window.clearTimeout(start)
      window.clearTimeout(end)
    }
  }, [fullToday, selectedDate, today, profileId, scheduleKey])

  // D07: 年表示を開いたとき、最後に見た当日マスの状態から今の状態へ色を変える
  const todayHeatKey = `${profileId}_${today}`
  const todayHeatNow = (() => {
    const status = yearDateMap.get(today)
    return status ? `${status.taken}/${status.planned}` : ''
  })()
  const todayHeatNowRef = useRef(todayHeatNow)
  todayHeatNowRef.current = todayHeatNow
  useEffect(() => {
    if (!heatSeen.current.has(todayHeatKey)) heatSeen.current.set(todayHeatKey, todayHeatNowRef.current)
  }, [todayHeatKey])
  useEffect(() => {
    if (view !== 'year') return
    const seen = heatSeen.current.get(todayHeatKey)
    if (seen === undefined || seen === todayHeatNowRef.current) return
    setHeatTodayOverride(seen)
    const timer = window.setTimeout(() => setHeatTodayOverride(null), 60)
    return () => window.clearTimeout(timer)
  }, [view, todayHeatKey])
  useEffect(() => {
    if (view === 'year' && heatTodayOverride === null) heatSeen.current.set(todayHeatKey, todayHeatNow)
  }, [view, todayHeatKey, todayHeatNow, heatTodayOverride])

  if (!profile) return null

  const cells = monthCells(visibleMonth)
  // 展開時は選択中の日がある週を見せる（無ければ最終週）
  const selectedCellIndex = cells.findIndex((cell) => cell.date === selectedDate)
  const expandedWeek = selectedCellIndex >= 0 ? Math.floor(selectedCellIndex / 7) : cells.length / 7 - 1
  const toggleDose = (scheduleId: string, slot: DoseSlot) => {
    state.toggleDose(scheduleId, selectedDate, slot)
  }
  const selectProfile = (delta: number) => {
    const nextIndex = (activeProfileIndex + delta + PROFILE_ORDER.length) % PROFILE_ORDER.length
    const nextProfile = PROFILE_ORDER[nextIndex]
    state.setActiveProfile(nextProfile)
    setSlideDirection(null)
    setSelectedDate(today)
    setVisibleMonth({ year: todayParts[0], month: todayParts[1] })
  }
  const moveMonth = (delta: number) => {
    setSlideDirection(delta > 0 ? 'next' : 'prev')
    setVisibleMonth((current) => monthChange(current, delta))
  }
  const onTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    const touch = event.changedTouches[0]
    touchStart.current = touch ? { x: touch.clientX, y: touch.clientY } : null
  }
  const onTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    if (touchStart.current === null) return
    const touch = event.changedTouches[0]
    if (touch) {
      const deltaX = touch.clientX - touchStart.current.x
      const deltaY = touch.clientY - touchStart.current.y
      if (Math.abs(deltaX) > 48 && Math.abs(deltaX) > Math.abs(deltaY)) moveMonth(deltaX < 0 ? 1 : -1)
    }
    touchStart.current = null
  }
  const onTouchCancel = () => { touchStart.current = null }

  return (
    <main className={`${styles.page} ${expanded ? styles.expanded : ''}`} data-node-id={expanded ? '18:6699' : '18:4742'} data-screen="medication">
      <div className="mira-top-glass" aria-hidden="true" />
      <div className={styles.pageHeader}>
        <h1>目薬</h1>
        <img className={styles.avatar} src={`${import.meta.env.BASE_URL}assets/${profile.avatar}`} alt={`${displayedName}のプロフィール`} />
      </div>

      <section className={`${styles.calendarSection} ${view === 'year' ? styles.yearView : ''}`} aria-label="点眼カレンダー">
        <div className={styles.calendarHeading} data-node-id="20:8127">
          <div className={styles.periodTitle} data-node-id="20:8128">
            {view === 'month' ? <><strong>{visibleMonth.month}月</strong><span>{visibleMonth.year}</span></> : <><strong>{visibleMonth.year}年</strong></>}
          </div>
          <SegmentedControl
            className={styles.segmentedControl}
            data-node-id="20:8134"
            aria-label="カレンダー表示"
            items={[{ value: 'month', label: '月' }, { value: 'year', label: '年' }]}
            value={view}
            onValueChange={(value) => {
              if (value === 'month' || value === 'year') setView(value)
            }}
            size="sm"
          />
        </div>

        {view === 'month' ? (
          <div className={styles.monthCalendar} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd} onTouchCancel={onTouchCancel}>
            <div className={styles.monthCalendarDays} data-node-id="20:8140">
              <div className={styles.weekdays} data-node-id="20:8141" aria-hidden="true">
                {WEEKDAYS.map((day) => <span key={day}>{day}</span>)}
              </div>
              <div className={styles.monthGridViewport} style={{ '--week-offset': dateGridWeekOffset(visibleMonth), '--week-count': cells.length / 7, '--expanded-offset': `${expandedWeek * 56}px` } as CSSProperties}>
                <div className={`${styles.monthGrid} ${slideDirection ? styles[slideDirection === 'next' ? 'slideNext' : 'slidePrev'] : ''}`} key={`${visibleMonth.year}-${visibleMonth.month}`}>
                  {cells.map((cell) => {
                    const status = calendarDateStatus(profileId, cell.date)
                    const isFuture = cell.date > today
                    return (
                      <button
                        key={cell.date}
                        type="button"
                        className={`${styles.dayCell} ${!cell.inMonth ? styles.outsideMonth : ''} ${isFuture ? styles.futureDate : ''}`}
                        aria-label={`${cell.date}、${status.taken}回完了、${status.planned}回予定`}
                        aria-pressed={selectedDate === cell.date}
                        onClick={() => {
                          setSelectedDate(cell.date)
                          if (!cell.inMonth) {
                            setSlideDirection(cell.date < dateKey(visibleMonth.year, visibleMonth.month, 1) ? 'prev' : 'next')
                            const [year, month] = cell.date.split('-').map(Number)
                            setVisibleMonth({ year, month })
                          }
                        }}
                      >
                        <DoseRing status={status} size={40} selected={selectedDate === cell.date} animate={completedAnimation && selectedDate === cell.date} centerLabel={String(cell.day)} label={`${cell.day}日 ${status.taken}/${status.planned}回`} />
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
            <div className={styles.monthControls} data-sheet-stop="medication-month">
              <GlassButton type="button" aria-label="前のプロフィール" onClick={() => selectProfile(-1)}><Chevron direction="left" /></GlassButton>
              <span>{displayedName}</span>
              <GlassButton type="button" aria-label="次のプロフィール" onClick={() => selectProfile(1)}><Chevron direction="right" /></GlassButton>
            </div>
          </div>
        ) : (
          <div className={styles.yearCalendar} data-node-id="35448:116743">
            {Array.from({ length: 12 }, (_, monthIndex) => {
              const month = monthIndex + 1
              const dayCount = new Date(visibleMonth.year, month, 0).getDate()
              const weekOffset = new Date(visibleMonth.year, month - 1, 1).getDay()
              return (
                <section className={styles.miniMonth} key={month} aria-label={`${month}月`}>
                  <h2>{month}月</h2>
                  <div className={styles.miniGrid}>
                    {Array.from({ length: Math.ceil((weekOffset + dayCount) / 7) * 7 }, (_, index) => {
                      const day = index - weekOffset + 1
                      if (day < 1 || day > dayCount) return <span className={styles.miniEmpty} key={`empty-${index}`} />
                      const date = dateKey(visibleMonth.year, month, day)
                      const status = yearDateMap.get(date) ?? calendarDateStatus(profileId, date)
                      const isToday = date === today
                      const shown = isToday && heatTodayOverride !== null ? heatTodayOverride.split('/').map(Number) : [status.taken, status.planned]
                      return (
                        <button
                          type="button"
                          key={date}
                          className={styles.heatDay}
                          data-kind={status.kind}
                          data-today={isToday ? 'true' : undefined}
                          data-partial-level={shown[1] > 0 && shown[0] > 0 && shown[0] < shown[1] ? (shown[0] / shown[1] <= 1 / 3 ? 'one-third' : 'two-thirds') : undefined}
                          data-completion={shown[1] === 0 ? 'none' : shown[0] === shown[1] ? 'full' : shown[0] > 0 ? 'partial' : 'empty'}
                          aria-label={`${date}、${status.taken}/${status.planned}回`}
                          onClick={() => {
                            setSlideDirection(null)
                            setVisibleMonth({ year: visibleMonth.year, month })
                            setSelectedDate(date)
                            setView('month')
                          }}
                        />
                      )
                    })}
                  </div>
                </section>
              )
            })}
          </div>
        )}
        {view === 'year' && (
          <div className={styles.yearControls} data-sheet-stop="medication-year">
            <GlassButton type="button" aria-label="前年" onClick={() => setVisibleMonth((current) => ({ ...current, year: current.year - 1 }))}><Chevron direction="left" /></GlassButton>
            <span>{displayedName}</span>
            <GlassButton type="button" aria-label="翌年" onClick={() => setVisibleMonth((current) => ({ ...current, year: current.year + 1 }))}><Chevron direction="right" /></GlassButton>
          </div>
        )}
      </section>

      {!expanded && (
        <div className={styles.profileSwitcher} aria-label="プロフィール切り替え">
          <GlassButton type="button" aria-label="前のプロフィール" onClick={() => selectProfile(-1)}><Chevron direction="left" /></GlassButton>
          <span>{displayedName}</span>
          <GlassButton type="button" aria-label="次のプロフィール" onClick={() => selectProfile(1)}><Chevron direction="right" /></GlassButton>
        </div>
      )}

      <section ref={sheet.ref} style={sheet.style} className={`${styles.sheet} ${sheet.dragging ? styles.dragging : ''}`} data-node-id={expanded ? '18:6782' : '18:5168'} data-testid="medication-sheet" aria-label="点眼内容">
        <button className={styles.sheetHandle} type="button" aria-label={expanded ? '点眼詳細を閉じる' : '点眼詳細を開く'} aria-expanded={expanded} onClick={() => setExpanded((value) => !value)}>
          <span data-node-id={expanded ? '18:6825' : '18:5849'} />
        </button>
        <div className={styles.sheetScroll} ref={sheetScrollRef} data-testid="medication-scroller">
          <div className={styles.sheetHeadingRow} data-node-id={expanded ? '18:6784' : '18:5171'}>
            <h2>{activeDisplay}</h2>
            <button type="button" className={styles.settingsLink} onClick={() => state.pushScreen('medication-settings')}>設定を変える <Chevron direction="right" /></button>
          </div>
          <div className={styles.doseList} data-node-id={expanded ? '18:6789' : '18:5176'}>
            {activeSchedules.flatMap((schedule) => [...doseSlotsOnDate(schedule, selectedDate)].sort((left, right) => {
              const takenOf = (slot: DoseSlot) => selectedStatus.slots.find((item) => item.scheduleId === schedule.id && item.slot === slot)?.taken ?? false
              // Figma: 未完了が上、完了は下で薄く表示
              return Number(takenOf(left)) - Number(takenOf(right)) || ['morning', 'noon', 'night'].indexOf(left) - ['morning', 'noon', 'night'].indexOf(right)
            }).map((slot) => {
              const slotStatus = selectedStatus.slots.find((item) => item.scheduleId === schedule.id && item.slot === slot)
              const isTaken = slotStatus?.taken ?? false
              const canEdit = selectedDate <= today
              return (
                <button
                  type="button"
                  key={`${schedule.id}_${slot}`}
                  className={`${styles.doseRow} ${isTaken ? styles.doseTaken : ''} ${!canEdit ? styles.doseDisabled : ''}`}
                  aria-label={slot === 'night' ? '夜の点眼（寝る前の点眼）' : undefined}
                  aria-pressed={isTaken}
                  disabled={!canEdit}
                  onClick={() => toggleDose(schedule.id, slot)}
                >
                  <span className={styles.doseIcon}><Icon name="eye-drop" className={styles.doseDropIcon} /></span>
                  <span className={styles.doseCopy}>
                    <strong>{slot === 'night' ? '夜の点眼' : DOSE_SLOT_LABEL[slot]}</strong>
                    <small>{DOSE_SLOT_TIME[slot]}</small>
                  </span>
                  <span className={`${styles.checkCircle} ${isTaken ? styles.checkDone : ''}`} aria-hidden="true">{isTaken && <CheckIcon />}</span>
                </button>
              )
            }))}
            {activeSchedules.length === 0 && <p className={styles.noDose}>この日は点眼設定がありません</p>}
          </div>

          <div className={styles.productSection} data-node-id={expanded ? '18:6794' : '18:5181'}>
            <div className={styles.sectionHeadingRow}>
              <h2>使用中の目薬</h2>
              <span className={styles.detailText}>詳しくみる <Chevron direction="right" /></span>
            </div>
            <div className={styles.medicineCard} data-node-id={expanded ? '18:6800' : '18:5187'}>
              {activeSchedules.map((schedule) => {
                const medication = medicationsById.get(schedule.medicationId)
                const isPlaceholderImage = medication?.image == null || medication.image === 'medications/medication-placeholder.svg'
                const remaining = selectRemaining(schedule.id, state)
                const percent = medication && remaining ? Math.max(0, Math.round((remaining.dropsLeft / medication.dropsPerBottle) * 100)) : 0
                return (
                  <article className={styles.medicineSummary} data-node-id={expanded ? '18:6801' : '18:5188'} key={schedule.id}>
                    <div className={styles.productImageWrap} data-node-id={expanded ? '18:6802' : '18:5189'}>
                      <img
                        className={isPlaceholderImage ? styles.placeholderImage : styles.productImage}
                        src={`${import.meta.env.BASE_URL}assets/${medication?.image ?? 'medications/medication-placeholder.svg'}`}
                        alt={isPlaceholderImage ? '目薬の商品画像（仮）' : `${medication.name}の商品画像`}
                      />
                    </div>
                    <div className={styles.medicineInfo} data-node-id={expanded ? '18:6803' : '18:5190'}>
                      <h3>{medication?.name ?? '目薬'}</h3>
                      {profileId === 'aki' && <small>参天製薬</small>}
                      <p>1日{schedule.timesPerDay}回・1回{schedule.dropsPerDose}滴</p>
                      <div className={styles.remainingRow} data-node-id={expanded ? '18:6809' : '18:5196'}>
                        <strong>残り<RemainingDays scheduleId={schedule.id} days={remaining?.daysLeft ?? 0} />日分ほど</strong>
                        <RemainingPercent scheduleId={schedule.id} percent={percent} />
                      </div>
                      <div className={styles.remainingTrack} data-node-id={expanded ? '18:6815' : '18:5202'} role="meter" aria-label="目薬の推定残量" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
                        <span style={{ width: `${percent}%` }} />
                      </div>
                    </div>
                  </article>
                )
              })}
              <div className={styles.appointmentAction} data-node-id={expanded ? '18:6817' : '18:5204'}>
                <button type="button" className={styles.onlineLink} data-node-id={expanded ? '18:6818' : '18:5205'} onClick={() => state.pushScreen('appointment-online')}>
                  オンライン診療を予約
                </button>
                <p className={styles.deliveryNote} data-node-id={expanded ? '18:6820' : '18:5207'}>
                  <svg width="24" height="24" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M2 4.5h8.5V12H2zM10.5 7h3l2.5 2.5V12h-5.5" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"/><circle cx="5.5" cy="13" r="1.5" stroke="currentColor" strokeWidth="1.3"/><circle cx="13" cy="13" r="1.5" stroke="currentColor" strokeWidth="1.3"/></svg>
                  処方されたお薬は、ご自宅で受け取れます
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
      {completedAnimation && <span className={styles.srOnly} role="status">今日の点眼がすべて完了しました</span>}
    </main>
  )
}

export function MedicationPreview() {
  const screen = useMiraStore((store) => store.nav.stack.at(-1))
  return screen === 'medication-settings' ? <MedicationSettingsScreen /> : <MedicationPage />
}

export function MedicationSettingsScreen({ onBack }: { onBack?: () => void } = {}) {
  const state = useMiraStore()
  const schedules = state.medicationSchedules.filter((schedule) => schedule.profileId === state.activeProfileId)
  const meds = new Map(state.medications.map((medication) => [medication.id, medication]))
  const popScreen = onBack ?? state.popScreen
  return (
    <main className={styles.settingsPage} data-screen="medication-settings">
      <div className="mira-top-glass" aria-hidden="true" />
      <header className={styles.settingsHeader}>
        <button type="button" aria-label="戻る" onClick={popScreen}><Chevron direction="left" /></button>
        <h1>点眼設定</h1>
        <span />
      </header>
      <div className={styles.settingsContent}>
        <p className={styles.settingsIntro}>毎日の点眼回数を設定します</p>
        {schedules.map((schedule) => {
          const medication = meds.get(schedule.medicationId)
          return (
            <section className={styles.settingsCard} key={schedule.id}>
              <h2>{medication?.name ?? '目薬'}</h2>
              <p>1日の点眼回数</p>
              <div className={styles.frequencyOptions} role="group" aria-label="1日の点眼回数">
                {([1, 2, 3] as const).map((times) => (
                  <button
                    type="button"
                    key={times}
                    aria-pressed={schedule.timesPerDay === times}
                    className={schedule.timesPerDay === times ? styles.frequencySelected : ''}
                    onClick={() => state.updateMedicationSchedule(schedule.id, times)}
                  >
                    1日{times}回
                  </button>
                ))}
              </div>
              <div className={styles.slotSummary}>
                {schedule.slots.map((slot) => <span key={slot}>{DOSE_SLOT_LABEL[slot]} <small>{DOSE_SLOT_TIME[slot]}</small></span>)}
              </div>
              <p className={styles.settingsNote}>この設定はカレンダーと残量の目安に反映されます。過去の点眼記録は保持されます。</p>
            </section>
          )
        })}
        <p className={styles.settingsDemo}>デモ設定です。医療機関からの指示を置き換えるものではありません。</p>
      </div>
    </main>
  )
}

function Chevron({ direction }: { direction: 'left' | 'right' }) {
  return <svg className={direction === 'left' ? styles.chevronLeft : styles.chevronRight} width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M6.4 3.5 11.8 9l-5.4 5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
}

function CheckIcon() {
  return <svg width="15" height="12" viewBox="0 0 15 12" fill="none" aria-hidden="true"><path d="m2 6.1 3.4 3.4L13 2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>
}
