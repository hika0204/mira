import type { DoseSlot, MiraState, ProfileId } from '../types'
import { addDays, dateFromDateTime, dayOfWeek, minutesElapsedInDay, startOfWeek } from './date'
import { doseSlotsOnDate, scheduleActiveFrom } from './medication'
import {
  selectDeviceTotals,
  selectGoodRatio,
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
    if (log.date < scheduleActiveFrom(schedule)) issues.push(`Medication log predates schedule: ${log.id}`)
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
  const hourMinutes = new Map<string, number>()
  for (const record of state.distanceRecords) {
    const key = `${record.profileId}/${record.date}/${record.hour}`
    hourMinutes.set(key, (hourMinutes.get(key) ?? 0) + record.goodMin + record.tooCloseMin + record.unmeasuredMin)
  }
  for (const [key, minutes] of hourMinutes) {
    if (minutes > 60) issues.push(`Devices overlap: ${key} totals ${minutes} minutes in one hour.`)
  }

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

  issues.push(...validateAgainstSpec(state, today))
  return issues
}

/** AGENTS §9 のデモデータ基準との照合、プロフィール別の整合、前週比が出ることの確認。 */
function validateAgainstSpec(state: MiraState, today: string): string[] {
  const issues: string[] = []
  const profileIds = new Set(state.profiles.map((profile) => profile.id))
  const near = (a: number | null | undefined, b: number) => typeof a === 'number' && Math.abs(a - b) < 1e-9

  if (state.demoDateTime !== '2026-10-29T17:42:00+09:00') issues.push('demoDateTime must be 2026-10-29 17:42 (AGENTS §9).')
  if (state.profiles.length !== 2 || !profileIds.has('yuki') || !profileIds.has('aki')) issues.push('Profiles must be yuki and aki.')

  // 17:42 以降のイベント・点眼・予定外の記録がない
  const nowMs = Date.parse(state.demoDateTime)
  for (const event of state.distanceEvents) {
    if (!profileIds.has(event.profileId)) issues.push(`Distance event has unknown profile: ${event.id}`)
    if (Date.parse(event.at) > nowMs) issues.push(`Distance event is after demo time: ${event.id}`)
  }

  // 視力：ゆきの最新診察（AGENTS §9）
  const clinicRecords = state.visionRecords.filter((record) => record.source === 'clinic')
  const examKeys = new Set<string>()
  for (const record of state.visionRecords) {
    const key = `${record.profileId}/${record.examDate}/${record.source}`
    if (examKeys.has(key)) issues.push(`Duplicate vision record: ${key}`)
    examKeys.add(key)
  }
  const yukiLatest = clinicRecords
    .filter((record) => record.profileId === 'yuki')
    .sort((a, b) => b.examDate.localeCompare(a.examDate))[0]
  if (!yukiLatest || yukiLatest.examDate !== '2026-10-27') issues.push('Yuki latest vision record must be 2026-10-27.')
  else {
    if (!near(yukiLatest.uncorrected?.right, 0.8) || !near(yukiLatest.uncorrected?.left, 0.7)) issues.push('Yuki uncorrected vision must be 0.80/0.70.')
    if (!near(yukiLatest.corrected?.right, 1.2) || !near(yukiLatest.corrected?.left, 1.2)) issues.push('Yuki corrected vision must be 1.2/1.2.')
    if (yukiLatest.glasses?.right != null || yukiLatest.glasses?.left != null) issues.push('Yuki glasses/CL vision must be empty (―/―).')
    if (yukiLatest.clinicName !== 'さくら眼科') issues.push('Yuki latest clinic must be さくら眼科.')
  }
  if (clinicRecords.some((record) => record.profileId === 'aki')) issues.push('Aki must have no clinic vision records in the seed.')

  // 予約：ゆきの次回予約（AGENTS §9）、あきは予約なし
  const yukiNext = state.appointments.filter((item) => item.profileId === 'yuki' && item.status === 'scheduled' && item.at > state.demoDateTime)
  if (yukiNext.length !== 1 || yukiNext[0].at !== '2027-01-27T10:30:00+09:00') issues.push('Yuki next appointment must be 2027-01-27 10:30.')
  if (state.appointments.some((item) => item.profileId === 'aki')) issues.push('Aki must have no appointments in the seed.')

  // 点眼：両プロフィール1日3回・1回1滴、あきはジクアスLX
  for (const profileId of ['yuki', 'aki'] as const) {
    const schedules = state.medicationSchedules.filter((schedule) => schedule.profileId === profileId)
    if (schedules.length !== 1 || schedules[0].timesPerDay !== 3 || schedules[0].dropsPerDose !== 1) {
      issues.push(`${profileId}: medication must be 3 times/day, 1 drop per dose.`)
    }
  }
  const akiMedication = state.medications.find((item) => item.id === state.medicationSchedules.find((s) => s.profileId === 'aki')?.medicationId)
  if (akiMedication?.name !== 'ジクアスLX点眼液3%') issues.push('Aki medication must be ジクアスLX点眼液3%.')

  // 点眼ログは当日の未到来スロットを含まない（朝・昼まで）
  for (const log of state.medicationLogs) {
    if (log.date === today && log.slot === 'night') issues.push(`Night dose is logged before it is due in the seed: ${log.id}`)
  }

  // ToDo の重複なし
  const todoIds = new Set<string>()
  for (const todo of state.todos) {
    if (todoIds.has(todo.id)) issues.push(`Duplicate todo: ${todo.id}`)
    todoIds.add(todo.id)
  }
  const noteIds = new Set<string>()
  for (const note of state.consultationNotes) {
    if (noteIds.has(note.id)) issues.push(`Duplicate consultation note: ${note.id}`)
    noteIds.add(note.id)
  }

  // 距離の割合：ホーム当日は 74%、前週比・前日比が 0.0 にならない
  const rounded = (value: number | null) => (value === null ? null : Math.round(value * 100))
  const weekStart = startOfWeek(today)
  const prevWeek = { startDate: addDays(weekStart, -7), endDate: addDays(weekStart, -1) }
  for (const profileId of ['yuki', 'aki'] as const) {
    const week = selectGoodRatio(profileId, 'week', state)
    const previous = selectGoodRatio(profileId, prevWeek, state)
    if (week === null || previous === null) issues.push(`${profileId}: week or previous week has no distance records.`)
    else if (Math.round((week - previous) * 1000) === 0) issues.push(`${profileId}: week-over-week change rounds to 0.0%.`)
  }
  if (rounded(selectGoodRatio('yuki', 'day', state)) !== 74) issues.push('Yuki today ratio must be 74% (home baseline).')
  const yukiDayChange = selectGoodRatio('yuki', 'day', state)! - selectGoodRatio('yuki', { startDate: addDays(today, -7), endDate: addDays(today, -7) }, state)!
  if (Math.round(yukiDayChange * 1000) === 0) issues.push('Yuki day-over-last-week change rounds to 0.0%.')

  return issues
}

function dateFromTimestamp(value: string): string {
  return value.slice(0, 10)
}
