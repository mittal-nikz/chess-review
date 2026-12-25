// White's win percentage from a White-perspective centipawn score.
// Formula published by Lichess for converting engine eval to an intuitive
// win-probability scale (saturates quickly once one side is clearly ahead).
export function cpToWinPercent(cp) {
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cp)) - 1)
}

export function evalToWinPercent({ cp, mate, winner }) {
  if (winner) return winner === 'w' ? 100 : 0
  if (mate !== null && mate !== undefined) return mate > 0 ? 100 : 0
  if (cp === null || cp === undefined) return 50
  return cpToWinPercent(cp)
}
