// What the home screen says about how you're doing, worked out from the games.
import { outcomeFor, sideFor } from './shared'

const TIME_CLASSES = ['rapid', 'blitz', 'bullet', 'daily']

export const entriesFor = (games, username) =>
  games.flatMap((game) => {
    const side = sideFor(game, username)
    return side ? [{ game, side, outcome: outcomeFor(game, side) }] : []
  })

// The time control played most, and how its rating has moved. `entries` are
// newest first.
export function ratingSummary(entries, stats, now = Date.now() / 1000) {
  const played = (timeClass) => entries.filter((e) => e.game.timeClass === timeClass && e.game.rated)
  const timeClass = TIME_CLASSES.slice().sort((a, b) => played(b).length - played(a).length)[0]
  const history = played(timeClass)
    .map((e) => ({ at: e.game.endTime, rating: e.game[e.side].rating }))
    .reverse()
  if (!history.length) return null

  const official = stats?.[`chess_${timeClass}`]
  const current = official?.last?.rating ?? history.at(-1).rating
  const monthAgo = now - 30 * 86400
  const before = history.filter((p) => p.at <= monthAgo).at(-1) ?? history[0]
  return {
    timeClass,
    current,
    best: official?.best?.rating,
    change: current - before.rating,
    history: history.slice(-90).map((p) => p.rating),
  }
}

export function winRate(entries, side) {
  const games = entries.filter((e) => e.side === side)
  return games.length ? Math.round((games.filter((e) => e.outcome === 'win').length / games.length) * 100) : null
}

// The app's own figure where a game has been reviewed, chess.com's otherwise.
export function averageAccuracy(entries, summaries) {
  const values = entries.flatMap(({ game, side }) => {
    const value = summaries[game.url]?.[side] ?? game.accuracies?.[side]
    return value === undefined || value === null ? [] : [value]
  })
  if (!values.length) return null
  return { value: values.reduce((sum, v) => sum + v, 0) / values.length, games: values.length }
}
