import './App.css'

const homeBackground = `${import.meta.env.BASE_URL}assets/backgrounds/home-background.png`

function App() {
  return (
    <main
      className="appShell"
      aria-label="mira interactive prototype"
      style={{ backgroundImage: `url("${homeBackground}")` }}
    />
  )
}

export default App
