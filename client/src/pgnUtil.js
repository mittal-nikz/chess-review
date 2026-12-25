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

// A finished position is decided by the rules, not the engine: Stockfish has no
// move to search there and reports no usable score. Null if play can continue.
export function terminalEval(fen) {
  const chess = new Chess(fen)
  const over = { depth: 0, cp: null, mate: null, bestMove: null, pv: [] }
  if (chess.isCheckmate()) return { ...over, mate: 0, winner: chess.turn() === 'w' ? 'b' : 'w' }
  if (chess.isStalemate()) return { ...over, cp: 0 }
  return null
}

// Replays a list of {from, to, promotion} moves on top of a starting FEN and
// returns the resulting chess.js instance (used for off-the-main-line
// exploration).
export function applyMoves(baseFen, moveList) {
  const chess = new Chess(baseFen)
  for (const m of moveList) chess.move(m)
  return chess
}

// Converts a UCI move (e.g. "e7e8q") played from the given FEN into SAN
// (e.g. "e8=Q+"), for showing the engine's suggestion in readable form.
export function sanForUci(fen, uci) {
  if (!uci || uci === '(none)') return null
  const chess = new Chess(fen)
  try {
    const result = chess.move({
      from: uci.slice(0, 2),
      to: uci.slice(2, 4),
      promotion: uci.length > 4 ? uci[4] : undefined,
    })
    return result?.san ?? null
  } catch {
    return null
  }
}
