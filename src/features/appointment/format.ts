import type { ISODate, ISODateTime } from '../../types'
import { dayOfWeek } from '../../utils/date'

export const WEEKDAY_JA = ['日', '月', '火', '水', '木', '金', '土'] as const

export function weekdayJa(date: ISODate): string {
  return WEEKDAY_JA[dayOfWeek(date)]
}

/** '2027-01-27T10:30:00+09:00' -> { date, time:'10:30', label:'1/27', weekday:'水' } */
export function splitDateTime(at: ISODateTime) {
  const date = at.slice(0, 10)
  const time = at.slice(11, 16)
  const [, m, d] = date.split('-').map(Number)
  return { date, time, label: `${m}/${d}`, weekday: weekdayJa(date) }
}

export function toISODateTime(date: ISODate, time: string): ISODateTime {
  return `${date}T${time}:00+09:00`
}

export function longDateLabel(date: ISODate): string {
  const [y, m, d] = date.split('-').map(Number)
  return `${y}年${m}月${d}日（${weekdayJa(date)}）`
}

/** Demo-only candidate time slots. Availability is NOT real (no communication with any clinic). */
export const TIME_SLOTS = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '14:00', '14:30', '15:00', '15:30', '16:00', '16:30',
] as const
