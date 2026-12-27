// Tests every board of the lessons with the engine: legal moves, one clear
// answer, wrong moves that really are wrong, and won games that can be won.
// Run it after changing a lesson.
//   node mobile/scripts/check-lessons.mjs [lesson,lesson] [--all] [--read] [--engines 2]
// --all also shows what's fine but worth a look, and --read prints the lessons
// as a conversation, without the engine.
import fs from 'fs'
import { chance, done, load, option, pool, ROOT } from './lesson-tools.mjs'

const { boardAt, other, play } = await load('mobile/src/learn/motifs.js')
const { drawing, PARTS, sideOf } = await load('mobile/src/learn/talk.js')
const { fewestMoves } = await load('mobile/src/learn/stars.js')
const { sanForUci, terminalEval } = await load('client/src/pgnUtil.js')

const FOLDER = 'mobile/src/learn/lessons'
// Against a king without any helpers, the engine's numbers jump around.
const alone = (fen) => (fen.split(' ')[1] === 'w' ? !/[qrbnp]/.test(fen.split(' ')[0]) : !/[QRBNP]/.test(fen.split(' ')[0]))
const asked = process.argv[2]?.startsWith('--') ? null : process.argv[2]?.split(',')
const names = asked ?? fs.readdirSync(`${ROOT}/${FOLDER}`).filter((file) => file.endsWith('.js')).map((file) => file.slice(0, -3))
const lessons = []
for (const name of names) {
  const lesson = (await load(`${FOLDER}/${name}.js`)).default
  if (lesson?.boards) lessons.push(lesson)
  else if (asked) throw new Error(`${name}.js has no boards`)
}

const LONGEST = 175
const uciOf = (move) => move.from + move.to + (move.promotion ?? '')
const isYours = (board, fen) => fen.split(' ')[1] === sideOf(board)

// --- As a conversation ---

if (option('read')) {
  for (const lesson of lessons) {
    console.log(`\n===== ${lesson.id}: ${lesson.title}. ${lesson.about}`)
    lesson.boards.forEach((board, i) => {
      console.log(`\n${i + 1}. ${PARTS[board.part]}${board.real ? ', real game' : ''}  ${board.fen}`)
      if (board.open) console.log(`   COACH: ${board.open}`)
      if (board.stars || board.play) {
        console.log(`   COACH: ${board.ask}\n   [${board.stars ? `stars ${board.stars.join(' ')} in ${board.best}` : JSON.stringify(board.play)}]`)
        for (const tip of board.tips ?? []) console.log(`   tip${tip.until ? ` until ${tip.until}` : ''}: ${tip.say}`)
        if (board.hint) console.log(`   hint: ${board.hint}`)
        console.log(`   COACH: ${board.say}`)
      }
      let fen = board.fen
      for (const turn of board.turns ?? []) {
        if (turn.ask) console.log(`   COACH: ${turn.ask}`)
        if (turn.hint) console.log(`      hint: ${turn.hint}`)
        for (const [san, [text, reply]] of Object.entries(turn.wrong ?? {})) console.log(`      ${san}? ${text}${reply ? ` (${reply})` : ''}`)
        for (const [san, text] of Object.entries(turn.also ?? {})) console.log(`      or ${san}: ${text}`)
        if (turn.safe) console.log(`      or anything safe: ${turn.safe}`)
        console.log(`   ${isYours(board, fen) ? 'YOU' : 'COACH'} ${turn.move}\n   COACH: ${turn.say}`)
        fen = play(fen, turn.move)?.chess.fen() ?? fen
      }
    })
    console.log(`\n   Remember: ${lesson.remember.join(' | ')}`)
  }
  await done()
}

// --- What every lesson needs ---

const problems = []
const report = (where, wrong, info = []) => {
  if (wrong.length) problems.push(where)
  if (wrong.length || (option('all') && info.length)) console.log(`${where}: ${[...wrong, ...info].join(' | ')}`)
}

const seen = new Map()
for (const { id, title, about, icon, version, miss, remember, boards } of lessons) {
  const wrong = []
  if (!(title?.length <= 26)) wrong.push('TITLE missing or longer than 26')
  if (!(about?.length <= 42)) wrong.push('ABOUT missing or longer than 42')
  if (!'kqrbnp'.includes(icon ?? '-')) wrong.push('ICON')
  if (!version) wrong.push('VERSION missing')
  if (!miss) wrong.push('MISS missing')
  if (remember?.length !== 3 || remember.some((line) => line.length > 90)) wrong.push('REMEMBER needs three lines of at most 90 letters')
  const order = boards.map((board) => Object.keys(PARTS).indexOf(board.part))
  if (order.some((part, i) => part < 0 || part < order[i - 1])) wrong.push('PARTS out of order')
  if (new Set(order).size < 3) wrong.push('PARTS missing')
  boards.forEach((board, i) => {
    const place = board.fen.split(' ', 2).join(' ')
    const first = seen.get(place)
    // The same position may come back within a lesson, or start an opening.
    if (first && !first.startsWith(`${id} `) && board.fen.split(' ')[0].replace(/[^a-z]/gi, '').length < 30) wrong.push(`SAME BOARD ${i + 1} as ${first}`)
    else if (!first) seen.set(place, `${id} ${i + 1}`)
  })
  const turns = boards.flatMap((board) => board.turns ?? [])
  const answers = turns.reduce((sum, turn) => sum + Object.keys(turn.wrong ?? {}).length, 0)
  const words = turns.flatMap((turn) => [turn.ask, turn.say]).filter(Boolean)
  const length = words.join(' ').split(/\s+/).length / Math.max(1, words.length)
  report(id, wrong, [`${boards.length} boards, ${boards.filter((b) => b.real).length} from real games, ${answers} answers to wrong moves, ${length.toFixed(0)} words each time`])
}

