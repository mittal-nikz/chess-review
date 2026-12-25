import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import ConnectAccount from './components/ConnectAccount'
import GamesList from './components/GamesList'
import GameDetail from './components/GameDetail'
import './App.css'

const STORAGE_KEY = 'chessReview.username'
const HOME = { game: null, board: false }

function App() {
  const [username, setUsername] = useState(() => localStorage.getItem(STORAGE_KEY) || '')
  // Which screen is showing: the list, a game's report, or its board.
  const [nav, setNav] = useState(HOME)
  const listScroll = useRef(0)

  useEffect(() => {
    if (username) localStorage.setItem(STORAGE_KEY, username)
  }, [username])

  // Each screen is a history entry, so the phone's Back button goes back one.
  useEffect(() => {
    window.history.scrollRestoration = 'manual'
    const onPop = () => setNav((now) => (now.board ? { ...now, board: false } : HOME))
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  useLayoutEffect(() => {
    window.scrollTo(0, nav.game ? 0 : listScroll.current)
  }, [nav])

  function openGame(game) {
    listScroll.current = window.scrollY
    window.history.pushState(null, '')
    setNav({ game, board: false })
  }

  function openBoard() {
    window.history.pushState(null, '')
    setNav((now) => ({ ...now, board: true }))
  }

  function switchAccount() {
    localStorage.removeItem(STORAGE_KEY)
    setUsername('')
    setNav(HOME)
  }

  if (!username) {
    return <ConnectAccount onConnect={setUsername} />
  }

  return (
    <>
      {/* Stays mounted behind a game so it keeps its games and scroll position. */}
      <div hidden={Boolean(nav.game)}>
        <GamesList username={username} onSelectGame={openGame} onSwitchAccount={switchAccount} />
      </div>
      {nav.game && (
        <GameDetail
          key={nav.game.url}
          game={nav.game}
          username={username}
          boardOpen={nav.board}
          onOpenBoard={openBoard}
          onBack={() => window.history.back()}
        />
      )}
    </>
  )
}

export default App
