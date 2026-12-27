// Lessons you talk through. The coach plays the other side and says something
// after every move, and his help fades: first he shows you what to play, then
// he only gives hints, and at the end you're on your own.
//
// A lesson has `boards`. Every board has:
//   part    'see', 'help' or 'own'
//   fen     the position; `me` is your side when the coach moves first
//   real    true for a position from a real game
// There are four kinds:
//
//   turns   Moves in a fixed order, yours and the coach's. If he goes first,
//           `open` and `openDraw` can say something before his move.
//   open    Without any turns it's a picture: look at it, and carry on.
//   stars   Squares to visit with your pieces, in `best` moves. Nobody
//           answers, unless you stop where the coach can take you.
//   play    You play it out against the engine: { goal: 'mate' }, or
//           { goal: 'promote' }, or { goal: 'hold', moves: 12 } to save a draw.
//           `tips` is what he says on the way, see tipFor().
//
// A turn of yours, and a board with stars or to play out, has:
//   ask, draw       said and drawn while it's your move
//   say, sayDraw    said and drawn once you've done it
//   hint, hintDraw  the first hint; the second one shows the move
// And only a turn of yours:
//   move            what you should play
//   wrong           answers to tempting moves, with the coach's reply if there
//                   is one to show: { Rxd7: ['why not', 'Kxd7'] }
//   also            other moves that are just as good: { Rc1: 'what to say' }
//   safe            said after any other move that loses nothing
//   any             true if the move isn't meant to be a good one
//   miss            said after other wrong moves, instead of the lesson's own
// A turn of the coach's has only `move`, `say` and `sayDraw`.
//
// Drawings are written as 'gold d5, red e6d5': a square or an arrow, in gold
// (look here), red (guards and dangers) or green (what to play).
// lessons/HOWTO.md is about writing a good lesson, and scripts/check-lessons.mjs
// tests all of it with the engine.
import { other, play } from './motifs'
import { whyBad } from './why'
import { colors } from '../theme'

export const PARTS = { see: 'See it', help: 'With help', own: 'On your own' }

export const NAMES = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' }

const TINTS = { gold: 'rgba(227, 176, 75, 0.78)', red: 'rgba(201, 71, 58, 0.62)', green: 'rgba(15, 110, 114, 0.45)' }
const INKS = { gold: 'rgba(214, 152, 38, 0.95)', red: 'rgba(201, 71, 58, 0.92)', green: colors.arrow }

// 'gold d5, red e6d5' as coloured squares and arrows for the board. A green
// arrow is a guide: it shows the move to play.
export function drawing(...texts) {
  const marks = {}
  const arrows = []
  let guide = false
  for (const part of texts.filter(Boolean).join(',').split(',').filter(Boolean)) {
    const [color, where] = part.trim().split(' ')
    if (where.length === 2) marks[where] = TINTS[color]
    else {
      arrows.push({ from: where.slice(0, 2), to: where.slice(2, 4), color: INKS[color] })
      guide ||= color === 'green'
    }
  }
  return { marks, arrows, guide }
}

export const sideOf = (board) => board.me ?? board.fen.split(' ')[1]

// A move of the coach's, in words that everybody can read.
const told = ({ san, piece, captured, promotion, to }) => {
  if (san.startsWith('O-O')) return 'I castle'
  const does = captured ? `takes your ${NAMES[captured]} on ${to}` : `goes to ${to}`
  return `my ${NAMES[piece]} ${does}${promotion ? ` and becomes a ${NAMES[promotion]}` : ''}`
}

// Why a move was wrong, said by the one you're playing against, with the reply
// that shows it. Null when nothing much is lost.
export function comeback({ fen, made, before, after }) {
  const { from, to, promotion, captured: took } = made.move
  const reply = after?.bestMove
  const bad = whyBad({ fen, uci: from + to + (promotion ?? ''), reply, before, after })
  const answer = bad && play(made.chess.fen(), reply)
  if (!answer) return null
  const { move, chess } = answer
  const yours = (bad.squares ?? []).map((square) => NAMES[(chess.get(square) ?? made.chess.get(square)).type])
  const taken = `my ${NAMES[move.piece]} takes`
  const say = (text) => ({ text, reply: answer })
  switch (bad.id) {
    case 'mated':
      return say(`Careful! Now ${told(move)}, and ${chess.isCheckmate() ? 'that’s checkmate' : 'you can’t escape checkmate any more'}.`)
    case 'count':
      return say(`My ${NAMES[took]} had a guard. Now ${taken} your ${NAMES[move.captured]}.`)
    case 'square':
      return say(`That square isn’t safe. Now ${taken} your ${NAMES[move.captured]}.`)
    case 'loose':
      return say(`That leaves your ${NAMES[move.captured]} alone, so ${taken} it.`)
    case 'threat':
      return say(yours[0] ? `Your ${yours[0]} on ${bad.squares[0]} is still in danger.` : `Your ${NAMES[move.captured]} was in danger, and now ${taken} it.`)
    case 'fork':
      return say(`Careful! Now ${told(move)} and attacks ${yours[0] === yours[1] ? `both your ${yours[0]}s` : `your ${yours[0]} and your ${yours[1]}`} at once.`)
    case 'pin':
    case 'skewer':
      return say(`Careful! Now ${told(move)}, and your ${yours[0]} and your ${yours[1]} stand in one line.`)
    case 'discovered':
      return say(`Careful! Now ${told(move)} and opens an attack on your ${yours[1]}.`)
    case 'guard':
      return say(`Careful! Now ${told(move)}, and your ${yours[1]} has lost its guard.`)
    default:
      return null
  }
}

// --- Playing it out ---

const kingOf = (chess, color) => chess.board().flat().find((p) => p?.type === 'k' && p.color === color).square
// How far you've got. A tip `until: 'edge'` is said until the coach's king is
// on the edge of the board, `close` until your king is within two steps of his,
// and `ahead` until your king has reached the last three rows.
const REACHED = {
  edge: (chess, me) => /[ah]|[18]/.test(kingOf(chess, other(me))),
  close: (chess, me) => {
    const [a, b] = [kingOf(chess, me), kingOf(chess, other(me))]
    return Math.max(Math.abs(a.charCodeAt(0) - b.charCodeAt(0)), Math.abs(a[1] - b[1])) <= 2
  },
  ahead: (chess, me) => (me === 'w' ? kingOf(chess, me)[1] >= 6 : kingOf(chess, me)[1] <= 3),
}
export const tipFor = (tips, chess, me) => tips.find((tip) => !tip.until || !REACHED[tip.until](chess, me)).say
