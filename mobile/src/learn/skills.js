// Which lesson's idea a move in a real game used, from the move itself and the
// engine's opinions before and after it. points.js counts them.
import { Chess } from 'chess.js'
import { gainOn, ideasOf, other } from './motifs'
import { chanceFor } from '../shared'

// Losing more winning chance than this, a move was no good use of anything.
const GOOD = 5
const VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 }

const BIG = 'nbrq'
const file = (square) => square.charCodeAt(0)
// Rows counted from this side: its pieces start on 1, and pawns queen on 8.
const row = (square, color) => (color === 'w' ? Number(square[1]) : 9 - Number(square[1]))
const pieces = (chess, color) => chess.board().flat().filter((p) => p && p.color === color)
const worth = (chess, color) => pieces(chess, color).reduce((sum, p) => sum + VALUE[p.type], 0)
const enemyPawns = (chess, color) => chess.findPiece({ type: 'p', color: other(color) })

// A pawn no other pawn can stop, and a square no pawn can ever attack.
const isPassed = (chess, square, color) =>
  !enemyPawns(chess, color).some((p) => Math.abs(file(p) - file(square)) <= 1 && row(p, color) > row(square, color))
const isOutpost = (chess, square, color) =>
  !enemyPawns(chess, color).some((p) => Math.abs(file(p) - file(square)) === 1 && row(p, color) > row(square, color))

const passedPawns = (chess, color) => chess.findPiece({ type: 'p', color }).filter((square) => isPassed(chess, square, color))
const isOpen = (chess, square) => !['w', 'b'].some((color) => chess.findPiece({ type: 'p', color }).some((p) => p[0] === square[0]))

function rooksConnected(chess, color) {
  const home = color === 'w' ? '1' : '8'
  const [a, b] = chess
    .findPiece({ type: 'r', color })
    .filter((square) => square[1] === home)
    .map(file)
    .sort((x, y) => x - y)
  if (!b) return false
  for (let at = a + 1; at < b; at++) if (chess.get(String.fromCharCode(at) + home)) return false
  return true
}

// Attacked, and nowhere to go where it wouldn't be lost as well.
function isTrapped(fen, square, color) {
  const chess = new Chess(fen)
  if (chess.turn() !== color || chess.isCheck()) return false
  return chess.moves({ square, verbose: true }).every((move) => gainOn(move.after, move.to, other(color)) - (VALUE[move.captured] ?? 0) >= 2)
}

