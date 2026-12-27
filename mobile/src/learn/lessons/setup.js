// Positions from the opening, written as the moves that lead there.
import { boardAt } from '../motifs'

export const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'

// The position after some opening moves: after('e4 e5 Nf3').
export const after = (moves) => {
  const chess = boardAt(START)
  for (const san of moves.split(' ')) chess.move(san)
  return chess.fen()
}
