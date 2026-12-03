import type {
  DistanceRecord,
  DoseSlot,
  MiraState,
  MedicationLog,
  MedicationSchedule,
  ProfileId,
} from '../types'
import { addDays, startOfWeek } from '../utils/date'

export const DEMO_DATE_TIME = '2026-10-29T17:42:00+09:00'
export const DEMO_DATE = DEMO_DATE_TIME.slice(0, 10)
export const DEMO_PAST_NOTE_ID = 'yuki-note-2025-10-27'
export const DEMO_PAST_NOTE_ANSWER = '点眼によって瞳孔が広がり、光をまぶしく感じることがあります。外出時は帽子やサングラスなどで光を遮るとよいです。'

const DAY_MS = 24 * 60 * 60 * 1000
const FIRST_DAY = Date.parse('2025-10-30T00:00:00.000Z')
const LAST_DAY = Date.parse(`${DEMO_DATE}T00:00:00.000Z`)
const THIS_WEEK_START = startOfWeek(DEMO_DATE)
const PREVIOUS_WEEK_START = addDays(THIS_WEEK_START, -7)

function seededRandom(seed: number) {
  let state = seed >>> 0

  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0
    return state / 0x1_0000_0000
  }
}

function makeDate(day: number) {
  return new Date(day).toISOString().slice(0, 10)
}

function activityHours(profileId: ProfileId, weekday: number, deviceId: 'mira' | 'smartphone' | 'tablet') {
  const isWeekday = weekday >= 1 && weekday <= 5

  if (profileId === 'yuki') {
    if (isWeekday) {
      if (deviceId === 'mira') return [9, 10, 11, 13, 14, 15]
      if (deviceId === 'smartphone') return [16, 17, 19, 20]
      return []
    }

    if (deviceId === 'tablet') return [10, 11, 12, 13]
    if (deviceId === 'smartphone') return [15, 16, 19]
    return []
  }

  if (isWeekday) {
    if (deviceId === 'mira') return [9, 10, 11, 12, 13, 14, 15, 16, 17]
    if (deviceId === 'smartphone') return [20, 21, 22]
    return []
  }

  if (deviceId === 'smartphone') return [10, 11, 15, 16, 20]
  if (deviceId === 'tablet') return [13, 14]
  return []
}

/**
 * 週ごとの傾向（デモ用）。今週は目にやさしい距離の割合を上げ、前週は少し下げて、
 * 「先週より +x%」が自然に出るようにする。今週の割合はホームの当日値（74%）に近づける。
 */
function weeklyRateShift(date: string, profileId: ProfileId) {
  const aki = profileId === 'aki'
  if (date >= '2026-10-25') return aki ? 0.01 : -0.01
  if (date === '2026-10-22' && !aki) return -0.01 // 今日の7日前（日の比較用）
  if (date >= '2026-10-18') return aki ? -0.025 : -0.04
  if (date >= '2026-10-01') return 0
  if (date >= '2026-09-01') return -0.035
  if (date < '2026-01-01') return -0.02
  return 0
}

function goodDistanceRate(profileId: ProfileId, deviceId: 'mira' | 'smartphone' | 'tablet') {
  if (profileId === 'yuki') {
    if (deviceId === 'mira') return 0.78
    if (deviceId === 'tablet') return 0.8
    return 0.64
  }

  return deviceId === 'smartphone' ? 0.66 : 0.74
}

function createDistanceRecord(
  profileId: ProfileId,
  deviceId: 'mira' | 'smartphone' | 'tablet',
  date: string,
  hour: number,
  usedMin: number,
  random: () => number,
  rate = goodDistanceRate(profileId, deviceId) + weeklyRateShift(date, profileId),
): DistanceRecord {
  const unmeasuredMin = random() < 0.08 ? Math.min(usedMin, 2 + Math.floor(random() * 5)) : 0
  const measuredMin = usedMin - unmeasuredMin
  const adjustedRate = Math.min(0.96, Math.max(0.35, rate + (random() - 0.5) * 0.22))
  const goodMin = Math.round(measuredMin * adjustedRate)

  return {
    profileId,
    deviceId,
    date,
    hour,
    goodMin,
    tooCloseMin: measuredMin - goodMin,
    unmeasuredMin,
  }
}

