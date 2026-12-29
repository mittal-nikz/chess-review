// What each side has taken, and who has more on the board.
const POINTS = { p: 1, n: 3, b: 3, r: 5, q: 9 }
const KINDS = ['p', 'n', 'b', 'r', 'q']

export const pointsOf = (kind) => POINTS[kind] ?? 0

// The pieces taken in `moves`, smallest first, like { w: 'ppn', b: '' }: `w` is
// what White took. A piece that a pawn became counts as that piece.
export function takenIn(moves) {
  const taken = { w: [], b: [] }
  for (const { color, captured } of moves) if (captured) taken[color].push(captured)
  const inOrder = (side) => side.sort((a, b) => KINDS.indexOf(a) - KINDS.indexOf(b)).join('')
  return { w: inOrder(taken.w), b: inOrder(taken.b) }
}

// How many points White is ahead by, from the pieces on the board, so that a
// pawn that became a queen counts too.
export function leadIn(fen) {
  let lead = 0
  for (const letter of fen.split(' ')[0]) {
    const kind = letter.toLowerCase()
    lead += letter === kind ? -pointsOf(kind) : pointsOf(kind)
  }
  return lead
}
