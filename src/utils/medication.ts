import type { DoseSlot, ISODate, MedicationSchedule } from '../types'

export const DOSE_SLOT_LABEL: Record<DoseSlot, string> = {
  morning: '朝の点眼', noon: '昼の点眼', night: '寝る前の点眼',
}

export const DOSE_SLOT_TIME: Record<DoseSlot, string> = {
  morning: '8:00', noon: '12:00', night: '21:00',
}

export function doseSlotsOnDate(schedule: MedicationSchedule, date: ISODate) {
  if (schedule.slotsChangedOn && date < schedule.slotsChangedOn) {
    return schedule.previousSlots ?? schedule.slots
  }
  return schedule.slots
}
