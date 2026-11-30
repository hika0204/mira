import './App.css'
import BottomNavigation from './components/navigation/BottomNavigation'
import { useMiraStore } from './store/useMiraStore'

const homeBackground = `${import.meta.env.BASE_URL}assets/backgrounds/home-background.webp`

function App() {
  const tab = useMiraStore((state) => state.nav.tab)
  const stack = useMiraStore((state) => state.nav.stack)
  const switchTab = useMiraStore((state) => state.switchTab)

  return (
    <div className="appViewport">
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
