import { useEffect, useState } from 'react'
import ConnectAccount from './components/ConnectAccount'
import GamesList from './components/GamesList'
import GameDetail from './components/GameDetail'
import './App.css'

const STORAGE_KEY = 'chessReview.username'

function App() {
  const [username, setUsername] = useState(() => localStorage.getItem(STORAGE_KEY) || '')
  const [selectedGame, setSelectedGame] = useState(null)

  useEffect(() => {
    if (username) localStorage.setItem(STORAGE_KEY, username)
  }, [username])

  function handleConnect(name) {
    setUsername(name)
  }

  function handleSwitchAccount() {
    localStorage.removeItem(STORAGE_KEY)
    setUsername('')
    setSelectedGame(null)
  }

  if (!username) {
    return <ConnectAccount onConnect={handleConnect} />
  }

  if (selectedGame) {
    return (
      <GameDetail
        game={selectedGame}
        username={username}
        onBack={() => setSelectedGame(null)}
      />
    )
  }

  return (
    <GamesList
      username={username}
      onSelectGame={setSelectedGame}
      onSwitchAccount={handleSwitchAccount}
    />
  )
}

export default App
