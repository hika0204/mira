import type {
  DoseSlot,
  ISODate,
  MiraState,
  ProfileId,
  TodoKind,
} from '../types'
import {
  addDays,
  dateFromDateTime,
  dayOfWeek,
  daysInMonth,
  endOfMonth,
  endOfYear,
  listDates,
  minutesElapsedInDay,
  minutesRemainingInDay,
  startOfMonth,
  startOfWeek,
  startOfYear,
} from '../utils/date'
import { doseSlotsOnDate, scheduleActiveFrom } from '../utils/medication'
import { useMiraStore } from './useMiraStore'

export type DistancePeriod = 'day' | 'week' | 'month' | 'year'
export type DateRange = DistancePeriod | { startDate: ISODate; endDate: ISODate }
export type Eye = 'right' | 'left'

export interface DistanceBucket {
  key: string
  label: string
  good: number
  tooClose: number
  unmeasured: number
  notYet: number
}

export interface DeviceTotal {
  deviceId: MiraState['devices'][number]['id']
  name: string
  icon: string
  goodMin: number
  tooCloseMin: number
  unmeasuredMin: number
  totalMin: number
}

export interface DoseSlotStatus {
  slot: DoseSlot
  taken: boolean
  scheduleId: string
  medicationId: string
}

export interface DoseStatus {
  planned: number
  taken: number
  slots: DoseSlotStatus[]
  kind: 'future' | 'today' | 'past'
}

export interface HeatmapDay extends DoseStatus {
  date: ISODate
}

export interface TodayTodo {
  id: string
  profileId: ProfileId
  kind: TodoKind
  title: string
  date: ISODate
  refId?: string
  done: boolean
}

export interface VisionPoint {
  date: ISODate
  value: number
  recordId: string
}

type StateArg = MiraState | undefined

function getState(state?: MiraState): MiraState {
  return state ?? useMiraStore.getState()
}

function dateRange(range: DateRange, state: MiraState): [ISODate, ISODate] {
  const today = dateFromDateTime(state.demoDateTime)
  if (typeof range === 'object') return [range.startDate, range.endDate]

  if (range === 'day') return [today, today]
  if (range === 'week') {
    const start = startOfWeek(today)
    return [start, addDays(start, 6)]
  }
  if (range === 'month') return [startOfMonth(today), endOfMonth(today)]
  return [startOfYear(today), endOfYear(today)]
}

function blankBucket(key: string, label: string): DistanceBucket {
  return { key, label, good: 0, tooClose: 0, unmeasured: 0, notYet: 0 }
}

function dailyTotals(profileId: ProfileId, date: ISODate, state: MiraState) {
  const today = dateFromDateTime(state.demoDateTime)
  return state.distanceRecords
    .filter((record) => record.profileId === profileId && record.date === date && isRecordElapsed(record.date, record.hour, today, state))
    .reduce(
      (totals, record) => {
        totals.good += record.goodMin
        totals.tooClose += record.tooCloseMin
        totals.unmeasured += record.unmeasuredMin
        return totals
      },
      { good: 0, tooClose: 0, unmeasured: 0 },
    )
}

function periodDates(period: DistancePeriod, state: MiraState): ISODate[] {
  const today = dateFromDateTime(state.demoDateTime)
  if (period === 'day') return [today]
  if (period === 'week') {
    const start = startOfWeek(today)
    return listDates(start, addDays(start, 6))
  }
  if (period === 'month') return listDates(startOfMonth(today), endOfMonth(today))
  return listDates(startOfYear(today), endOfYear(today))
}

function dayNotYet(date: ISODate, state: MiraState): number {
  const today = dateFromDateTime(state.demoDateTime)
  if (date > today) return 24 * 60
  if (date < today) return 0
  return minutesRemainingInDay(state.demoDateTime)
}

function isRecordElapsed(date: ISODate, hour: number, today: ISODate, state: MiraState): boolean {
  if (date < today) return true
  if (date > today) return false
  return hour <= Math.floor(minutesElapsedInDay(state.demoDateTime) / 60)
}

function bucketForDate(profileId: ProfileId, date: ISODate, label: string, state: MiraState): DistanceBucket {
  const bucket = blankBucket(date, label)
  const totals = dailyTotals(profileId, date, state)
  bucket.good = totals.good
  bucket.tooClose = totals.tooClose
  bucket.unmeasured = totals.unmeasured
  bucket.notYet = dayNotYet(date, state)
  return bucket
}

