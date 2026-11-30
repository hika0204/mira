import type { ISODate, ISODateTime } from '../types'

const DAY_MS = 24 * 60 * 60 * 1000

function utcMidnight(date: ISODate) {
  return Date.parse(`${date}T00:00:00.000Z`)
}

export function addDays(date: ISODate, amount: number): ISODate {
  return new Date(utcMidnight(date) + amount * DAY_MS).toISOString().slice(0, 10)
}

export function dayOfWeek(date: ISODate): number {
  return new Date(utcMidnight(date)).getUTCDay()
}

export function startOfWeek(date: ISODate): ISODate {
  const mondayOffset = (dayOfWeek(date) + 6) % 7
  return addDays(date, -mondayOffset)
}

export function startOfMonth(date: ISODate): ISODate {
  return `${date.slice(0, 7)}-01`
}

export function endOfMonth(date: ISODate): ISODate {
  const [year, month] = date.slice(0, 7).split('-').map(Number)
  return new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10)
}

export function startOfYear(date: ISODate): ISODate {
  return `${date.slice(0, 4)}-01-01`
}

export function endOfYear(date: ISODate): ISODate {
  return `${date.slice(0, 4)}-12-31`
}

export function daysInMonth(date: ISODate): number {
  const [year, month] = date.slice(0, 7).split('-').map(Number)
  return new Date(Date.UTC(year, month, 0)).getUTCDate()
}

export function listDates(start: ISODate, end: ISODate): ISODate[] {
  if (start > end) return []

  const dates: ISODate[] = []
  for (let day = utcMidnight(start); day <= utcMidnight(end); day += DAY_MS) {
    dates.push(new Date(day).toISOString().slice(0, 10))
  }
  return dates
}

export function dateFromDateTime(value: ISODateTime): ISODate {
  return value.slice(0, 10)
}

export function minutesElapsedInDay(value: ISODateTime): number {
  const [hour, minute] = value.slice(11, 16).split(':').map(Number)
  return hour * 60 + minute
}

export function minutesRemainingInDay(value: ISODateTime): number {
  return 24 * 60 - minutesElapsedInDay(value)
}

export function yearMonth(date: ISODate): string {
  return date.slice(0, 7)
}
