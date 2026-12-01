import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { createSeedData } from '../data/seed'
import type {
  Appointment,
  ConsultationNote,
  DoseSlot,
  MiraState,
  ProfileId,
  ScreenId,
  TabId,
  VisionRecord,
} from '../types'

type PersistedMiraState = Omit<MiraState, 'nav'>

export interface MiraActions {
  setActiveProfile: (id: ProfileId) => void
  toggleDose: (scheduleId: string, date: string, slot: DoseSlot) => void
  updateMedicationSchedule: (scheduleId: string, timesPerDay: 1 | 2 | 3) => void
  addVisionRecordFromScan: (record: VisionRecord) => void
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
  resetDemo: () => void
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
            schedule.id === scheduleId ? { ...schedule, timesPerDay, slots } : schedule,
          ),
        }))
      },
      toggleDose: (scheduleId, date, slot) => {
        const state = get()
        if (date > state.demoDateTime.slice(0, 10)) return

        const schedule = state.medicationSchedules.find((item) => item.id === scheduleId)
        if (!schedule || !schedule.slots.includes(slot)) return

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
                  takenAt: state.demoDateTime,
                },
              ],
        })
      },
      addVisionRecordFromScan: (record) =>
        set((state) => {
          const existingIndex = state.visionRecords.findIndex((item) => item.id === record.id)
          const visionRecords = [...state.visionRecords]

          if (existingIndex === -1) visionRecords.push(record)
          else visionRecords[existingIndex] = record

          return { visionRecords }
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
      resetDemo: () => set(createSeedData()),
    }),
    {
      name: 'mira-demo-v1',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state): PersistedMiraState => ({
        schemaVersion: state.schemaVersion,
        demoDateTime: state.demoDateTime,
        activeProfileId: state.activeProfileId,
        profiles: state.profiles,
        devices: state.devices,
        distanceRecords: state.distanceRecords,
        distanceEvents: state.distanceEvents,
        medications: state.medications,
        medicationSchedules: state.medicationSchedules,
        medicationLogs: state.medicationLogs,
        visionRecords: state.visionRecords,
        appointments: state.appointments,
        consultationNotes: state.consultationNotes,
        todos: state.todos,
      }),
      merge: (persistedState, currentState) => ({
        ...currentState,
        ...(persistedState as Partial<PersistedMiraState>),
        nav: { tab: 'home', stack: [] },
      }),
    },
  ),
)