export function selectGoodRatio(
  profileId: ProfileId,
  range: DateRange,
  state?: StateArg,
): number | null {
  const snapshot = getState(state)
  const [startDate, endDate] = dateRange(range, snapshot)
  const today = dateFromDateTime(snapshot.demoDateTime)
  const totals = snapshot.distanceRecords
    .filter((record) => record.profileId === profileId && record.date >= startDate && record.date <= endDate && isRecordElapsed(record.date, record.hour, today, snapshot))
    .reduce((sum, record) => ({ good: sum.good + record.goodMin, close: sum.close + record.tooCloseMin }), { good: 0, close: 0 })
  const measured = totals.good + totals.close
  return measured === 0 ? null : totals.good / measured
}

export function selectDistanceBuckets(
  profileId: ProfileId,
  period: DistancePeriod,
  state?: StateArg,
): DistanceBucket[] {
  const snapshot = getState(state)
  const dates = periodDates(period, snapshot)
  const today = dateFromDateTime(snapshot.demoDateTime)

  if (period === 'day') {
    const elapsed = minutesElapsedInDay(snapshot.demoDateTime)
    const currentHour = Math.floor(elapsed / 60)
    const currentMinute = elapsed % 60
    return Array.from({ length: 24 }, (_, hour) => {
      const bucket = blankBucket(String(hour).padStart(2, '0'), `${hour}時`)
      snapshot.distanceRecords
        .filter((record) => record.profileId === profileId && record.date === today && record.hour === hour && isRecordElapsed(record.date, record.hour, today, snapshot))
        .forEach((record) => {
          bucket.good += record.goodMin
          bucket.tooClose += record.tooCloseMin
          bucket.unmeasured += record.unmeasuredMin
        })
      bucket.notYet = hour > currentHour ? 60 : hour === currentHour ? 60 - currentMinute : 0
      return bucket
    })
  }

  if (period === 'week') {
    const weekdayLabels = ['日', '月', '火', '水', '木', '金', '土']
    return dates.map((date) => bucketForDate(profileId, date, weekdayLabels[dayOfWeek(date)], snapshot))
  }

  if (period === 'month') {
    return dates.map((date) => bucketForDate(profileId, date, String(Number(date.slice(-2))), snapshot))
  }

  return Array.from({ length: 12 }, (_, index) => {
    const month = String(index + 1).padStart(2, '0')
    const startDate = `${dateRange(period, snapshot)[0].slice(0, 4)}-${month}-01`
    const endDate = `${startDate.slice(0, 7)}-${String(daysInMonth(startDate)).padStart(2, '0')}`
    const bucket = blankBucket(startDate.slice(0, 7), `${index + 1}月`)
    snapshot.distanceRecords
      .filter((record) => record.profileId === profileId && record.date >= startDate && record.date <= endDate && isRecordElapsed(record.date, record.hour, today, snapshot))
      .forEach((record) => {
        bucket.good += record.goodMin
        bucket.tooClose += record.tooCloseMin
        bucket.unmeasured += record.unmeasuredMin
      })
    bucket.notYet = listDates(startDate, endDate).reduce((minutes, date) => minutes + dayNotYet(date, snapshot), 0)
    return bucket
  })
}

export function selectDeviceTotals(
  profileId: ProfileId,
  range: DateRange,
  state?: StateArg,
): DeviceTotal[] {
  const snapshot = getState(state)
  const [startDate, endDate] = dateRange(range, snapshot)
  const today = dateFromDateTime(snapshot.demoDateTime)
  return snapshot.devices.map((device) => {
    const totals = snapshot.distanceRecords
      .filter((record) => record.profileId === profileId && record.deviceId === device.id && record.date >= startDate && record.date <= endDate && isRecordElapsed(record.date, record.hour, today, snapshot))
      .reduce(
        (sum, record) => ({
          good: sum.good + record.goodMin,
          tooClose: sum.tooClose + record.tooCloseMin,
          unmeasured: sum.unmeasured + record.unmeasuredMin,
        }),
        { good: 0, tooClose: 0, unmeasured: 0 },
      )
    return {
      deviceId: device.id,
      name: device.name,
      icon: device.icon,
      goodMin: totals.good,
      tooCloseMin: totals.tooClose,
      unmeasuredMin: totals.unmeasured,
      totalMin: totals.good + totals.tooClose + totals.unmeasured,
    }
  })
}

export function selectDoseStatus(profileId: ProfileId, date: ISODate, state?: StateArg): DoseStatus {
  const snapshot = getState(state)
  const today = dateFromDateTime(snapshot.demoDateTime)
  const kind = date > today ? 'future' : date === today ? 'today' : 'past'
  const slots = snapshot.medicationSchedules
    .filter((schedule) => schedule.profileId === profileId && scheduleActiveFrom(schedule) <= date)
    .flatMap((schedule) => doseSlotsOnDate(schedule, date).map((slot) => ({
      slot,
      taken: snapshot.medicationLogs.some((log) => log.scheduleId === schedule.id && log.profileId === profileId && log.date === date && log.slot === slot),
      scheduleId: schedule.id,
      medicationId: schedule.medicationId,
    })))
  return { planned: slots.length, taken: slots.filter((slot) => slot.taken).length, slots, kind }
}

