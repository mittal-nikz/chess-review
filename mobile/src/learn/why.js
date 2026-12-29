// Says in plain words why a move was a mistake, what the better move does, and
// the one habit that would have helped. Only rules and the engine's own lines,
// so it works offline.
import { Chess } from 'chess.js'
import { gainOn, ideasOf, other, play } from './motifs'
import { capitalize } from '../format'
import { pointsOf } from '../material'
import { sanForUci } from '../shared'

const NAMES = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' }

export const HABITS = {
  king: 'Before you move, look at every check they have.',
  loose: 'After choosing a move, ask what it leaves unprotected.',
  square: 'Before you put a piece somewhere, check who can take it there.',
  count: 'Before you take, count who can take back.',
  fork: 'Watch for squares where one enemy piece could hit two of yours.',
  line: 'Watch out when two of your pieces stand in one line.',
  look: 'Before you move, look for checks, captures and threats of your own.',
}
const LESSON_OF = {
  fork: 'fork',
  pin: 'pin',
  skewer: 'skewer',
  discovered: 'discovered',
  guard: 'guard',
  free: 'loose',
  backrank: 'backrank',
}

// What to call the one who moved, and the other. `mine` is whether the move was
// yours. It's null on the free board, where nobody is "you".
function voice(mine, color) {
  if (mine === null) {
    const [me, them] = color === 'w' ? ['White', 'Black'] : ['Black', 'White']
    return { you: me, your: `${me}’s`, them, theirs: `${them}’s` }
  }
  return mine
    ? { you: 'you', your: 'your', them: 'them', theirs: 'theirs' }
    : { you: 'they', your: 'their', them: 'you', theirs: 'yours' }
}

const list = (words) => (words.length > 1 ? `${words.slice(0, -1).join(', ')} and ${words.at(-1)}` : words[0])
const at = (chess, square) => NAMES[chess.get(square)?.type]
const both = (chess, squares) => {
  const names = squares.map((s) => at(chess, s))
  // Two pieces of one kind read better together: "both rooks".
  return names.length === 2 && names[0] === names[1] ? `both ${names[0]}s` : list(names.map((name) => `the ${name}`))
}

// Taking back isn't winning a piece: the whole trade on that square counts, up
// to the last move in `played`. Null when this move doesn't take back, or
// when it really does win something.
function takingBack(fenAfter, move, played) {
  let trade = pointsOf(move.captured) - gainOn(fenAfter, move.to, other(move.color))
  let from = played.length
  let pawn = move.captured === 'p'
  while (from > 0 && played[from - 1].captured && played[from - 1].to === move.to) {
    from -= 1
    const { color, captured } = played[from]
    trade += color === move.color ? pointsOf(captured) : -pointsOf(captured)
    pawn ||= color === move.color && captured === 'p'
  }
  if (!move.captured || from === played.length || trade >= 2) return null
  if (trade < 0) return `takes the ${NAMES[move.captured]} in return.`
  if (trade === 0) return 'takes back, so it’s an even trade.'
  return pawn ? 'takes back, and the trade wins a pawn.' : 'takes back, and comes out slightly ahead.'
}

// What a good move does: { text, idea }. `played` are the moves before it.
export function whyGood(fen, uci, mine = true, played = []) {
  const made = play(fen, uci)
  if (!made) return null
  const { chess, move } = made
  const [idea] = ideasOf(fen, uci)
  const { your, theirs } = voice(mine, move.color)
  const say = (text) => ({ text: `${move.san} ${text}`, idea: idea?.id ?? null })
  const back = (!idea || idea.id === 'free') && takingBack(chess.fen(), move, played)
  if (back) return say(back)
  switch (idea?.id) {
    case 'mate':
    case 'backrank':
      return say('is checkmate.')
    case 'fork':
      return say(`attacks ${both(chess, idea.squares)} at once.`)
    case 'pin':
      return say(`pins the ${at(chess, idea.squares[0])} to the ${at(chess, idea.squares[1])}.`)
    case 'skewer':
      return say(`attacks the ${at(chess, idea.squares[0])}, with the ${at(chess, idea.squares[1])} behind it.`)
    case 'discovered':
      return say(
        `opens the way for ${your} ${at(chess, idea.squares[0])} to attack ${
          at(chess, idea.squares[0]) === at(chess, idea.squares[1]) ? theirs : `the ${at(chess, idea.squares[1])}`
        }.`
      )
    case 'guard':
      return say(`takes the piece that guards the ${at(chess, idea.squares[1])}.`)
    case 'free':
      return say(`wins the ${NAMES[move.captured]}.`)
    default:
      return say(quietly(fen, chess, move, your))
  }
}

// Squares of `color`'s pieces that could be taken for a profit, if it were the
// other side's turn.
const inDanger = (fen, color, least = 2) =>
  new Chess(fen)
    .board()
    .flat()
    .filter((p) => p && p.color === color && p.type !== 'k' && gainOn(fen, p.square, other(color)) >= least)
    .map((p) => p.square)

// What a move without a named idea does.
function quietly(fen, chess, move, your) {
  const me = move.color
  const fenAfter = chess.fen()
  const saved = inDanger(fen, me).filter((square) => square !== move.from)
  const still = inDanger(fenAfter, me)
  if (inDanger(fen, me).includes(move.from) && !still.includes(move.to)) return `brings ${your} ${NAMES[move.piece]} to safety.`
  const threat = inDanger(fenAfter, other(me)).find((square) => !inDanger(fen, other(me)).includes(square))
  if (move.captured) {
    const profit = gainOn(fen, move.to, me) > 0
    const does = profit ? `wins the ${NAMES[move.captured]}` : move.captured === move.piece ? `trades ${NAMES[move.piece]}s` : `takes the ${NAMES[move.captured]}`
    return threat ? `${does} and attacks the ${at(chess, threat)}.` : `${does}.`
  }
  const helped = saved.find((square) => !still.includes(square))
  if (helped) return `saves ${your} ${at(chess, helped)}.`
  if (threat) return `attacks the ${at(chess, threat)}.`
  return chess.isCheck() ? 'gives a useful check.' : 'was stronger.'
}

