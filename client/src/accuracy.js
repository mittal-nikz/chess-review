// Accuracy %, tuned against the scores chess.com published for 99 real games
// (its own formula is private). On games left out of the tuning, the typical
// gap was 2.5 points. Move labels have their own rules in classify.js.
const CURVE = 0.002 // how quickly an advantage turns into winning chance
const DECAY = 0.07 // how quickly a move's score falls as chance is lost
const STRETCH = 1.952 // chess.com marks harsher than a plain average

const clamp = (x, low, high) => Math.max(low, Math.min(high, x))

// White's winning chance, 0-100, for one entry of the analysis array.
function winChance({ cp, mate, winner }) {
  if (winner) return winner === 'w' ? 100 : 0
  if (mate !== null && mate !== undefined) return mate > 0 ? 100 : 0
  if (cp === null || cp === undefined) return 50
  return 100 / (1 + Math.exp(-CURVE * clamp(cp, -1000, 1000)))
}

// 0-100 for one move played by `color`, from the positions before and after it.
export function moveScore(color, evalBefore, evalAfter) {
  const change = winChance(evalAfter) - winChance(evalBefore)
  const lost = evalAfter.winner === color ? 0 : Math.max(0, color === 'w' ? -change : change)
  return clamp(103.1668 * Math.exp(-DECAY * lost) - 2.1669, 0, 100)
}

// One side's accuracy from its move scores; null before any move is scored.
export function gameAccuracy(scores) {
  if (scores.length === 0) return null
  const mean = scores.reduce((a, b) => a + b, 0) / scores.length
  return clamp(100 - STRETCH * (100 - mean), 0, 100)
}