export function selectYearHeatmap(profileId: ProfileId, year: number, state?: StateArg): HeatmapDay[] {
  const snapshot = getState(state)
  const startDate = startOfYear(`${year}-01-01`)
  const endDate = endOfYear(startDate)
  return listDates(startDate, endDate).map((date) => ({ date, ...selectDoseStatus(profileId, date, snapshot) }))
}

export function selectRemaining(scheduleId: string, state?: StateArg): { dropsLeft: number; daysLeft: number; isEstimate: true } | null {
  const snapshot = getState(state)
  const schedule = snapshot.medicationSchedules.find((item) => item.id === scheduleId)
  const medication = snapshot.medications.find((item) => item.id === schedule?.medicationId)
  if (!schedule || !medication) return null

  const today = dateFromDateTime(snapshot.demoDateTime)
  const used = snapshot.medicationLogs
    .filter((log) => log.scheduleId === scheduleId && log.profileId === schedule.profileId && log.date >= schedule.startDate && log.date <= today)
    .length * schedule.dropsPerDose
  const dropsLeft = Math.max(0, medication.dropsPerBottle - used)
  const dropsPerDay = schedule.timesPerDay * schedule.dropsPerDose
  return { dropsLeft, daysLeft: dropsPerDay === 0 ? 0 : Math.floor(dropsLeft / dropsPerDay), isEstimate: true }
}

const SLOT_LABEL: Record<DoseSlot, string> = { morning: '朝', noon: '昼', night: '夜' }

export function selectTodayTodos(profileId: ProfileId, state?: StateArg): TodayTodo[] {
  const snapshot = getState(state)
  const today = dateFromDateTime(snapshot.demoDateTime)
  const medicationTodos: TodayTodo[] = snapshot.medicationSchedules
    .filter((schedule) => schedule.profileId === profileId && scheduleActiveFrom(schedule) <= today)
    .flatMap((schedule) => {
      const medication = snapshot.medications.find((item) => item.id === schedule.medicationId)
      return schedule.slots.map((slot) => {
        const status = selectDoseStatus(profileId, today, snapshot).slots.find((item) => item.scheduleId === schedule.id && item.slot === slot)
        return {
          id: `${schedule.id}_${today}_${slot}`,
          profileId,
          kind: 'medication' as const,
          title: `${medication?.name ?? '目薬'}を点眼（${SLOT_LABEL[slot]}）`,
          date: today,
          refId: `${schedule.id}_${slot}`,
          done: status?.taken ?? false,
        }
      })
    })

  const appointments: TodayTodo[] = snapshot.appointments
    .filter((appointment) => appointment.profileId === profileId && dateFromDateTime(appointment.at) === today && appointment.status === 'scheduled')
    .map((appointment) => ({
      id: `appointment_${appointment.id}`,
      profileId,
      kind: 'appointment',
      title: `${appointment.clinicName}の予約`,
      date: today,
      refId: appointment.id,
      done: false,
    }))

  const customTodos: TodayTodo[] = snapshot.todos
    .filter((todo) => todo.profileId === profileId && todo.date === today && (todo.kind === 'custom' || todo.kind === 'scanFollowUp'))
    .map((todo) => ({ ...todo, done: todo.done ?? false }))

  return [...medicationTodos, ...appointments, ...customTodos]
}

export function selectLatestVision(profileId: ProfileId, state?: StateArg) {
  const snapshot = getState(state)
  return snapshot.visionRecords
    .filter((record) => record.profileId === profileId && record.source === 'clinic' && record.examDate <= dateFromDateTime(snapshot.demoDateTime))
    .sort((a, b) => b.examDate.localeCompare(a.examDate))[0] ?? null
}

export function selectVisionSeries(profileId: ProfileId, eye: Eye, state?: StateArg): VisionPoint[] {
  const snapshot = getState(state)
  return snapshot.visionRecords
    .filter((record) => record.profileId === profileId && record.source === 'clinic' && record.examDate <= dateFromDateTime(snapshot.demoDateTime))
    .flatMap((record) => {
      const value = record.uncorrected?.[eye]
      return typeof value === 'number' ? [{ date: record.examDate, value, recordId: record.id }] : []
    })
    .sort((a, b) => a.date.localeCompare(b.date))
}
