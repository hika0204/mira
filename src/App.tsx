import { useLayoutEffect, useState, type CSSProperties } from 'react'
import './App.css'
import BottomNavigation from './components/navigation/BottomNavigation'
import { useMiraStore } from './store/useMiraStore'

const homeBackground = `${import.meta.env.BASE_URL}assets/backgrounds/home-background.webp`

function App() {
  const tab = useMiraStore((state) => state.nav.tab)
  const stack = useMiraStore((state) => state.nav.stack)
  const switchTab = useMiraStore((state) => state.switchTab)
  const [appScale, setAppScale] = useState(1)

  useLayoutEffect(() => {
    const updateScale = () => {
      const scale = Math.min(1, (window.innerHeight - 32) / 874)
      setAppScale(Math.max(0, scale))
    }

    updateScale()
    window.addEventListener('resize', updateScale)
    return () => window.removeEventListener('resize', updateScale)
  }, [])

  return (
    <div className="appViewport" style={{ '--app-scale': appScale } as CSSProperties}>
      <main
        className="appShell"
        aria-label="mira interactive prototype"
        data-node-id="1:4844"
        data-tab={tab}
        data-screen={stack.at(-1) ?? tab}
        style={{ backgroundImage: `url("${homeBackground}")` }}
      >
        <BottomNavigation activeTab={tab} onChange={switchTab} />
      </main>
    </div>
  )
}

export default App
