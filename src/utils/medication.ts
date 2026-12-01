import type { DoseSlot, ISODate, MedicationSchedule } from '../types'

export const DOSE_SLOT_LABEL: Record<DoseSlot, string> = {
  morning: '朝の点眼', noon: '昼の点眼', night: '夜の点眼',
}

export const DOSE_SLOT_TIME: Record<DoseSlot, string> = {
  morning: '7:00', noon: '12:00', night: '19:00',
}

export function doseSlotsOnDate(schedule: MedicationSchedule, date: ISODate) {
  if (schedule.slotsChangedOn && date < schedule.slotsChangedOn) {
    return schedule.previousSlots ?? schedule.slots
  }
  return schedule.slots
}