// 基準日（10/29）の記録。Figma 5:1596 の並び（未計測 → 計測 → 未計測 → 計測 → まだ）に合わせ、
// 計測していた時間は続けて並べる。1時間の中では計測した分を先に置くため、計測の区間は時の境目から始める。
// 6:00–7:00 未計測／7:00–9:45 計測／9:45–12:00 未計測／12:00–17:42 計測（17:42 が基準時刻）。
// 16時は mira → スマートフォン。ゆきは 16:15 で切り替え（記録タブの今日のログ 16:10・16:25 と合わせる）、あきは 16:20。
// 割合はホームの 74%（ゆき）・75%（あき）と「先週より」の値を変えないよう、合計に対する good の比を保つ。
type DemoDaySession = { deviceId: DistanceRecord['deviceId']; hour: number; good: number; tooClose: number }

const DEMO_DAY_SESSIONS: Record<ProfileId, DemoDaySession[]> = {
  yuki: [
    { deviceId: 'tablet', hour: 7, good: 51, tooClose: 9 },
    { deviceId: 'mira', hour: 8, good: 49, tooClose: 11 },
    { deviceId: 'mira', hour: 9, good: 36, tooClose: 9 },
    { deviceId: 'mira', hour: 12, good: 48, tooClose: 12 },
    { deviceId: 'mira', hour: 13, good: 47, tooClose: 13 },
    { deviceId: 'mira', hour: 14, good: 46, tooClose: 14 },
    { deviceId: 'mira', hour: 15, good: 45, tooClose: 15 },
    { deviceId: 'mira', hour: 16, good: 12, tooClose: 3 },
    { deviceId: 'smartphone', hour: 16, good: 22, tooClose: 23 },
    { deviceId: 'smartphone', hour: 17, good: 20, tooClose: 22 },
  ],
  aki: [
    { deviceId: 'tablet', hour: 7, good: 51, tooClose: 9 },
    { deviceId: 'mira', hour: 8, good: 49, tooClose: 11 },
    { deviceId: 'mira', hour: 9, good: 37, tooClose: 8 },
    { deviceId: 'mira', hour: 12, good: 48, tooClose: 12 },
    { deviceId: 'mira', hour: 13, good: 47, tooClose: 13 },
    { deviceId: 'mira', hour: 14, good: 46, tooClose: 14 },
    { deviceId: 'mira', hour: 15, good: 45, tooClose: 15 },
    { deviceId: 'mira', hour: 16, good: 16, tooClose: 4 },
    { deviceId: 'smartphone', hour: 16, good: 18, tooClose: 22 },
    { deviceId: 'smartphone', hour: 17, good: 22, tooClose: 20 },
  ],
}

function createDemoDayRecords(profileId: ProfileId): DistanceRecord[] {
  return DEMO_DAY_SESSIONS[profileId].map(({ deviceId, hour, good, tooClose }) => ({
    profileId,
    deviceId,
    date: DEMO_DATE,
    hour,
    goodMin: good,
    tooCloseMin: tooClose,
    unmeasuredMin: 0,
  }))
}

function createDistanceRecords() {
  const records: DistanceRecord[] = []
  const random = seededRandom(0x4d495241)
  const profiles: ProfileId[] = ['yuki', 'aki']
  const devices = ['mira', 'smartphone', 'tablet'] as const

  for (let day = FIRST_DAY; day <= LAST_DAY; day += DAY_MS) {
    const date = makeDate(day)
    const weekday = new Date(day).getUTCDay()

    if (date === DEMO_DATE) continue

    for (const profileId of profiles) {
      for (const deviceId of devices) {
        for (const hour of activityHours(profileId, weekday, deviceId)) {
          const maxMinutes = 60
          const minMinutes = Math.min(34, maxMinutes)
          const usedMin = minMinutes + Math.floor(random() * (maxMinutes - minMinutes + 1))
          const demoWeekOffset = date === '2026-10-22' && profileId === 'yuki'
            ? 0.0196
            : date >= PREVIOUS_WEEK_START && date < THIS_WEEK_START ? 0.045 : 0
          const rate = goodDistanceRate(profileId, deviceId) - demoWeekOffset
          records.push(createDistanceRecord(profileId, deviceId, date, hour, usedMin, random, rate))
        }
      }
    }
  }

  records.push(...createDemoDayRecords('yuki'), ...createDemoDayRecords('aki'))

  return records.sort((a, b) =>
    a.date.localeCompare(b.date) ||
    a.profileId.localeCompare(b.profileId) ||
    a.deviceId.localeCompare(b.deviceId) ||
    a.hour - b.hour,
  )
}

