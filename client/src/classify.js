import { Chess } from 'chess.js'
import { evalToWinPercent } from './winPercent'

const PIECE_VALUES = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 }

const THRESH = {
  inaccuracy: 5,
  mistake: 10,
  blunder: 20,
  excellent: 2,
  missWinning: 85,
  bookPlyLimit: 10,
}

export const CLASSIFICATION_INFO = {
  brilliant: { tag: '!!', icon: '!!', label: 'Brilliant', color: '#26c2c2' },
  best: { tag: '\u2605', icon: '\u2605', label: 'Best', color: '#81b64c' },
  excellent: { tag: '!', icon: '\u{1F44D}', label: 'Excellent', color: '#81b64c' },
  good: { tag: '', icon: '\u2713', label: 'Good', color: '#95b9c7' },
  book: { tag: '', icon: '\u{1F4D6}', label: 'Book', color: '#a88865' },
  inaccuracy: { tag: '?!', icon: '?!', label: 'Inaccuracy', color: '#e5a445' },
  mistake: { tag: '?', icon: '?', label: 'Mistake', color: '#e58f45' },
  miss: { tag: '?', icon: '\u2715', label: 'Miss', color: '#e5736d' },
  blunder: { tag: '??', icon: '??', label: 'Blunder', color: '#c5473f' },
}

// Matches the order chess.com's own review screen lists categories in.
export const CATEGORY_ORDER = [
  'brilliant',
  'best',
  'excellent',
  'good',
  'book',
  'inaccuracy',
  'mistake',
  'miss',
  'blunder',
]

function winPercentForSide(evaluation, color) {
  const whitePct = evalToWinPercent(evaluation)
  return color === 'w' ? whitePct : 100 - whitePct
}

const attackerCost = (piece) => (piece.type === 'k' ? 100 : PIECE_VALUES[piece.type])

// Plays the capture on `square` by the cheapest piece that legally can.
function captureWithCheapest(chess, square) {
  const attackers = chess
    .attackers(square, chess.turn())
    .sort((a, b) => attackerCost(chess.get(a)) - attackerCost(chess.get(b)))
  for (const from of attackers) {
    try {
      chess.move({ from, to: square, promotion: 'q' })
      return true
    } catch {
      // Pinned, or the king would be stepping into check.
    }
  }
  return false
}

// Most material the side to move can win by trading on `square`, with both
// sides free to stop capturing once it no longer pays.
function exchangeGain(chess, square) {
  const target = chess.get(square)
  if (!target || !captureWithCheapest(chess, square)) return 0
  const gain = PIECE_VALUES[target.type] - exchangeGain(chess, square)
  chess.undo()
  return Math.max(0, gain)
}

// The opponent can take the piece that just moved and come out at least two
// pawns ahead, after counting what the move itself captured and whatever can
// be won straight back elsewhere. Even trades don't qualify. Only looks at the
// moved piece, not at other pieces left hanging.
function isSacrifice(move) {
  const won =
    (PIECE_VALUES[move.captured] ?? 0) + (move.promotion ? PIECE_VALUES[move.promotion] - 1 : 0)
  const chess = new Chess(move.after)
  const deficit = exchangeGain(chess, move.to) - won
  if (deficit < 2) return false

  captureWithCheapest(chess, move.to)
  const winBack = chess
    .board()
    .flat()
    .filter((p) => p && p.color !== move.color && p.square !== move.to)
    .map((p) => exchangeGain(chess, p.square))
  return Math.max(0, ...winBack) < deficit
}

// Classification is recomputed on every new engine result, so remember the
// answer per move.
const brilliantCandidates = new WeakMap()
function isBrilliantCandidate(move) {
  if (!brilliantCandidates.has(move)) {
    const hadChoice = new Chess(move.before).moves().length > 1
    brilliantCandidates.set(move, hadChoice && isSacrifice(move))
  }
  return brilliantCandidates.get(move)
}

// Classifies one played move. evalBefore/evalAfter are White-perspective
// {cp, mate, bestMove} entries from the analysis array, for the positions
// immediately before and after this move.
export function classifyMove({ move, ply, evalBefore, evalAfter }) {
  if (!evalBefore || !evalAfter) return null

  const moverColor = move.color
  // Delivering checkmate is never a mistake, whatever the earlier search saw.
  if (evalAfter.winner === moverColor) return { category: 'best', loss: 0 }

  const beforePct = winPercentForSide(evalBefore, moverColor)
  const afterPct = winPercentForSide(evalAfter, moverColor)
  const loss = Math.max(0, beforePct - afterPct)

  const playedUci = move.from + move.to + (move.promotion ?? '')
  const isBest = evalBefore.bestMove === playedUci

  if (ply <= THRESH.bookPlyLimit && loss < THRESH.inaccuracy) {
    return { category: 'book', loss }
  }
  if (loss >= THRESH.blunder) {
    return { category: beforePct >= THRESH.missWinning ? 'miss' : 'blunder', loss }
  }
  if (loss >= THRESH.mistake) {
    return { category: 'mistake', loss }
  }
  if (loss >= THRESH.inaccuracy) {
    return { category: 'inaccuracy', loss }
  }
  // Sound (engine's choice), still level or better, and not already won.
  if (isBest && afterPct >= 45 && beforePct < 97 && isBrilliantCandidate(move)) {
    return { category: 'brilliant', loss }
  }
  if (isBest) return { category: 'best', loss }
  if (loss < THRESH.excellent) return { category: 'excellent', loss }
  return { category: 'good', loss }
}

export function moveAccuracyFromLoss(loss) {
  const acc = 103.1668 * Math.exp(-0.04354 * loss) - 3.1669
  return Math.max(0, Math.min(100, acc))
}

// Blends the plain mean with the harmonic mean so a few bad moves pull the
// score down more than a plain average would, without needing a full
// volatility-weighted model.
export function computeGameAccuracy(losses) {
  if (losses.length === 0) return null
  const accuracies = losses.map(moveAccuracyFromLoss)
  const arithmetic = accuracies.reduce((a, b) => a + b, 0) / accuracies.length
  const harmonic = accuracies.length / accuracies.reduce((a, b) => a + 1 / Math.max(b, 0.01), 0)
  return (arithmetic + harmonic) / 2
}
