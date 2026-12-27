// Positions put together by hand, and games pasted as text.
import { Chess } from 'chess.js'

const FILES = 'abcdefgh'
const NAMES = { w: 'White', b: 'Black' }
const other = (color) => (color === 'w' ? 'b' : 'w')

// `squares` is { e4: 'wP', ... }.
export function fenOf(squares, turn) {
  const rows = []
  for (let rank = 8; rank > 0; rank--) {
    let row = ''
    let empty = 0
    for (const file of FILES) {
      const piece = squares[file + rank]
      if (!piece) {
        empty += 1
        continue
      }
      row += (empty || '') + (piece[0] === 'w' ? piece[1] : piece[1].toLowerCase())
      empty = 0
    }
    rows.push(row + (empty || ''))
  }
  return `${rows.join('/')} ${turn} ${castling(squares)} - 0 1`
}

// A king and a rook on their first squares are taken to be able to castle.
function castling(squares) {
  const rights = [
    ['K', 'wK', 'e1', 'h1'],
    ['Q', 'wK', 'e1', 'a1'],
    ['k', 'bK', 'e8', 'h8'],
    ['q', 'bK', 'e8', 'a8'],
  ].filter(([, king, home, corner]) => squares[home] === king && squares[corner] === `${king[0]}R`)
  return rights.map(([right]) => right).join('') || '-'
}

// What has to be put right before the engine can look at it, or null.
export function problemWith(squares, turn) {
  const entries = Object.entries(squares)
  const kings = {}
  for (const color of ['w', 'b']) {
    const count = (type) => entries.filter(([, piece]) => piece === color + type).length
    if (count('K') > 1) return `${NAMES[color]} can have only one king.`
    kings[color] = entries.find(([, piece]) => piece === `${color}K`)?.[0]
    const pawns = count('P')
    if (pawns > 8) return `${NAMES[color]} has more than eight pawns.`
    // Anything beyond the first set must once have been a pawn.
    const extra = [['Q', 1], ['R', 2], ['B', 2], ['N', 2]].reduce((sum, [type, had]) => sum + Math.max(0, count(type) - had), 0)
    if (extra + pawns > 8) return `${NAMES[color]} has more pieces than a game allows.`
  }
  if (!kings.w && !kings.b) return 'Both sides need a king.'
  if (!kings.w || !kings.b) return `${NAMES[kings.w ? 'b' : 'w']} still needs a king.`
  if (entries.some(([square, piece]) => piece[1] === 'P' && /[18]/.test(square))) return 'A pawn can’t stand on the first or last row.'
  const apart = (part) => Math.abs(kings.w.charCodeAt(part) - kings.b.charCodeAt(part))
  if (Math.max(apart(0), apart(1)) < 2) return 'The two kings can’t stand next to each other.'
  const waits = other(turn)
  if (new Chess(fenOf(squares, turn)).isAttacked(kings[waits], turn)) {
    return `${NAMES[waits]}’s king is in check, so it must be ${NAMES[waits]}’s move.`
  }
  return null
}

const squaresOf = (chess) =>
  Object.fromEntries(
    chess
      .board()
      .flat()
      .filter(Boolean)
      .map(({ square, type, color }) => [square, color + type.toUpperCase()])
  )

const ROWS = '(?:[rnbqkpRNBQKP1-8]{1,8}\\/){7}[rnbqkpRNBQKP1-8]{1,8}'
const POSITION = new RegExp(`^(${ROWS})(?:\\s+([wb])\\b)?(?:\\s+(-|[KQkq]{1,4})(?=\\s|$))?(?:\\s+(-|[a-h][36])(?=\\s|$))?(?:\\s+(\\d+)\\s+(\\d+))?`)

// Reads a pasted position (FEN) or game (PGN, or just the moves). Gives
// { fen, moves } or { problem }.
export function readPasted(text) {
  const clean = text
    .replace(/[\u200b\u200e\u200f\ufeff]/g, '')
    .trim()
    .replace(/^["'“]+|["'”]+$/g, '')
  if (!clean) return { problem: 'There’s nothing here yet.' }
  if (/^https?:\S+$/.test(clean)) return { problem: 'That’s a link. Copy the moves themselves instead.' }
  const position = clean.match(POSITION)
  if (position) {
    const [, rows, turn = 'w', rights, passing = '-', still = '0', number = '1'] = position
    try {
      const chess = new Chess()
      chess.load(`${rows} ${turn} - - 0 1`, { skipValidation: true })
      const squares = squaresOf(chess)
      const problem = problemWith(squares, turn)
      if (problem) return { problem }
      const possible = fenOf(squares, turn).split(' ')[2]
      const allowed = rights ? [...possible].filter((right) => rights.includes(right)).join('') || '-' : possible
      const fen = `${rows} ${turn} ${allowed} ${passing} ${still} ${Math.max(1, Number(number))}`
      return { fen: new Chess(fen).fen(), moves: [] }
    } catch {
      return { problem: 'I can’t read this position.' }
    }
  }
  // Only the first game, if there are more.
  const game = clean
    .split(/\n\s*\n(?=\[Event )/)[0]
    .replace(/\b0-0-0\b/g, 'O-O-O')
    .replace(/\b0-0\b/g, 'O-O')
    .replace(/[♔-♟]/g, (sign) => 'KQRBN '['♔♕♖♗♘♙♚♛♜♝♞♟'.indexOf(sign) % 6].trim())
  const chess = new Chess()
  try {
    chess.loadPgn(game)
  } catch {
    const stuck = playThrough(chess, game)
    if (stuck) return { problem: stuck }
  }
  const moves = chess.history({ verbose: true })
  if (!moves.length) return { problem: 'I can’t find any moves in this.' }
  const fen = moves[0].before
  const problem = problemWith(squaresOf(new Chess(fen)), fen.split(' ')[1])
  return problem ? { problem } : { fen, moves }
}

// For text that isn't written quite by the rules: picks out the moves and plays
// them one by one. Says where it got stuck, if it did.
function playThrough(chess, game) {
  chess.reset()
  const words = game
    .replace(/^\[.*\]\s*$/gm, ' ')
    .replace(/\{[^}]*\}|\([^()]*\)|\$\d+/g, ' ')
    .replace(/\d+\s*(\.+|…)/g, ' ')
    .replace(/(1-0|0-1|1\/2-1\/2|½-½|\*)/g, ' ')
    .split(/\s+/)
    .map((word) => word.replace(/[!?…,;]+$/, ''))
    .filter(Boolean)
  for (const [i, word] of words.entries()) {
    try {
      chess.move(word)
    } catch {
      return i ? `I got stuck at “${word.slice(0, 12)}”, after ${words[i - 1]}.` : 'I can’t read this. Paste the moves, like 1. e4 e5 2. Nf3, or a position (FEN).'
    }
  }
  return null
}
