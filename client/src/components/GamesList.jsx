import { useEffect, useState } from 'react'
import { outcomeFor, sideFor } from '../chessResult'
import { getRecentGames } from '../chesscomApi'

export default function GamesList({ username, onSelectGame, onSwitchAccount }) {
  const [games, setGames] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    setGames(null)
    setError(null)
    getRecentGames(username)
      .then(setGames)
      .catch((err) => {
        setError(
          err.status === 404
            ? `No chess.com account found for "${username}".`
            : 'Could not reach chess.com right now.'
        )
      })
  }, [username])

  return (
    <div className="page">
      <header className="page-header">
        <h1>{username}'s games</h1>
        <button className="link-button" onClick={onSwitchAccount}>
          Switch account
        </button>
      </header>

      {error && <p className="error">{error}</p>}
      {!error && !games && <p className="subtle">Loading games…</p>}
      {games && games.length === 0 && (
        <p className="subtle">No recent standard chess games found.</p>
      )}

      <ul className="games-list">
        {games?.map((game) => {
          const side = sideFor(game, username)
          const outcome = side ? outcomeFor(game, side) : null
          const opponent = side === 'white' ? game.black : side === 'black' ? game.white : null

          return (
            <li key={game.url}>
              <button className="game-row" onClick={() => onSelectGame(game)}>
                <span className={`outcome outcome-${outcome}`}>{outcome ?? '?'}</span>
                <span className="opponent">
                  vs {opponent?.username ?? '?'} ({opponent?.rating ?? '?'})
                </span>
                <span className="time-class">{game.timeClass}</span>
                <span className="opening subtle">{game.opening ?? ''}</span>
                <span className="date subtle">
                  {new Date(game.endTime * 1000).toLocaleDateString()}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
