import { useLayoutEffect, useState, type CSSProperties } from 'react'
import './App.css'
import Header from './components/common/Header'
import ProfileSwitcher from './components/common/ProfileSwitcher'
import BottomNavigation from './components/navigation/BottomNavigation'
import HomeDetails from './pages/home/HomeDetails'
import HomeHero from './pages/home/HomeHero'
import RecordsPage from './pages/records/RecordsPage'
import { MedicationPage, MedicationSettingsScreen } from './pages/medication/MedicationPage'
import { ConsultationPage } from './pages/consultation/ConsultationPage'
import { AppointmentEditScreen } from './features/appointment'
import { VisionHistoryScreen } from './features/vision/VisionHistoryScreen'
import { VisionDetailScreen } from './features/vision/VisionDetailScreen'
import { ScanCameraScreen, ScanResultScreen } from './features/scan'
import { useMiraStore } from './store/useMiraStore'

const homeBackground = `${import.meta.env.BASE_URL}assets/backgrounds/bg-main2.jpg`

function App() {
  const tab = useMiraStore((state) => state.nav.tab)
  const stack = useMiraStore((state) => state.nav.stack)
  const screen = stack.at(-1)
  const activeProfileId = useMiraStore((state) => state.activeProfileId)
  const activeProfile = useMiraStore((state) => state.profiles.find((profile) => profile.id === activeProfileId))
  const switchTab = useMiraStore((state) => state.switchTab)
  const pushScreen = useMiraStore((state) => state.pushScreen)
  const [appScale, setAppScale] = useState(1)
  const browserCanvasBackground = tab === 'consultation'
    ? 'linear-gradient(112deg, #1d175e 0%, #292275 100%)'
    : tab === 'medication'
      ? 'linear-gradient(145deg, #775afa 0%, #748af8 54%, #86a4f4 100%)'
      : `#7565fb url("${homeBackground}") center / cover no-repeat`

  useLayoutEffect(() => {
    const updateScale = () => {
      const scale = Math.min(1, (window.innerHeight - 32) / 874)
      setAppScale(Math.max(0, scale))
    }

    updateScale()
    window.addEventListener('resize', updateScale)
    return () => window.removeEventListener('resize', updateScale)
  }, [])

  useLayoutEffect(() => {
    const html = document.documentElement
    const body = document.body
    const previousHtmlBackground = html.style.background
    const previousBodyBackground = body.style.background
    html.style.background = browserCanvasBackground
    body.style.background = browserCanvasBackground

    return () => {
      html.style.background = previousHtmlBackground
      body.style.background = previousBodyBackground
    }
  }, [browserCanvasBackground])

  useLayoutEffect(() => {
    const updateVisibleViewport = () => {
      const viewport = window.visualViewport
      const bottom = viewport ? viewport.offsetTop + viewport.height : window.innerHeight
      document.documentElement.style.setProperty('--mira-visible-viewport-bottom', `${bottom}px`)
    }

    updateVisibleViewport()
    window.addEventListener('resize', updateVisibleViewport)
    window.visualViewport?.addEventListener('resize', updateVisibleViewport)
    window.visualViewport?.addEventListener('scroll', updateVisibleViewport)
    return () => {
      window.removeEventListener('resize', updateVisibleViewport)
      window.visualViewport?.removeEventListener('resize', updateVisibleViewport)
      window.visualViewport?.removeEventListener('scroll', updateVisibleViewport)
      document.documentElement.style.removeProperty('--mira-visible-viewport-bottom')
    }
  }, [])

  return (
    <div className="appViewport" style={{ '--app-scale': appScale } as CSSProperties}>
      <div className="mira-status-bar-glass" data-node-id="5:2012" aria-hidden="true" />
      <main
        className="appShell"
        aria-label="mira interactive prototype"
        data-node-id="1:4844"
        data-tab={tab}
        data-screen={stack.at(-1) ?? tab}
        data-glisse-backdrop=""
        style={{ backgroundImage: `url("${homeBackground}")` }}
      >
        {tab === 'home' && stack.length === 0 && activeProfile && (
          <>
            <div className="mira-top-glass" aria-hidden="true" />
            <Header avatar={activeProfile.avatar} profileName={activeProfile.displayName} onScan={() => pushScreen('scan-camera')} />
            <div className="homeScroll" data-node-id="5:1544">
              <HomeHero />
              <ProfileSwitcher />
              <HomeDetails />
            </div>
          </>
        )}
        {tab === 'records' && stack.length === 0 && <RecordsPage />}
        {tab === 'medication' && stack.length === 0 && <MedicationPage />}
        {tab === 'consultation' && stack.length === 0 && <ConsultationPage />}
        {stack.at(-1) === 'medication-settings' && <MedicationSettingsScreen />}
        {stack.at(-1) === 'appointment-edit' && <AppointmentEditScreen />}
        {screen === 'appointment-online' && <AppointmentEditScreen online />}
        {stack.at(-1) === 'vision-history' && <VisionHistoryScreen />}
        {stack.at(-1) === 'vision-detail' && <VisionDetailScreen />}
        {(screen === 'scan-camera' || screen === 'scan') && <ScanCameraScreen />}
        {stack.includes('scan-result') && <div hidden={screen !== 'scan-result'}><ScanResultScreen /></div>}
        {stack.length === 0 && <BottomNavigation activeTab={tab} onChange={switchTab} />}
      </main>
    </div>
  )
}

export default App