function createMedicationLogs(schedules: MedicationSchedule[]): MedicationLog[] {
  const logs: MedicationLog[] = []
  const times: Record<DoseSlot, string> = {
    morning: '08:00',
    noon: '12:00',
    night: '21:00',
  }

  schedules.forEach((schedule, scheduleIndex) => {
    // 開封日（startDate）以降は従来どおりの乱数で作り、残量の推定値を変えない。
    // それより前（treatmentStartDate から）の履歴は、別の乱数で作る。
    const random = seededRandom(0x20261001 + scheduleIndex * 79)
    const historyRandom = seededRandom(0x20260101 + scheduleIndex * 79)
    const bottleDay = Date.parse(`${schedule.startDate}T00:00:00.000Z`)
    const firstDay = Date.parse(`${schedule.treatmentStartDate ?? schedule.startDate}T00:00:00.000Z`)

    for (let day = firstDay; day <= LAST_DAY; day += DAY_MS) {
      const date = makeDate(day)
      const nextRandom = day < bottleDay ? historyRandom : random

      schedule.slots.forEach((slot) => {
        const completed = date === DEMO_DATE
          ? slot === 'morning' || slot === 'noon'
          : nextRandom() < 0.9
        if (!completed) return

        logs.push({
          id: `${schedule.id}_${date}_${slot}`,
          profileId: schedule.profileId,
          scheduleId: schedule.id,
          date,
          slot,
          takenAt: `${date}T${times[slot]}:00+09:00`,
        })
      })
    }
  })

  return logs
}

const medicationSchedules: MedicationSchedule[] = [
  {
    id: 'yuki-eye-drops',
    profileId: 'yuki',
    medicationId: 'yuki-demo-drops',
    timesPerDay: 3,
    slots: ['morning', 'noon', 'night'],
    dropsPerDose: 1,
    startDate: '2026-10-01',
    treatmentStartDate: '2026-01-01',
  },
  {
    id: 'aki-diquas-lx',
    profileId: 'aki',
    medicationId: 'aki-diquas-lx',
    timesPerDay: 3,
    slots: ['morning', 'noon', 'night'],
    dropsPerDose: 1,
    startDate: '2026-10-01',
    treatmentStartDate: '2026-01-01',
  },
]

