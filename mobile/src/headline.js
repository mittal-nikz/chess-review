// The move most worth seeing first: your best moment, or where you slipped.
export function highlight({ side, moves, classifications }) {
  if (!side) return null
  const at = (category) => classifications.findIndex((c, i) => c?.category === category && moves[i].color === side[0]) + 1
  if (at('brilliant')) return { label: 'See your brilliant move', ply: at('brilliant') }
  if (at('blunder')) return { label: 'Go to your first blunder', ply: at('blunder') }
  if (at('miss')) return { label: 'See the win you missed', ply: at('miss') }
  if (at('mistake')) return { label: 'Go to your first mistake', ply: at('mistake') }
  return null
}

// Where the game swung furthest towards the way it ended. `values` are one
// side's winning chances after each move. Nothing for a game without a swing.
export function turningPoint(values, result) {
  let best = { ply: null, swing: 12 }
  for (let ply = 1; ply < values.length; ply++) {
    const change = values[ply] - values[ply - 1]
    const swing = result === 'win' ? change : result === 'loss' ? -change : Math.abs(change)
    if (swing > best.swing) best = { ply, swing }
  }
  return best.ply
}
