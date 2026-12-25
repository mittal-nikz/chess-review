import { useEffect, useState } from 'react'
import Avatar from './Avatar'
import { ChevronIcon, SwitchIcon } from './Icons'
import { outcomeFor, sideFor } from '../chessResult'
import { getRecentGames, getPlayerProfile } from '../chesscomApi'
import { formatAccuracy, savedAccuracy, shortOpening } from '../format'

const FILTERS = [
  ['all', 'All'],
  ['win', 'Wins'],
  ['loss', 'Losses'],
  ['draw', 'Draws'],
]
const PAGE = 40
const LETTER = { win: 'W', loss: 'L', draw: 'D' }

const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate())

function dayLabel(endTime) {
  const date = new Date(endTime * 1000)
  const days = Math.round((startOfDay(new Date()) - startOfDay(date)) / 86400000)
  if (days === 0) return 'Today'
  if (days === 1) return 'Yesterday'
  return date.toLocaleDateString(undefined, { day: 'numeric', month: 'long' })
}

function GameCard({ entry, onSelect }) {
  const { game, side, outcome } = entry
  const opponent = side === 'white' ? game.black : game.white
  const accuracy = savedAccuracy(game, side === 'white' ? 'w' : 'b')
  const opening = shortOpening(game.opening)
  return (
    <li>
      <button className="game-card" onClick={() => onSelect(game)}>
        <span className={`result-badge ${outcome}`}>{LETTER[outcome]}</span>
        <span className="game-main">
          <span className="game-opponent">
            <span className={`side-dot ${side}`} title={`You played ${side}`} />
            <span className="ellipsis">{opponent.username}</span>
            <span className="muted">{opponent.rating}</span>
          </span>
          <span className="game-sub ellipsis">
            <span className="capitalize">{game.timeClass}</span>
            {opening && ` · ${opening}`}
          </span>
        </span>
        {accuracy === null ? (
          <span className="muted">
            <ChevronIcon />
          </span>
        ) : (
          <span className="game-accuracy">
            <strong>{formatAccuracy(accuracy)}</strong>
            <small>accuracy</small>
          </span>
        )}
      </button>
    </li>
  )
}

export default function GamesList({ username, onSelectGame, onSwitchAccount }) {
  const [games, setGames] = useState(null)
  const [error, setError] = useState(null)
  const [profile, setProfile] = useState(null)
  const [filter, setFilter] = useState('all')
  const [limit, setLimit] = useState(PAGE)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    setGames(null)
    setError(null)
    getRecentGames(username)
      .then((list) => !cancelled && setGames(list))
      .catch((err) => {
        if (cancelled) return
        setError(
          err.status === 404
            ? `No chess.com account found for "${username}".`
            : 'Could not reach chess.com. Check your internet connection.'
        )
      })
    getPlayerProfile(username).then((p) => !cancelled && setProfile(p))
    return () => {
      cancelled = true
    }
  }, [username, attempt])

  const entries = (games ?? []).flatMap((game) => {
    const side = sideFor(game, username)
    return side ? [{ game, side, outcome: outcomeFor(game, side) }] : []
  })
  const recent = entries.slice(0, 20)
  const tally = (outcome) => recent.filter((e) => e.outcome === outcome).length
  const matching = filter === 'all' ? entries : entries.filter((e) => e.outcome === filter)

  const days = []
  for (const entry of matching.slice(0, limit)) {
    const label = dayLabel(entry.game.endTime)
    if (days.at(-1)?.label !== label) days.push({ label, entries: [] })
    days.at(-1).entries.push(entry)
  }

  return (
    <div className="screen">
      <header className="home-header">
        <Avatar name={username} url={profile?.avatar} size={46} />
        <div className="home-title">
          <h1 className="ellipsis">{username}</h1>
          <p className="muted">Game review</p>
        </div>
        <button className="icon-button" onClick={onSwitchAccount} aria-label="Switch account">
          <SwitchIcon />
        </button>
      </header>

      <main className="content">
        {error && (
          <div className="card error-card">
            <p>{error}</p>
            <button className="button primary" onClick={() => setAttempt((n) => n + 1)}>
              Try again
            </button>
          </div>
        )}

        {!error && !games && (
          <ul className="games-list" aria-label="Loading games">
            {Array.from({ length: 6 }, (_, i) => (
              <li key={i} className="skeleton" />
            ))}
          </ul>
        )}

        {games && !entries.length && <p className="muted">No recent games found.</p>}

        {recent.length > 0 && (
          <>
            <section className="card form-card">
              <div className="form-summary">
                <span>Last {recent.length} games</span>
                <span className="muted">
                  {tally('win')} won · {tally('loss')} lost · {tally('draw')} drawn
                </span>
              </div>
              <div className="form-strip">
                {[...recent].reverse().map((e) => (
                  <span key={e.game.url} className={e.outcome} />
                ))}
              </div>
            </section>

            <div className="chips">
              {FILTERS.map(([value, label]) => (
                <button
                  key={value}
                  className={filter === value ? 'chip active' : 'chip'}
                  onClick={() => {
                    setFilter(value)
                    setLimit(PAGE)
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </>
        )}

        {days.map((day) => (
          <section key={day.label}>
            <h2 className="day">{day.label}</h2>
            <ul className="games-list">
              {day.entries.map((entry) => (
                <GameCard key={entry.game.url} entry={entry} onSelect={onSelectGame} />
              ))}
            </ul>
          </section>
        ))}

        {matching.length > limit && (
          <button className="button secondary wide" onClick={() => setLimit((n) => n + PAGE)}>
            Show more games
          </button>
        )}
      </main>
    </div>
  )
}
