// The quickest way to take all the stars, for hints and for checking lessons.
import { asTurn, boardAt, other, play } from './motifs'

const LIMIT = 60000

function search(fen, stars, me) {
  // It's always your turn, and how many moves were made doesn't matter.
  const turn = (now) => `${asTurn(now, me).split(' ', 3).join(' ')} - 0 1`
  const start = { fen: turn(fen), left: stars, first: null, moves: 0 }
  const seen = new Set([`${start.fen}|${stars}`])
  const queue = [start]
  for (let i = 0; i < queue.length && i < LIMIT; i++) {
    const now = queue[i]
    if (!now.left.length) return now
    for (const move of boardAt(now.fen).moves({ verbose: true })) {
      if (move.promotion && move.promotion !== 'q') continue
      const made = play(now.fen, move.from + move.to + (move.promotion ?? ''))
      if (made.chess.attackers(move.to, other(me)).length) continue
      const left = now.left.filter((square) => square !== move.to)
      const next = turn(made.chess.fen())
      const key = `${next}|${left}`
      if (seen.has(key)) continue
      seen.add(key)
      queue.push({
        fen: next,
        left,
        first: now.first ?? move.from + move.to + (move.promotion ?? ''),
        moves: now.moves + 1,
      })
    }
  }
  return null
}

export const wayTo = (fen, stars, me) => search(fen, stars, me)?.first ?? null
export const fewestMoves = (fen, stars, me) => search(fen, stars, me)?.moves ?? null
