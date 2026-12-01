import type { CSSProperties } from 'react'
import '../../index.css'
import '../../App.css'
import BottomNavigation from '../../components/navigation/BottomNavigation'
import { AppointmentEditScreen } from '../../features/appointment'
import { useMiraStore } from '../../store/useMiraStore'
import ConsultationPage from './ConsultationPage'

/** Lane-only browser preview while root connects the consultation screen in App.tsx. */
export default function ConsultationPreview() {
  const screen = useMiraStore((state) => state.nav.stack.at(-1))
  return (
    <div className="appViewport" style={{ '--app-scale': 1 } as CSSProperties}>
      <main className="appShell" aria-label="mira consultation preview">
        {screen === 'appointment-edit' ? <AppointmentEditScreen /> : <ConsultationPage />}
        <BottomNavigation activeTab="consultation" onChange={() => undefined} />
      </main>
    </div>
  )
}
