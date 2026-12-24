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

// Did the mover just leave a minor-piece-or-greater hanging to a safe or
// favorable recapture? A simple, approximate stand-in for "this is a real
// sacrifice" (not a guarantee of soundness several moves deep).
function isHangingSacrifice(move) {
  if (PIECE_VALUES[move.piece] < 3) return false
  const chess = new Chess(move.after)
  const replies = chess.moves({ verbose: true })
  const capturesOnDest = replies.filter((r) => r.to === move.to && r.captured)
  return capturesOnDest.some((r) => PIECE_VALUES[r.piece] <= PIECE_VALUES[move.piece])
}

// Classifies one played move. evalBefore/evalAfter are White-perspective
// {cp, mate, bestMove} entries from the analysis array, for the positions
// immediately before and after this move.
export function classifyMove({ move, ply, evalBefore, evalAfter }) {
  if (!evalBefore || !evalAfter) return null

  const moverColor = move.color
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
  if (isBest && beforePct > 3 && beforePct < 97 && isHangingSacrifice(move)) {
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
