// For writing lessons: what the engine thinks of a position, and of every
// position along a line of moves. Shows whether an idea really works before
// any words are written about it.
//   node mobile/scripts/try-board.mjs 'FEN' 'Rxd5 Kf8 Rd8#'
//   node mobile/scripts/try-board.mjs boards.json      [["name", "FEN", "moves"], ...]
// Options: --engines 2, --lines 4
import fs from 'fs'
import { chance, done, load, option, pool } from './lesson-tools.mjs'

const { boardAt, gainOn, other, play } = await load('mobile/src/learn/motifs.js')
const [, , source, moves = ''] = process.argv
const boards = source.endsWith('.json') ? JSON.parse(fs.readFileSync(source)) : [['board', source, moves.startsWith('--') ? '' : moves]]
const lines = Number(option('lines', 4))

const written = (fen, pv) => {
  const sans = []
  for (const uci of pv.slice(0, 4)) {
    const made = play(fen, uci)
    if (!made) break
    sans.push(made.move.san)
    fen = made.chess.fen()
  }
  return sans.join(' ')
}
const worth = (line) => (line.mate !== null ? `mate ${line.mate}` : `${line.cp > 0 ? '+' : ''}${(line.cp / 100).toFixed(1)}`)
// Pieces that could be taken for a profit, and whether anybody guards them.
const inDanger = (fen, color) =>
  boardAt(fen)
    .board()
    .flat()
    .filter((p) => p && p.color === color && p.type !== 'k' && gainOn(fen, p.square, other(color)) > 0)
    .map((p) => p.type.toUpperCase() + p.square + (boardAt(fen).attackers(p.square, color).length ? '' : ' (loose)'))

const out = []
await pool(boards.map((board, i) => [...board, i]), Number(option('engines', 2)), async (engine, [name, fen, line = '', i]) => {
  const text = [`\n${name}  ${fen}`]
  let now = fen
  try {
    for (const san of [...line.split(' ').filter(Boolean), null]) {
      const chess = boardAt(now)
      const turn = chess.turn()
      if (chess.isAttacked(chess.findPiece({ type: 'k', color: other(turn) })[0], turn)) text.push('  NOT LEGAL: the side that just moved is in check')
      if (chess.isGameOver()) {
        text.push(`  ${chess.isCheckmate() ? 'checkmate' : chess.isStalemate() ? 'stalemate' : 'draw'}`)
        break
      }
      const top = await engine.top(now, lines)
      const danger = [...inDanger(now, 'w').map((p) => `white ${p}`), ...inDanger(now, 'b').map((p) => `black ${p}`)].join(', ')
      const list = top.map((t) => `${written(now, t.pv.slice(0, 1))} ${worth(t)} ${chance(t).toFixed(0)}%`).join(', ')
      text.push(`  ${turn === 'w' ? 'White' : 'Black'}${san ? ` plays ${san}` : ''}. Best: ${list}. Line: ${written(now, top[0].pv)}${danger ? `. In danger: ${danger}` : ''}`)
      if (!san) break
      const made = play(now, san)
      if (!made) {
        text.push(`  NOT LEGAL: ${san}`)
        break
      }
      if (made.move.san !== san) text.push(`  (written ${made.move.san}, not ${san})`)
      now = made.chess.fen()
    }
  } catch (error) {
    text.push(`  FAILED: ${error.message}`)
  }
  out[i] = text.join('\n')
})
console.log(out.join('\n'))
await done()