export function createSeedData(): MiraState {
  return {
    schemaVersion: 1,
    demoDateTime: DEMO_DATE_TIME,
    activeProfileId: 'yuki',
    profiles: [
      {
        id: 'yuki',
        fullName: '鈴木 雪',
        displayName: 'ゆき',
        birthDate: '2017-04-02',
        grade: '小学4年生',
        avatar: 'profiles/yuki-family-avatar.png',
        managedByGuardian: true,
      },
      {
        id: 'aki',
        fullName: '佐藤 あき',
        displayName: 'あき',
        avatar: 'profiles/profile-placeholder.svg',
        managedByGuardian: false,
      },
    ],
    devices: [
      { id: 'mira', name: 'Mira', icon: 'icons/device-mira.svg' },
      { id: 'smartphone', name: 'スマホ', icon: 'icons/device-smartphone.svg' },
      { id: 'tablet', name: 'タブレット', icon: 'icons/device-tablet.svg' },
    ],
    distanceRecords: createDistanceRecords(),
    distanceEvents: [
      { id: 'event-yuki-1-alert', profileId: 'yuki', deviceId: 'mira', at: '2026-10-29T16:10:00+09:00', type: 'alert' },
      { id: 'event-yuki-1-returned', profileId: 'yuki', deviceId: 'mira', at: '2026-10-29T16:12:00+09:00', type: 'returned' },
      { id: 'event-yuki-2-alert', profileId: 'yuki', deviceId: 'smartphone', at: '2026-10-29T16:25:00+09:00', type: 'alert' },
      { id: 'event-yuki-2-returned', profileId: 'yuki', deviceId: 'smartphone', at: '2026-10-29T16:28:00+09:00', type: 'returned' },
      { id: 'event-aki-1-alert', profileId: 'aki', deviceId: 'mira', at: '2026-10-29T15:20:00+09:00', type: 'alert' },
      { id: 'event-aki-1-returned', profileId: 'aki', deviceId: 'mira', at: '2026-10-29T15:22:00+09:00', type: 'returned' },
    ],
    medications: [
      {
        id: 'yuki-demo-drops',
        name: '目薬',
        image: 'medications/eye-drop-product.jpg',
        bottleVolumeMl: 5,
        dropsPerBottle: 100,
      },
      {
        id: 'aki-diquas-lx',
        name: 'ジクアスLX点眼液3%',
        image: 'medications/eye-drop-product.jpg',
        bottleVolumeMl: 5,
        dropsPerBottle: 100,
      },
    ],
    medicationSchedules,
    medicationLogs: createMedicationLogs(medicationSchedules),
    visionRecords: [
      {
        id: 'yuki_2023-10-20_clinic',
        profileId: 'yuki',
        examDate: '2023-10-20',
        source: 'clinic',
        clinicName: 'さくら眼科',
        uncorrected: { right: 1.0, left: 0.95 },
        registeredVia: 'seed',
      },
      {
        id: 'yuki_2024-10-19_clinic',
        profileId: 'yuki',
        examDate: '2024-10-19',
        source: 'clinic',
        clinicName: 'さくら眼科',
        uncorrected: { right: 0.95, left: 0.83 },
        registeredVia: 'seed',
      },
      {
        id: 'yuki_2025-10-18_clinic',
        profileId: 'yuki',
        examDate: '2025-10-18',
        source: 'clinic',
        clinicName: 'さくら眼科',
        uncorrected: { right: 0.86, left: 0.71 },
        registeredVia: 'seed',
      },
      {
        id: 'yuki_2026-10-27_clinic',
        profileId: 'yuki',
        examDate: '2026-10-27',
        source: 'clinic',
        clinicName: 'さくら眼科',
        uncorrected: { right: 0.8, left: 0.7 },
        corrected: { right: 1.2, left: 1.2 },
        glasses: { right: null, left: null },
        registeredVia: 'seed',
      },
    ],
    appointments: [
      {
        id: 'yuki-sakura-2027-01-27',
        profileId: 'yuki',
        clinicName: 'さくら眼科',
        type: 'inPerson',
        at: '2027-01-27T10:30:00+09:00',
        status: 'scheduled',
      },
    ],
    consultationNotes: [
      {
        id: 'yuki-note-2026-10-28',
        profileId: 'yuki',
        question: '右目と左目で視力の下がり方が違う',
        createdAt: '2026-10-28T12:00:00+09:00',
        updatedAt: '2026-10-28T12:00:00+09:00',
      },
      {
        id: DEMO_PAST_NOTE_ID,
        profileId: 'yuki',
        question: '点眼のあと、眩しそうにしている',
        answer: DEMO_PAST_NOTE_ANSWER,
        createdAt: '2025-10-27T10:00:00+09:00',
        updatedAt: '2025-10-27T10:15:00+09:00',
      },
      {
        id: 'aki-note-2026-10-28',
        profileId: 'aki',
        question: '目薬を忘れずに続ける工夫を聞きたい',
        createdAt: '2026-10-28T12:00:00+09:00',
        updatedAt: '2026-10-28T12:00:00+09:00',
      },
      {
        id: 'aki-note-2025-10-27',
        profileId: 'aki',
        question: '夕方の休憩を忘れないようにしたい',
        answer: '休憩を取った時間を記録して、自分に合う方法を探すことにしました。',
        createdAt: '2025-10-27T10:00:00+09:00',
        updatedAt: '2025-10-27T10:15:00+09:00',
      },
    ],
    todos: [
      {
        id: 'yuki-scan-follow-up',
        profileId: 'yuki',
        kind: 'scanFollowUp',
        title: '眼科検診の結果を登録',
        date: DEMO_DATE,
        done: false,
      },
    ],
    nav: { tab: 'home', stack: [] },
  }
}