// Every rule gets one of your good moves. `danger(chess, color)` are the pieces
// somebody could win right now.
const RULES = {
  castling: ({ move }) => move.san.startsWith('O-O'),
  start: ({ move, n, before, me }) =>
    move.san.startsWith('O-O') && n <= 10 && ['b', 'g', 'c', 'f'].filter((f) => 'nb'.includes(before.get(f + (me === 'w' ? 1 : 8))?.type ?? 'x')).length <= 1,
  loose: ({ move, before, them }) => BIG.includes(move.captured ?? 'x') && !before.attackers(move.to, them).length,
  protect: ({ move, after, me, them, saved }) =>
    !move.captured && saved.some((square) => square !== move.from && after.attackers(square, me).includes(move.to) && after.attackers(square, them).length > 0),
  escape: ({ move, dangerBefore, dangerAfter }) => !move.captured && dangerBefore.includes(move.from) && !dangerAfter.includes(move.to),
  matein1: ({ mate }) => mate,
  count: ({ move, before, them }) =>
    BIG.includes(move.captured ?? 'x') && before.attackers(move.to, them).length > 0 && VALUE[move.piece] >= VALUE[move.captured] && gainOn(move.before, move.to, move.color) >= 1,
  tradeup: ({ move, before, them }) => Boolean(move.captured) && before.attackers(move.to, them).length > 0 && VALUE[move.captured] - VALUE[move.piece] >= 2 && move.piece !== 'k',
  shield: ({ move, before }) => before.isCheck() && move.piece !== 'k' && !move.captured,
  fork: ({ ideas }) => ideas.has('fork'),
  passed: ({ move, before, after, me }) => {
    const already = passedPawns(before, me)
    return passedPawns(after, me).some((square) => !already.includes(square) && square !== move.to) || (move.piece === 'p' && !already.includes(move.from) && !move.promotion && isPassed(after, move.to, me))
  },
  kick: ({ move, after, me, them }) =>
    move.piece === 'p' && !move.captured && !gainOn(move.after, move.to, them) && pieces(after, them).some((p) => BIG.includes(p.type) && after.attackers(p.square, me).includes(move.to)),
  winning: ({ move, before, after, me, them }) =>
    BIG.includes(move.captured ?? 'x') && VALUE[move.captured] === VALUE[move.piece] && worth(before, me) - worth(before, them) >= 3 && after.attackers(move.to, them).length > 0,
  outposts: ({ move, after, me }) =>
    move.piece === 'n' && [5, 6].includes(row(move.to, me)) && isOutpost(after, move.to, me) && after.attackers(move.to, me).some((square) => after.get(square).type === 'p'),
  push: ({ move, after, me }) => move.piece === 'p' && (Boolean(move.promotion) || (row(move.to, me) >= 6 && isPassed(after, move.to, me))),
  connect: ({ before, after, me }) => rooksConnected(after, me) && !rooksConnected(before, me),
  pin: ({ ideas }) => ideas.has('pin'),
  skewer: ({ ideas }) => ideas.has('skewer'),
  tempo: ({ move, n, me, won }) => n <= 15 && 'nbq'.includes(move.piece) && row(move.from, me) === 1 && won.length > 0,
  discovered: ({ ideas }) => ideas.has('discovered'),
  openfiles: ({ move, before, after }) => move.piece === 'r' && isOpen(after, move.to) && !isOpen(before, move.from),
  trapped: ({ move, them, won }) => won.some((square) => isTrapped(move.after, square, them)),
  guard: ({ ideas }) => ideas.has('guard'),
  backrank: ({ ideas }) => ideas.has('backrank'),
  mate2: ({ matesIn, after }) => matesIn === 2 && !after.isGameOver(),
}
export const SKILLS = Object.keys(RULES)

const mateFor = (evaluation, color) => (evaluation?.mate && evaluation.mate > 0 === (color === 'w') ? Math.abs(evaluation.mate) : null)

// The ideas in one move, if it was a good one.
export function usesOf(move, before, after) {
  const me = move.color
  const them = other(me)
  const mate = move.san.endsWith('#')
  if (!mate && (!before || !after || chanceFor(before, me) - chanceFor(after, me) >= GOOD)) return []
  const [was, is] = [new Chess(move.before), new Chess(move.after)]
  const danger = (fen, color) =>
    pieces(new Chess(fen), color)
      .filter((p) => BIG.includes(p.type) && gainOn(fen, p.square, other(color)) >= 2)
      .map((p) => p.square)
  const dangerBefore = danger(move.before, me)
  const dangerAfter = danger(move.after, me)
  const already = danger(move.before, them)
  const matesIn = mateFor(before, me)
  const facts = {
    move,
    me,
    them,
    mate,
    before: was,
    after: is,
    n: Number(move.before.split(' ')[5]),
    ideas: new Set(ideasOf(move.before, move.from + move.to + (move.promotion ?? '')).map(({ id }) => id)),
    dangerBefore,
    dangerAfter,
    // Yours that are safe again, and theirs that you now threaten to win.
    saved: dangerBefore.filter((square) => !dangerAfter.includes(square)),
    won: mate ? [] : danger(move.after, them).filter((square) => !already.includes(square)),
    matesIn: matesIn !== null && mateFor(after, me) === matesIn - 1 ? matesIn : null,
  }
  return SKILLS.filter((id) => RULES[id](facts))
}