const matesFor = (evaluation, color) =>
  evaluation?.winner ? evaluation.winner === color : Boolean(evaluation?.mate) && evaluation.mate > 0 === (color === 'w')

// `reply` is the engine's answer to the move. `before` and `after` are its
// opinions of the two positions. Nothing here gives the better move away.
// `squares` are the pieces it's about, unless it's the one that gets taken.
export function whyBad({ fen, uci, reply, before, after, mine = true }) {
  const made = play(fen, uci)
  if (!made) return null
  const { chess, move } = made
  const me = move.color
  const { your } = voice(mine, me)
  const Your = capitalize(your)
  const fenAfter = chess.fen()
  const answer = reply && reply !== '(none)' ? play(fenAfter, reply) : null
  const san = answer?.move.san
  const say = (id, text, habit, lesson, squares) => ({ id, text, habit: HABITS[habit], lesson: lesson ?? null, squares })

  if (answer && matesFor(after, other(me)) && !matesFor(before, other(me))) {
    const idea = ideasOf(fenAfter, reply)[0]?.id
    return say(
      'mated',
      answer.chess.isCheckmate() ? `This allows ${san.replace('#', '')}, and it’s checkmate.` : `This allows a forced checkmate, starting with ${san}.`,
      'king',
      idea === 'backrank' ? 'backrank' : null
    )
  }
  if (answer?.move.captured && gainOn(fenAfter, answer.move.to, other(me)) >= 2) {
    const { to, captured } = answer.move
    if (to === move.to) {
      return move.captured
        ? say('count', `The ${NAMES[move.captured]} was guarded: ${san} takes ${your} ${NAMES[captured]} back.`, 'count', 'count')
        : say('square', `${Your} ${NAMES[captured]} isn’t safe on ${to}: ${san} takes it.`, 'square', 'loose')
    }
    const wasSafe = gainOn(fen, to, other(me)) < 2
    return wasSafe
      ? say('loose', `This leaves ${your} ${NAMES[captured]} on ${to} unprotected, and ${san} takes it.`, 'loose', 'loose')
      : say('threat', `${Your} ${NAMES[captured]} on ${to} was under attack, and this doesn’t save it.`, 'king', 'loose')
  }
  if (answer) {
    const [idea] = ideasOf(fenAfter, reply).filter((i) => i.id !== 'free')
    const board = answer.chess
    if (idea?.id === 'fork') return say('fork', `This walks into a fork: ${san} hits ${both(board, idea.squares)}.`, 'fork', 'fork', idea.squares)
    if (idea?.id === 'pin' || idea?.id === 'skewer') {
      const [front, back] = idea.squares.map((s) => at(board, s))
      return say(idea.id, `After ${san}, ${your} ${front} and ${back} are lined up.`, 'line', idea.id, idea.squares)
    }
    if (idea?.id === 'discovered') {
      return say('discovered', `${san} opens an attack on ${your} ${at(board, idea.squares[1])}.`, 'line', 'discovered', idea.squares)
    }
    if (idea?.id === 'guard') {
      return say('guard', `${san} removes the guard of ${your} ${at(new Chess(fenAfter), idea.squares[1])}.`, 'loose', 'guard', idea.squares)
    }
    // Not taken yet, but about to be.
    const before = inDanger(fenAfter, me)
    const hit = inDanger(board.fen(), me).find((square) => !before.includes(square))
    if (hit) return say('attack', `${san} then attacks ${your} ${at(board, hit)} on ${hit}.`, 'square', null)
    if (answer.move.captured === 'p' && gainOn(fenAfter, answer.move.to, other(me)) === 1) {
      return say('pawn', `This loses the pawn on ${answer.move.to}.`, 'loose', null)
    }
    // Something of yours was already hanging and still is.
    if (before[0]) return say('threat', `${Your} ${at(new Chess(fenAfter), before[0])} on ${before[0]} is still in danger.`, 'king', 'loose', [before[0]])
  }
  return null
}

const SMALL = new Set(['attack', 'pawn'])
const BIG = new Set(['mate', 'backrank', 'fork', 'skewer', 'free'])

// Everything the coach says about one mistake.
export function explainMistake({ fen, uci, reply, better, before, after, mine = true, played }) {
  const good = better ? whyGood(fen, better, mine, played) : null
  let bad = whyBad({ fen, uci, reply, before, after, mine })
  const { you, them } = voice(mine, fen.split(' ')[1])
  const You = capitalize(you)
  // Losing a pawn matters less than the big chance that was missed.
  if (SMALL.has(bad?.id) && BIG.has(good?.idea)) bad = null
  const missedMate = matesFor(before, fen.split(' ')[1]) && !matesFor(after, fen.split(' ')[1])
  return {
    cause: bad?.id ?? (missedMate ? 'missedmate' : good?.idea ? 'missed' : 'quiet'),
    bad:
      bad?.text ??
      (missedMate
        ? `${You} had a forced checkmate here.`
        : good?.idea
          ? `${You} missed a good chance here.`
          : / wins the /.test(good?.text)
            ? `${You} missed a chance to win something.`
            : `It gives ${them} an easier game.`),
    good: good?.text ?? null,
    better: better ? sanForUci(fen, better) : null,
    habit: bad?.habit ?? HABITS.look,
    lesson: bad?.lesson ?? LESSON_OF[good?.idea] ?? null,
  }
}
