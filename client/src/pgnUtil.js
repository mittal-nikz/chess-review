import { Chess } from 'chess.js'

export function parseMoves(pgn) {
  const chess = new Chess()
  chess.loadPgn(pgn)
  return chess.history({ verbose: true })
}

export function fenAtPly(moves, ply) {
  if (ply === 0) return moves[0]?.before ?? new Chess().fen()
  return moves[ply - 1].after
}

// Replays a list of {from, to, promotion} moves on top of a starting FEN and
// returns the resulting chess.js instance (used for off-the-main-line
// exploration).
export function applyMoves(baseFen, moveList) {
  const chess = new Chess(baseFen)
  for (const m of moveList) chess.move(m)
  return chess
}
