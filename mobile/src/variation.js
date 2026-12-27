// The engine writes its lines as squares, "g1f3 b8c6". This reads them as moves.
import { Chess } from 'chess.js'

// The lines hardly change from one look to the next, so moves are remembered.
const made = new Map()
const MOST = 4000

function step(fen, uci) {
  const key = `${fen} ${uci}`
  let move = made.get(key)
  if (!move) {
    const chess = new Chess(fen)
    const number = chess.moveNumber()
    const { san, color, after } = chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] })
    move = { san, color, number, after }
    if (made.size > MOST) made.clear()
    made.set(key, move)
  }
  return move
}

export function readLine(fen, pv, most) {
  const moves = []
  for (const uci of pv.slice(0, most)) {
    try {
      const move = step(fen, uci)
      moves.push(move)
      fen = move.after
    } catch {
      break
    }
  }
  return moves
}
