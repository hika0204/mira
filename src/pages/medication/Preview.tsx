import { createRoot } from 'react-dom/client'
import '../../index.css'
import '../../App.css'
import BottomNavigation from '../../components/navigation/BottomNavigation'
import HomeDetails from '../home/HomeDetails'
import { useMiraStore } from '../../store/useMiraStore'
import { MedicationPreview } from './MedicationPage'

function Preview() {
  const tab = useMiraStore((state) => state.nav.tab)
  const switchTab = useMiraStore((state) => state.switchTab)
  return (
    <div className="appViewport">
      <main className="appShell" aria-label="mira medication preview">
        {tab === 'home' ? <div className="homeScroll"><HomeDetails /></div> : <MedicationPreview />}
        <BottomNavigation activeTab={tab} onChange={switchTab} />
      </main>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<Preview />)
