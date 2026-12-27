// Turns Lichess's list of named openings (public domain, CC0, from
// github.com/lichess-org/chess-openings) into src/learn/openings.json.
//   node mobile/scripts/make-openings.mjs folder     (Node 24)
// The folder holds a.tsv to e.tsv.
import fs from 'fs'
import path from 'path'
import { createRequire } from 'module'
import { positionKey } from '../src/learn/openingKey.js'
const { Chess } = createRequire(new URL('../package.json', import.meta.url))('chess.js')

// The app's own spelling.
const spell = (name) => name.replaceAll('Defense', 'Defence').replaceAll('Center', 'Centre').replaceAll("'", '’').replace(/\.\. ?/g, '…').replace('System3', 'System')
// "Queen’s Gambit Declined" belongs with "Queen’s Gambit".
const familyOf = (head) => head.replace(/,? with .*/, '').replace(/ (Accepted|Declined)\b.*$/, '')

const lines = ['a', 'b', 'c', 'd', 'e'].flatMap((letter) =>
  fs
    .readFileSync(path.join(process.argv[2], `${letter}.tsv`), 'utf8')
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map((row) => {
      const [eco, name, pgn] = row.split('\t')
      const chess = new Chess()
      const moves = pgn.split(' ').filter((word) => !/^\d+\.$/.test(word)).map((san) => chess.move(san).san)
      const [head, ...tail] = spell(name).split(': ')
      return { eco, head, tail: tail.join(': '), moves, key: positionKey(chess.fen()).toString(36), chess }
    })
)
const keys = new Set(lines.map((line) => line.key))
if (keys.size !== lines.length) throw new Error(`${lines.length - keys.size} positions share a key`)

// In move order, each line only stores how it differs from the one before.
lines.sort((a, b) => {
  const at = a.moves.findIndex((san, i) => san !== b.moves[i])
  return at < 0 ? a.moves.length - b.moves.length : !b.moves[at] ? 1 : a.moves[at] < b.moves[at] ? -1 : 1
})
const heads = [...new Set(lines.map((line) => line.head))]
const rows = lines.map(({ eco, head, tail, moves, key }, i) => {
  const last = lines[i - 1]?.moves ?? []
  let same = 0
  while (same < last.length && last[same] === moves[same]) same += 1
  return [same, moves.slice(same).join(' '), eco, heads.indexOf(head), tail, key].join('|')
})

// Each family, biggest first: the line it starts from, and which pieces have
// moved by then, for its small picture.
const families = {}
lines.forEach((line, i) => {
  const name = familyOf(line.head)
  const family = (families[name] ??= { name, count: 0, first: i, named: false })
  const named = line.head === name && !line.tail
  family.count += 1
  const best = lines[family.first]
  if ((named && !family.named) || (named === family.named && line.moves.length < best.moves.length)) Object.assign(family, { first: i, named })
})
const START = new Chess()
const movedIn = (chess) =>
  chess
    .board()
    .flat()
    .filter((piece) => piece && START.get(piece.square)?.type !== piece.type)
    .map(({ square, type, color }) => (color === 'w' ? type.toUpperCase() : type) + square)
    .join(' ')
const list = Object.values(families)
  .sort((a, b) => b.count - a.count || lines[a.first].moves.length - lines[b.first].moves.length || a.name.localeCompare(b.name))
  .map(({ name, count, first }) => [name, count, first, movedIn(lines[first].chess)].join('|'))

const out = { heads: heads.map((head) => `${head}|${list.findIndex((family) => family.split('|')[0] === familyOf(head))}`), families: list, rows }
if (JSON.stringify(out).split('|').length !== heads.length + list.length * 3 + rows.length * 5 + 1) throw new Error('A name has a | in it')
fs.writeFileSync(new URL('../src/learn/openings.json', import.meta.url), `{\n${Object.entries(out).map(([key, value]) => `"${key}": [\n${value.map((v) => JSON.stringify(v)).join(',\n')}\n]`).join(',\n')}\n}\n`)
console.log(`${lines.length} lines, ${new Set(lines.map(({ head, tail }) => `${head}: ${tail}`)).size} names, ${list.length} families`)
console.log(list.slice(0, 12).join('\n'))
