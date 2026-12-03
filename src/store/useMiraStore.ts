import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { createSeedData, DEMO_PAST_NOTE_ANSWER, DEMO_PAST_NOTE_ID } from '../data/seed'
import { doseSlotsOnDate, scheduleActiveFrom } from '../utils/medication'
import type {
  Appointment,
  ConsultationNote,
  DoseSlot,
  Medication,
  MiraState,
  ProfileId,
  ScreenId,
  TabId,
  Todo,
  VisionRecord,
} from '../types'

type PersistedMiraState = Pick<
  MiraState,
  | 'activeProfileId'
  | 'medicationSchedules'
  | 'medicationLogs'
  | 'medications'
  | 'visionRecords'
  | 'appointments'
  | 'consultationNotes'
  | 'todos'
>
const LEGACY_DEMO_PAST_NOTES = new Set([
  'まぶしそうにしていた場面を記録しました。次の受診でこのメモを見せる予定です。',
  '点眼によって瞳孔が広がり、光をまぶしく感じることがあります。外出時は帽子やサングラスなどで光を遮るとよいです。',
])

export interface MiraActions {
  setActiveProfile: (id: ProfileId) => void
  toggleDose: (scheduleId: string, date: string, slot: DoseSlot) => void
  updateMedicationSchedule: (scheduleId: string, timesPerDay: 1 | 2 | 3) => void
  addVisionRecordFromScan: (record: VisionRecord, extras?: { todos?: Todo[] }) => void
  upsertAppointment: (appointment: Appointment) => void
  cancelAppointment: (id: string) => void
  addNote: (question: string) => void
  updateNote: (
    id: string,
    patch: Partial<Omit<ConsultationNote, 'id' | 'profileId' | 'createdAt'>>,
  ) => void
  deleteNote: (id: string) => void
  toggleTodo: (id: string) => void
  switchTab: (tab: TabId) => void
  pushScreen: (id: ScreenId) => void
  popScreen: () => void
  popToRoot: () => void
}

export type MiraStore = MiraState & MiraActions

