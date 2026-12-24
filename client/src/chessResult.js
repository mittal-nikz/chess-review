const DRAW_RESULTS = new Set([
  'agreed',
  'repetition',
  'stalemate',
  'insufficient',
  '50move',
  'timevsinsufficient',
])

// Returns 'win' | 'loss' | 'draw' for the given side ('white' | 'black').
export function outcomeFor(game, side) {
  const result = game[side].result
  if (result === 'win') return 'win'
  if (DRAW_RESULTS.has(result)) return 'draw'
  return 'loss'
}

// Returns the side ('white' | 'black') the given chess.com username played,
// or null if they aren't in this game.
export function sideFor(game, username) {
  const lower = username.toLowerCase()
  if (game.white.username.toLowerCase() === lower) return 'white'
  if (game.black.username.toLowerCase() === lower) return 'black'
  return null
}
