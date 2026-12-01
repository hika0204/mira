import type { DoseSlot, MiraState, ProfileId } from '../types'
import { dateFromDateTime, dayOfWeek, minutesElapsedInDay } from './date'
import { doseSlotsOnDate } from './medication'
import {
  selectDeviceTotals,
  selectDistanceBuckets,
  selectDoseStatus,
  selectTodayTodos,
  selectYearHeatmap,
} from '../store/selectors'

const SLOT_SET = new Set<DoseSlot>(['morning', 'noon', 'night'])

/** Returns actionable data issues; an empty list means the demo seed is consistent. */
export function validateDemoData(state: MiraState): string[] {
  const issues: string[] = []
  const today = dateFromDateTime(state.demoDateTime)
  const elapsed = minutesElapsedInDay(state.demoDateTime)
  const currentHour = Math.floor(elapsed / 60)
  const currentMinute = elapsed % 60
  const profileIds = new Set(state.profiles.map((profile) => profile.id))
  const deviceIds = new Set(state.devices.map((device) => device.id))
  const schedulesById = new Map(state.medicationSchedules.map((schedule) => [schedule.id, schedule]))
  const medicationIds = new Set(state.medications.map((medication) => medication.id))

  if (new Set(state.profiles.map((profile) => profile.id)).size !== state.profiles.length) {
    issues.push('Duplicate profile IDs found.')
  }

  const distanceKeys = new Set<string>()
  for (const record of state.distanceRecords) {
    const key = `${record.profileId}/${record.deviceId}/${record.date}/${record.hour}`
    if (distanceKeys.has(key)) issues.push(`Duplicate distance record: ${key}`)
    distanceKeys.add(key)

    if (!profileIds.has(record.profileId)) issues.push(`Distance record has unknown profile: ${key}`)
    if (!deviceIds.has(record.deviceId)) issues.push(`Distance record has unknown device: ${key}`)
    if (!Number.isInteger(record.hour) || record.hour < 0 || record.hour > 23) issues.push(`Invalid hour: ${key}`)
    for (const [name, value] of Object.entries({
      goodMin: record.goodMin,
      tooCloseMin: record.tooCloseMin,
      unmeasuredMin: record.unmeasuredMin,
    })) {
      if (!Number.isInteger(value) || value < 0) issues.push(`Invalid ${name}: ${key}`)
    }

    const recordedMinutes = record.goodMin + record.tooCloseMin + record.unmeasuredMin
    if (recordedMinutes > 60) issues.push(`Distance record exceeds 60 minutes: ${key}`)
    if (record.date > today) issues.push(`Future distance record: ${key}`)
    if (record.date === today) {
      if (record.hour > currentHour) issues.push(`Distance record is after demo time: ${key}`)
      if (record.hour === currentHour && recordedMinutes > currentMinute) {
        issues.push(`Current-hour distance record exceeds elapsed minutes: ${key}`)
      }
    }
  }

  for (const schedule of state.medicationSchedules) {
    if (!profileIds.has(schedule.profileId)) issues.push(`Schedule has unknown profile: ${schedule.id}`)
    if (!medicationIds.has(schedule.medicationId)) issues.push(`Schedule has unknown medication: ${schedule.id}`)
    if (schedule.slots.length !== schedule.timesPerDay) issues.push(`Schedule slot count does not match timesPerDay: ${schedule.id}`)
    if (new Set(schedule.slots).size !== schedule.slots.length || schedule.slots.some((slot) => !SLOT_SET.has(slot))) {
      issues.push(`Schedule has invalid or duplicate slots: ${schedule.id}`)
    }
  }

  const logIds = new Set<string>()
  const logSlots = new Set<string>()
  for (const log of state.medicationLogs) {
    if (logIds.has(log.id)) issues.push(`Duplicate medication log: ${log.id}`)
    logIds.add(log.id)
    const slotKey = `${log.scheduleId}/${log.date}/${log.slot}`
    if (logSlots.has(slotKey)) issues.push(`Duplicate medication slot log: ${slotKey}`)
    logSlots.add(slotKey)
    const schedule = schedulesById.get(log.scheduleId)
    if (!schedule) {
      issues.push(`Medication log has unknown schedule: ${log.id}`)
      continue
    }
    if (schedule.profileId !== log.profileId) issues.push(`Medication log profile mismatch: ${log.id}`)
    if (log.id !== `${log.scheduleId}_${log.date}_${log.slot}`) issues.push(`Medication log ID does not match its key: ${log.id}`)
    const retainedOnChangeDay = log.date === schedule.slotsChangedOn && schedule.previousSlots?.includes(log.slot)
    if (!doseSlotsOnDate(schedule, log.date).includes(log.slot) && !retainedOnChangeDay) issues.push(`Medication log has unplanned slot: ${log.id}`)
    if (log.date < schedule.startDate) issues.push(`Medication log predates schedule: ${log.id}`)
    if (dateFromTimestamp(log.takenAt) !== log.date) issues.push(`Medication log timestamp date mismatch: ${log.id}`)
    if (log.date > today || Date.parse(log.takenAt) > Date.parse(state.demoDateTime)) {
      issues.push(`Future medication log: ${log.id}`)
    }
  }

  for (const record of state.visionRecords) {
    if (!profileIds.has(record.profileId)) issues.push(`Vision record has unknown profile: ${record.id}`)
    if (record.examDate > today) issues.push(`Future vision record: ${record.id}`)
  }
  for (const appointment of state.appointments) {
    if (!profileIds.has(appointment.profileId)) issues.push(`Appointment has unknown profile: ${appointment.id}`)
  }
  for (const note of state.consultationNotes) {
    if (!profileIds.has(note.profileId)) issues.push(`Consultation note has unknown profile: ${note.id}`)
  }
  for (const todo of state.todos) {
    if (!profileIds.has(todo.profileId)) issues.push(`Todo has unknown profile: ${todo.id}`)
  }

  const expectedWeekdays: Array<[string, number]> = [
    ['2026-10-29', 4],
    ['2026-10-27', 2],
    ['2027-01-27', 3],
  ]
  expectedWeekdays.forEach(([date, weekday]) => {
    if (dayOfWeek(date) !== weekday) issues.push(`Weekday mismatch for ${date}.`)
  })

  const profiles = state.profiles.map((profile) => profile.id) as ProfileId[]
  const periods = ['day', 'week', 'month', 'year'] as const
  for (const profileId of profiles) {
    for (const period of periods) {
      const buckets = selectDistanceBuckets(profileId, period, state)
      const devices = selectDeviceTotals(profileId, period, state)
      const chart = buckets.reduce(
        (sum, bucket) => ({ good: sum.good + bucket.good, close: sum.close + bucket.tooClose, unmeasured: sum.unmeasured + bucket.unmeasured }),
        { good: 0, close: 0, unmeasured: 0 },
      )
      const deviceTotals = devices.reduce(
        (sum, device) => ({ good: sum.good + device.goodMin, close: sum.close + device.tooCloseMin, unmeasured: sum.unmeasured + device.unmeasuredMin }),
        { good: 0, close: 0, unmeasured: 0 },
      )
      if (chart.good !== deviceTotals.good || chart.close !== deviceTotals.close || chart.unmeasured !== deviceTotals.unmeasured) {
        issues.push(`Distance chart/device totals disagree for ${profileId} (${period}).`)
      }
    }

    const todayStatus = selectDoseStatus(profileId, today, state)
    const todayTodos = selectTodayTodos(profileId, state)
    const todoTaken = todayTodos.filter((todo) => todo.kind === 'medication' && todo.done).length
    if (todayStatus.taken !== todoTaken) issues.push(`Today's medication todo count disagrees with logs for ${profileId}.`)

    const heatmapToday = selectYearHeatmap(profileId, Number(today.slice(0, 4)), state).find((day) => day.date === today)
    if (heatmapToday?.taken !== todayStatus.taken || heatmapToday?.planned !== todayStatus.planned) {
      issues.push(`Today's dose status and heatmap disagree for ${profileId}.`)
    }
  }

  return issues
}

function dateFromTimestamp(value: string): string {
  return value.slice(0, 10)
}