export const useMiraStore = create<MiraStore>()(
  persist(
    (set, get) => ({
      ...createSeedData(),
      setActiveProfile: (id) => set({ activeProfileId: id }),
      updateMedicationSchedule: (scheduleId, timesPerDay) => {
        const slots: DoseSlot[] = timesPerDay === 1 ? ['morning'] : timesPerDay === 2 ? ['morning', 'night'] : ['morning', 'noon', 'night']
        set((state) => ({
          medicationSchedules: state.medicationSchedules.map((schedule) =>
            schedule.id === scheduleId && schedule.timesPerDay !== timesPerDay
              ? { ...schedule, timesPerDay, slots, previousSlots: schedule.previousSlots ?? schedule.slots, slotsChangedOn: state.demoDateTime.slice(0, 10) }
              : schedule,
          ),
        }))
      },
      toggleDose: (scheduleId, date, slot) => {
        const state = get()
        if (date > state.demoDateTime.slice(0, 10)) return

        const schedule = state.medicationSchedules.find((item) => item.id === scheduleId)
        if (!schedule || date < scheduleActiveFrom(schedule) || !doseSlotsOnDate(schedule, date).includes(slot)) return

        const logId = `${scheduleId}_${date}_${slot}`
        const hasLog = state.medicationLogs.some((log) => log.id === logId)

        set({
          medicationLogs: hasLog
            ? state.medicationLogs.filter((log) => log.id !== logId)
            : [
                ...state.medicationLogs,
                {
                  id: logId,
                  profileId: schedule.profileId,
                  scheduleId,
                  date,
                  slot,
                  takenAt: `${date}${state.demoDateTime.slice(10)}`,
                },
              ],
        })
      },
      addVisionRecordFromScan: (record, extras) =>
        set((state) => {
          const existingIndex = state.visionRecords.findIndex((item) => item.id === record.id)
          const visionRecords = [...state.visionRecords]

          if (existingIndex === -1) visionRecords.push(record)
          else visionRecords[existingIndex] = record

          const todos = new Map(state.todos.map((todo) => [todo.id, todo]))
          for (const todo of extras?.todos ?? []) {
            if (todo.profileId !== record.profileId || todo.kind !== 'scanFollowUp') continue
            todos.set(todo.id, { ...todo, done: todos.get(todo.id)?.done ?? todo.done })
          }
          const prompt = todos.get(`${record.profileId}-scan-follow-up`)
          if (prompt?.profileId === record.profileId) todos.set(prompt.id, { ...prompt, done: true })

          return { visionRecords, todos: [...todos.values()] }
        }),
      upsertAppointment: (appointment) =>
        set((state) => {
          const appointments = state.appointments.filter((item) => item.id !== appointment.id)
          appointments.push(appointment)
          return { appointments }
        }),
      cancelAppointment: (id) =>
        set((state) => ({
          appointments: state.appointments.map((appointment) =>
            appointment.id === id ? { ...appointment, status: 'cancelled' } : appointment,
          ),
        })),
      addNote: (question) => {
        const state = get()
        const noteIdBase = `note-${state.demoDateTime.slice(0, 10)}-`
        let nextIndex = state.consultationNotes.length + 1
        while (state.consultationNotes.some((note) => note.id === `${noteIdBase}${nextIndex}`)) {
          nextIndex += 1
        }

        const note: ConsultationNote = {
          id: `${noteIdBase}${nextIndex}`,
          profileId: state.activeProfileId,
          question,
          createdAt: state.demoDateTime,
          updatedAt: state.demoDateTime,
        }

        set({ consultationNotes: [...state.consultationNotes, note] })
      },
      updateNote: (id, patch) =>
        set((state) => ({
          consultationNotes: state.consultationNotes.map((note) =>
            note.id === id
              ? { ...note, ...patch, id: note.id, profileId: note.profileId, createdAt: note.createdAt, updatedAt: state.demoDateTime }
              : note,
          ),
        })),
      deleteNote: (id) =>
        set((state) => ({
          consultationNotes: state.consultationNotes.filter((note) => note.id !== id),
        })),
      toggleTodo: (id) => {
        const state = get()
        const today = state.demoDateTime.slice(0, 10)

        for (const schedule of state.medicationSchedules) {
          const slot = schedule.slots.find((doseSlot) => `${schedule.id}_${today}_${doseSlot}` === id)
          if (slot) {
            get().toggleDose(schedule.id, today, slot)
            return
          }
        }

        set((currentState) => ({
          todos: currentState.todos.map((todo) =>
            todo.id === id && (todo.kind === 'custom' || todo.kind === 'scanFollowUp')
              ? { ...todo, done: !todo.done }
              : todo,
          ),
        }))
      },
      switchTab: (tab) => set({ nav: { tab, stack: [] } }),
      pushScreen: (id) =>
        set((state) => ({ nav: { ...state.nav, stack: [...state.nav.stack, id] } })),
      popScreen: () =>
        set((state) => ({ nav: { ...state.nav, stack: state.nav.stack.slice(0, -1) } })),
      popToRoot: () => set((state) => ({ nav: { ...state.nav, stack: [] } })),
    }),
    {
      name: 'mira-demo-v1',
      version: 5,
      storage: createJSONStorage(() => localStorage),
      partialize: (state): PersistedMiraState => ({
        activeProfileId: state.activeProfileId,
        medicationSchedules: state.medicationSchedules,
        medicationLogs: state.medicationLogs,
        medications: state.medications,
        visionRecords: state.visionRecords,
        appointments: state.appointments,
        consultationNotes: state.consultationNotes,
        todos: state.todos,
      }),
      migrate: (persistedState, version) => {
        const saved = persistedState as Partial<PersistedMiraState> | undefined
        const seed = createSeedData()
        // v5：点眼の記録を 1月1日から持つ（treatmentStartDate）。保存済みの操作は残し、開封日より前の記録だけ足す。
        const upgradeHistory = version < 5
        const medicationSchedules = saved?.medicationSchedules && upgradeHistory
          ? saved.medicationSchedules.map((schedule) => {
              const seeded = seed.medicationSchedules.find((item) => item.id === schedule.id)
              return seeded?.treatmentStartDate && !schedule.treatmentStartDate
                ? { ...schedule, treatmentStartDate: seeded.treatmentStartDate }
                : schedule
            })
          : saved?.medicationSchedules ?? seed.medicationSchedules
        const medicationLogs = saved?.medicationLogs && upgradeHistory
          ? (() => {
              const savedIds = new Set(saved.medicationLogs.map((log) => log.id))
              const history = seed.medicationLogs.filter((log) => {
                const schedule = medicationSchedules.find((item) => item.id === log.scheduleId)
                return !!schedule && log.date < schedule.startDate && !savedIds.has(log.id)
              })
              return [...history, ...saved.medicationLogs]
            })()
          : saved?.medicationLogs ?? seed.medicationLogs
        return {
          activeProfileId: saved?.activeProfileId ?? seed.activeProfileId,
          medicationSchedules,
          medicationLogs,
          medications: mergeMedicationCatalog(seed.medications, saved?.medications),
          visionRecords: mergeVisionRecords(seed.visionRecords, saved?.visionRecords),
          appointments: saved?.appointments ?? seed.appointments,
          consultationNotes: upgradeLegacyConsultationNotes(
            mergeConsultationNotes(seed.consultationNotes, saved?.consultationNotes),
          ),
          todos: saved?.todos ?? seed.todos,
        }
      },
      merge: (persistedState, currentState) => {
        const saved = persistedState as Partial<PersistedMiraState> | undefined
        return {
          ...currentState,
          ...saved,
          schemaVersion: currentState.schemaVersion,
          demoDateTime: currentState.demoDateTime,
          profiles: currentState.profiles,
          devices: currentState.devices,
          distanceEvents: currentState.distanceEvents,
          distanceRecords: currentState.distanceRecords,
          medications: mergeMedicationCatalog(currentState.medications, saved?.medications),
          visionRecords: mergeVisionRecords(currentState.visionRecords, saved?.visionRecords),
          consultationNotes: saved?.consultationNotes ?? currentState.consultationNotes,
          nav: { tab: 'home', stack: [] },
        }
      },
    },
  ),
)

