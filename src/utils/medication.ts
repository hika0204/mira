import type { ISODate, MedicationSchedule } from '../types'

export function doseSlotsOnDate(schedule: MedicationSchedule, date: ISODate) {
  if (schedule.slotsChangedOn && date < schedule.slotsChangedOn) {
    return schedule.previousSlots ?? schedule.slots
  }
  return schedule.slots
}
