// What the boards you can play on have in common.
import { CLASSIFICATION_INFO, applyMoves } from './shared'

// The squares the piece on `square` can go to.
export const targetsOf = (fen, square) =>
  applyMoves(fen, [])
    .moves({ square, verbose: true })
    .map((move) => ({ square: move.to, capture: Boolean(move.captured) }))
    // Promotions list each square four times.
    .filter((target, i, all) => all.findIndex((other) => other.square === target.square) === i)

export function canMove(fen, square) {
  const chess = applyMoves(fen, [])
  return chess.get(square)?.color === chess.turn()
}

// The colour of a move's kind, light enough to lie under a piece.
export const tintOf = (category) =>
  `rgba(${[1, 3, 5].map((i) => parseInt(CLASSIFICATION_INFO[category].color.slice(i, i + 2), 16)).join(', ')}, 0.55)`