// --- Every board ---

async function check(engine, lesson, board) {
  const wrong = []
  const info = []
  const me = sideOf(board)
  const words = (text, what) => {
    if (!text) wrong.push(`MISSING ${what}`)
    else if (text.length > LONGEST) wrong.push(`LONG ${text.length} ${what}: ${text.slice(0, 40)}`)
    else if (/["'<>]|--|—| - /.test(text)) wrong.push(`QUOTES or dashes in ${what}: ${text.slice(0, 40)}`)
  }
  const drawn = (fen, text, move) => {
    const chess = boardAt(fen)
    for (const part of (text ?? '').split(',').filter(Boolean)) {
      const [color, where] = part.trim().split(' ')
      if (!/^(gold|red|green)$/.test(color) || !/^([a-h][1-8]){1,2}$/.test(where ?? '')) wrong.push(`DRAWING ${part}`)
      else if (where.length === 4 && !chess.get(where.slice(0, 2)) && !chess.get(where.slice(2))) wrong.push(`EMPTY ARROW ${part}`)
      else if (move && color === 'green' && where.length === 4 && where !== uciOf(move).slice(0, 4)) wrong.push(`GREEN ARROW ${where} isn’t the move ${move.san}`)
    }
  }
  const placed = board.fen.split(' ')[0]
  const kings = placed.includes('K') && placed.includes('k')
  if (kings) {
    const chess = boardAt(board.fen)
    if (chess.isAttacked(chess.findPiece({ type: 'k', color: other(chess.turn()) })[0], chess.turn())) wrong.push('NOT A LEGAL POSITION')
    const at = (square, type, color) => chess.get(square)?.type === type && chess.get(square).color === color
    const rights = { K: ['e1', 'h1', 'w'], Q: ['e1', 'a1', 'w'], k: ['e8', 'h8', 'b'], q: ['e8', 'a8', 'b'] }
    for (const right of board.fen.split(' ')[2].replace('-', '')) {
      const [king, rook, color] = rights[right]
      if (!at(king, 'k', color) || !at(rook, 'r', color)) wrong.push(`CASTLING ${right} isn’t possible`)
    }
  }
  drawn(board.fen, board.openDraw)

  if (!board.turns?.length && !board.stars && !board.play) {
    words(board.open, 'open')
    return { wrong, info }
  }
  if (board.stars || board.play) {
    for (const what of ['ask', 'say']) words(board[what], what)
    if (board.hint) words(board.hint, 'hint')
    drawn(board.fen, board.draw)
    drawn(board.fen, board.hintDraw)
    if (board.fen.split(' ')[1] !== me) wrong.push('It has to be your move')
  }
  if (board.stars) {
    const best = fewestMoves(board.fen, board.stars, me)
    if (best !== board.best) wrong.push(`BEST is ${best}, not ${board.best}`)
    if (board.part !== 'see') words(board.hint, 'hint')
    return { wrong, info }
  }
  if (board.play) {
    const { goal, moves } = board.play
    for (const tip of board.tips ?? [{}]) words(tip.say, 'tip')
    if (board.tips?.at(-1).until) wrong.push('The last tip can’t have an `until`')
    let fen = board.fen
    let n = 0
    let result = null
    let low = 100
    while (n < 110 && !result) {
      const [top] = await engine.top(fen, 1)
      const mine = fen.split(' ')[1] === me
      if (mine) low = Math.min(low, chance(top))
      const { chess, move } = play(fen, top.pv[0])
      fen = chess.fen()
      n += 1
      if (chess.isCheckmate()) result = 'mate'
      else if (goal === 'promote' && move.promotion && mine) result = 'promote'
      else if (goal === 'hold' && (chess.isDraw() || n / 2 >= moves)) result = 'hold'
      else if (chess.isDraw()) result = 'draw'
    }
    info.push(`${result} in ${Math.ceil(n / 2)} moves, never below ${low.toFixed(0)}%`)
    if (result !== goal) wrong.push(`GOAL is ${goal}, but it ends in ${result}`)
    if (low < (goal === 'hold' ? 26 : 72)) wrong.push(`TOO CLOSE, down to ${low.toFixed(0)}%`)
    return { wrong, info }
  }

  // Winning chance after a move, for the one who made it.
  const after = async (top, made) => {
    const over = terminalEval(made.chess.fen())
    if (over) return over.winner ? 100 : 50
    const line = top.find((t) => t.pv[0] === uciOf(made.move))
    return line ? chance(line) : 100 - chance((await engine.top(made.chess.fen(), 1))[0])
  }
  if (board.open) words(board.open, 'open')
  let fen = board.fen
  let said = null
  for (const turn of board.turns) {
    const made = play(fen, turn.move)
    if (!made) return { wrong: [...wrong, `ILLEGAL ${turn.move} in ${fen}`], info }
    if (made.move.san !== turn.move) wrong.push(`WRITTEN ${turn.move}, should be ${made.move.san}`)
    words(turn.say, `say ${turn.move}`)
    drawn(made.chess.fen(), turn.sayDraw)
    if (made.move.color !== me) {
      said = turn
      fen = made.chess.fen()
      continue
    }
    words([said?.say, turn.ask].filter(Boolean).join(' '), `ask ${turn.move}`)
    drawn(fen, turn.draw, made.move)
    drawn(fen, turn.hintDraw)
    if (said) drawn(fen, said.sayDraw, made.move)
    const guided = drawing(turn.draw, said?.sayDraw).guide
    if (board.part === 'see' && !guided && !turn.hint) wrong.push(`HINT or a green arrow for ${turn.move}`)
    if (board.part !== 'see') words(turn.hint, `hint ${turn.move}`)
    if (board.part === 'own' && turn.draw) wrong.push('DRAWN HELP on your own')
    if (kings && !turn.any) {
      const top = await engine.top(fen, 8)
      const best = chance(top[0])
      const own = await after(top, made)
      // Among easily won positions the engine's numbers mean little.
      if (best - own > 4 && own < (alone(fen) ? 80 : 90)) wrong.push(`WEAK ${turn.move} ${own.toFixed(0)}%, ${sanForUci(fen, top[0].pv[0])} ${best.toFixed(0)}%`)
      if (best < 20 && own < 50) info.push(`LOST anyway, ${best.toFixed(0)}%`)
      const close = top.filter((t) => t.pv[0] !== uciOf(made.move) && best - chance(t) < 4 && !turn.also?.[sanForUci(fen, t.pv[0])])
      if (close.length && !turn.safe) info.push(`${turn.move}, or just as good: ${close.map((t) => sanForUci(fen, t.pv[0])).join(' ')}`)
      for (const [san, text] of Object.entries(turn.also ?? {})) {
        const too = play(fen, san)
        words(text, `also ${san}`)
        if (too?.move.san !== san) wrong.push(`ILLEGAL also ${san}`)
        else if (best - (await after(top, too)) > 8) wrong.push(`ALSO ${san} is worse`)
      }
      for (const [san, answer] of Object.entries(turn.wrong ?? {})) {
        const bad = play(fen, san)
        if (!Array.isArray(answer)) wrong.push(`ANSWER to ${san} has to be a list`)
        words(answer[0], `answer to ${san}`)
        if (bad?.move.san !== san) {
          wrong.push(`ILLEGAL wrong ${san}`)
          continue
        }
        if (best - (await after(top, bad)) < 8) wrong.push(`WRONG ${san} is fine`)
        if (!answer[1]) continue
        const back = play(bad.chess.fen(), answer[1])
        if (back?.move.san !== answer[1]) wrong.push(`ILLEGAL reply ${answer[1]} to ${san}`)
        else {
          const replies = await engine.top(bad.chess.fen(), 5)
          const loss = chance(replies[0]) - (await after(replies, back))
          if (loss > 6) wrong.push(`REPLY ${answer[1]} to ${san} is weak, ${sanForUci(bad.chess.fen(), replies[0].pv[0])} was better`)
        }
      }
      if (turn.safe) {
        words(turn.safe, 'safe')
        info.push(`safe: ${top.filter((t) => best - chance(t) < 8).map((t) => sanForUci(fen, t.pv[0])).join(' ')}`)
      }
    }
    said = null
    fen = made.chess.fen()
  }
  return { wrong, info }
}

const jobs = lessons.flatMap((lesson) => lesson.boards.map((board, i) => ({ lesson, board, i })))
await pool(jobs, Number(option('engines', 4)), async (engine, { lesson, board, i }) => {
  const { wrong, info } = await check(engine, lesson, board).catch((error) => ({ wrong: [`BROKEN ${error.message}`], info: [] }))
  report(`${lesson.id} ${i + 1}`, wrong, info)
})
console.log(`${jobs.length} boards in ${lessons.length} lesson${lessons.length === 1 ? '' : 's'}, ${problems.length ? `to fix: ${problems.join(', ')}` : 'nothing to fix'}`)
await done(problems.length ? 1 : 0)
