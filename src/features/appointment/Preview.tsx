import { AppointmentCard, AppointmentEditScreen } from './index'
import { useMiraStore } from '../../store/useMiraStore'

/** Lane-only preview (root may mount temporarily): card + edit sub-screen driven by nav.stack. */
export default function AppointmentPreview() {
  const open = useMiraStore((s) => s.nav.stack.at(-1) === 'appointment-edit')
  return (
    <div style={{ position: 'absolute', inset: 0, padding: '142px 16px 0', zIndex: 10 }}>
      <AppointmentCard />
      {open && <AppointmentEditScreen />}
    </div>
  )
}
