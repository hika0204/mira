import './App.css'

const homeBackground = `${import.meta.env.BASE_URL}assets/backgrounds/home-background.webp`

function App() {
  return (
    <div className="appViewport">
      <main
        className="appShell"
        aria-label="mira interactive prototype"
        data-node-id="1:4844"
        style={{ backgroundImage: `url("${homeBackground}")` }}
      />
    </div>
  )
}

export default App
