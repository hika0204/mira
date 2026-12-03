export type ProfileId = 'yuki' | 'aki'
export type ISODate = string
export type ISODateTime = string

export interface Profile {
  id: ProfileId
  fullName: string
  displayName: string
  birthDate?: ISODate
  grade?: string
  avatar: string
  managedByGuardian: boolean
}

export type DeviceId = 'mira' | 'smartphone' | 'tablet'

export interface Device {
  id: DeviceId
  name: string
  icon: string
}

export type DistanceStatus = 'good' | 'tooClose' | 'unmeasured'

export interface DistanceRecord {
  profileId: ProfileId
  deviceId: DeviceId
  date: ISODate
  hour: number
  goodMin: number
  tooCloseMin: number
  unmeasuredMin: number
}

export interface DistanceEvent {
  id: string
  profileId: ProfileId
  deviceId: DeviceId
  at: ISODateTime
  type: 'alert' | 'returned'
}

export interface Medication {
  id: string
  name: string
  image: string
  bottleVolumeMl: number
  dropsPerBottle: number
}

export type DoseSlot = 'morning' | 'noon' | 'night'

export interface MedicationSchedule {
  id: string
  profileId: ProfileId
  medicationId: string
  timesPerDay: 1 | 2 | 3
  slots: DoseSlot[]
  previousSlots?: DoseSlot[]
  slotsChangedOn?: ISODate
  dropsPerDose: number
  startDate: ISODate
  /** 点眼を始めた日。カレンダーの予定はこの日から表示する。無いときは startDate（ボトル開封日）。 */
  treatmentStartDate?: ISODate
}

export interface MedicationLog {
  id: string
  profileId: ProfileId
  scheduleId: string
  date: ISODate
  slot: DoseSlot
  takenAt: ISODateTime
}

export type VisionSource = 'clinic' | 'school'

export interface VisionRecord {
  id: string
  profileId: ProfileId
  examDate: ISODate
  source: VisionSource
  clinicName?: string
  uncorrected?: { right: number | null; left: number | null }
  corrected?: { right: number | null; left: number | null }
  glasses?: { right: number | null; left: number | null }
  schoolGrade?: { right: 'A' | 'B' | 'C' | 'D' | null; left: 'A' | 'B' | 'C' | 'D' | null }
  registeredVia: 'seed' | 'scan'
}

export interface Appointment {
  id: string
  profileId: ProfileId
  clinicName: string
  type: 'inPerson' | 'online'
  at: ISODateTime
  status: 'scheduled' | 'checkedIn' | 'done' | 'cancelled'
}

export interface ConsultationNote {
  id: string
  profileId: ProfileId
  question: string
  answer?: string
  appointmentId?: string
  createdAt: ISODateTime
  updatedAt: ISODateTime
}

export type TodoKind = 'medication' | 'appointment' | 'custom' | 'scanFollowUp'

export interface Todo {
  id: string
  profileId: ProfileId
  kind: TodoKind
  title: string
  date: ISODate
  refId?: string
  done?: boolean
}

export type TabId = 'home' | 'records' | 'medication' | 'consultation'
export type ScreenId = string

export interface NavigationState {
  tab: TabId
  stack: ScreenId[]
}

export interface MiraState {
  schemaVersion: 1
  demoDateTime: ISODateTime
  activeProfileId: ProfileId
  profiles: Profile[]
  devices: Device[]
  distanceRecords: DistanceRecord[]
  distanceEvents: DistanceEvent[]
  medications: Medication[]
  medicationSchedules: MedicationSchedule[]
  medicationLogs: MedicationLog[]
  visionRecords: VisionRecord[]
  appointments: Appointment[]
  consultationNotes: ConsultationNote[]
  todos: Todo[]
  nav: NavigationState
}
