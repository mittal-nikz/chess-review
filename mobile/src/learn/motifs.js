// Names the idea behind a move: a fork, a pin, a free piece and so on. Used to
// explain mistakes, and to check that every lesson really shows what it says.
import { Chess } from 'chess.js'
import { exchangeGain } from '../../../client/src/classify'

const VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 }
const STRAIGHT = [[1, 0], [-1, 0], [0, 1], [0, -1]]
const DIAGONAL = [[1, 1], [1, -1], [-1, 1], [-1, -1]]
const DIRECTIONS = { b: DIAGONAL, r: STRAIGHT, q: [...STRAIGHT, ...DIAGONAL] }

export const other = (color) => (color === 'w' ? 'b' : 'w')
const pieces = (chess, color) => chess.board().flat().filter((p) => p && p.color === color)
const step = (square, [df, dr], n) => {
  const file = square.charCodeAt(0) + df * n
  const rank = Number(square[1]) + dr * n
  return file < 97 || file > 104 || rank < 1 || rank > 8 ? null : String.fromCharCode(file) + rank
}

// Lesson boards may leave out the kings, which the rules would refuse.
export const boardAt = (fen) => new Chess(fen, { skipValidation: true })

// Plays a move written either way (e7e8q or e8=Q). Null if it isn't legal.
export function play(fen, move) {
  const chess = boardAt(fen)
  try {
    const made = /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(move)
      ? chess.move({ from: move.slice(0, 2), to: move.slice(2, 4), promotion: move[4] ?? 'q' })
      : chess.move(move)
    return { chess, move: made }
  } catch {
    return null
  }
}

// The same position with `color` to move.
export function asTurn(fen, color) {
  const parts = fen.split(' ')
  if (parts[1] === color) return fen
  parts[1] = color
  parts[3] = '-'
  return parts.join(' ')
}

// What `color` would win by taking on a square, if it were their turn.
export function gainOn(fen, square, color) {
  try {
    return exchangeGain(new Chess(asTurn(fen, color)), square)
  } catch {
    return 0
  }
}

// Worth attacking: the king, something bigger, or something nobody guards.
const tempting = (chess, target, attacker) =>
  target.type === 'k' ||
  VALUE[target.type] > VALUE[attacker] ||
  (VALUE[target.type] >= 3 && chess.attackers(target.square, target.color).length === 0)

function fork(chess, { to, color, piece, promotion }) {
  const type = promotion ?? piece
  const targets = pieces(chess, other(color)).filter(
    (p) => p.type !== 'p' && chess.attackers(p.square, color).includes(to) && tempting(chess, p, type)
  )
  return targets.length > 1 && exchangeGain(chess, to) === 0 ? targets.map((t) => t.square) : null
}

// Two enemy pieces in one line. In a pin the smaller one stands in front, in a
// skewer the bigger one does.
function lineUp(chess, { to, color, piece, promotion }) {
  const type = promotion ?? piece
  if (!DIRECTIONS[type] || exchangeGain(chess, to) > 0) return null
  for (const direction of DIRECTIONS[type]) {
    const line = []
    for (let n = 1; line.length < 2; n++) {
      const square = step(to, direction, n)
      if (!square) break
      const found = chess.get(square)
      if (found) line.push({ ...found, square })
    }
    const [front, back] = line
    if (!back || front.color === color || back.color === color || front.type === 'p' || back.type === 'p') continue
    const squares = [front.square, back.square]
    if (VALUE[front.type] < VALUE[back.type] && tempting(chess, back, type)) return { id: 'pin', squares }
    if (VALUE[front.type] > VALUE[back.type] && tempting(chess, front, type) && tempting(chess, back, type)) return { id: 'skewer', squares }
  }
  return null
}

// Moving out of the way lets the piece behind attack something.
function discovered(before, chess, { to, from, color }) {
  for (const target of pieces(chess, other(color))) {
    if (target.type === 'p') continue
    const newly = chess
      .attackers(target.square, color)
      .filter((square) => square !== to && !before.attackers(target.square, color).includes(square) && square !== from)
    const attacker = newly.find((square) => tempting(chess, target, chess.get(square).type))
    if (attacker) return [attacker, target.square]
  }
  return null
}

function backRank(chess, move) {
  const king = pieces(chess, other(move.color)).find((p) => p.type === 'k')
  const home = king.color === 'w' ? '1' : '8'
  if (king.square[1] !== home || move.to[1] !== home) return false
  return [-1, 0, 1].some((df) => {
    const square = step(king.square, [df, king.color === 'w' ? 1 : -1], 1)
    return square && chess.get(square)?.color === king.color
  })
}

// Taking the piece that guarded another one.
function removesGuard(before, fenAfter, move) {
  if (!move.captured) return null
  const loose = pieces(new Chess(fenAfter), other(move.color)).find(
    (p) =>
      VALUE[p.type] >= 3 &&
      p.type !== 'k' &&
      before.attackers(p.square, p.color).includes(move.to) &&
      gainOn(before.fen(), p.square, move.color) < 2 &&
      gainOn(fenAfter, p.square, move.color) >= 2
  )
  return loose ? [move.to, loose.square] : null
}

// Every idea in one move, the clearest first: [{ id, squares }].
export function ideasOf(fen, uci) {
  const made = play(fen, uci)
  if (!made) return []
  const { chess, move } = made
  const before = new Chess(fen)
  if (chess.isCheckmate()) return [{ id: backRank(chess, move) ? 'backrank' : 'mate', squares: [move.to] }]
  const ideas = []
  const forked = fork(chess, move)
  if (forked) ideas.push({ id: 'fork', squares: forked })
  const line = lineUp(chess, move)
  if (line) ideas.push(line)
  const opened = discovered(before, chess, move)
  if (opened) ideas.push({ id: 'discovered', squares: opened })
  const guard = removesGuard(before, chess.fen(), move)
  if (guard) ideas.push({ id: 'guard', squares: guard })
  if (move.captured && exchangeGain(before, move.to) >= 2) ideas.push({ id: 'free', squares: [move.to] })
  return ideas
}
