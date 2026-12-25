import { loadCachedAnalysis, hasCachedAnalysis } from './storage'
import { parseMoves, terminalEval } from './pgnUtil'
import { moveScore, gameAccuracy } from './accuracy'

export const formatAccuracy = (value) => value?.toFixed(1) ?? '–'

export function formatScore(evaluation) {
  if (!evaluation) return ''
  const { cp, mate, winner } = evaluation
  if (winner) return winner === 'w' ? '1-0' : '0-1'
  if (mate !== null && mate !== undefined) return `${mate > 0 ? '+' : '-'}M${Math.abs(mate)}`
  if (cp === null || cp === undefined) return ''
  return `${cp >= 0 ? '+' : ''}${(cp / 100).toFixed(1)}`
}

export function gameResult(game) {
  if (game.white.result === 'win') return '1-0'
  if (game.black.result === 'win') return '0-1'
  return '½-½'
}

// chess.com opening names trail a move list ("... 4...h6 5.c3 d6").
export const shortOpening = (name) => name?.replace(/(\s+|\.{3})\d+\..*$/, '') ?? ''

// Accuracy of one side from a saved review, or null if not reviewed yet.
export function savedAccuracy(game, color) {
  if (!hasCachedAnalysis(game.url)) return null
  const moves = parseMoves(game.pgn)
  if (!moves.length) return null
  const evals = loadCachedAnalysis(game.url, moves.length + 1)
  if (!evals) return null
  evals[moves.length] = terminalEval(moves[moves.length - 1].after) ?? evals[moves.length]
  return gameAccuracy(
    moves.flatMap((move, i) =>
      move.color === color && evals[i] && evals[i + 1] ? [moveScore(color, evals[i], evals[i + 1])] : []
    )
  )
}