function mergeVisionRecords(seedRecords: VisionRecord[], savedRecords: VisionRecord[] = []) {
  const records = new Map(seedRecords.map((record) => [record.id, record]))
  for (const record of savedRecords) records.set(record.id, record)
  return [...records.values()]
}

function mergeConsultationNotes(seedNotes: ConsultationNote[], savedNotes: ConsultationNote[] = []) {
  const notes = new Map(seedNotes.map((note) => [note.id, note]))
  for (const note of savedNotes) notes.set(note.id, note)
  return [...notes.values()]
}

function mergeMedicationCatalog(seedMedications: Medication[], savedMedications: Medication[] = []) {
  const medications = new Map(seedMedications.map((medication) => [medication.id, medication]))
  for (const medication of savedMedications) {
    medications.set(medication.id, { ...medications.get(medication.id), ...medication })
  }
  const yukiDrops = medications.get('yuki-demo-drops')
  if (yukiDrops) medications.set(yukiDrops.id, { ...yukiDrops, image: 'medications/eye-drop-product.jpg' })
  return [...medications.values()]
}

function upgradeLegacyConsultationNotes(notes: ConsultationNote[]) {
  return notes.map((note) =>
    note.id === DEMO_PAST_NOTE_ID && note.answer && LEGACY_DEMO_PAST_NOTES.has(note.answer)
      ? { ...note, answer: DEMO_PAST_NOTE_ANSWER }
      : note,
  )
}
