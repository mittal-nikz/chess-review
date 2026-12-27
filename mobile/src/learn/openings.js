// Every named opening, from Lichess's list (public domain, CC0). See
// scripts/make-openings.mjs. They're kept as a tree of moves, so that any
// position knows its name and which named moves can follow.
import { positionKey } from './openingKey'

let all = null
// Only read when the openings are first wanted, so the app starts just as fast.
function collection() {
  if (all) return all
  const data = require('./openings.json')
  const heads = data.heads.map((row) => row.split('|'))
  const families = data.families.map((row) => {
    const [name, , first, pieces] = row.split('|')
    return { name, first: Number(first), pieces: pieces.split(' '), names: [] }
  })
  const root = { san: null, ply: 0, parent: null, kids: [], lines: 0, opening: null }
  const byKey = new Map()
  const names = new Map()
  let path = [root]
  // The rows are in move order, each written as what's new since the last one.
  const openings = data.rows.map((row) => {
    const [same, rest, eco, headAt, tail, key] = row.split('|')
    path = path.slice(0, Number(same) + 1)
    for (const san of rest.split(' ')) {
      const parent = path.at(-1)
      const node = { san, ply: parent.ply + 1, parent, kids: [], lines: 0, opening: null }
      parent.kids.push(node)
      path.push(node)
    }
    for (const node of path) node.lines += 1
    const [head, family] = heads[headAt]
    const node = path.at(-1)
    const opening = { name: tail ? `${head}: ${tail}` : head, head, tail, eco, node, family: families[family] }
    node.opening = opening
    byKey.set(parseInt(key, 36), opening)
    // Some names have several move orders. The shortest one stands for them.
    const known = names.get(opening.name)
    if (!known || node.ply < known.node.ply) names.set(opening.name, opening)
    return opening
  })
  for (const family of families) family.first = openings[family.first]
  const list = [...names.values()].sort(byWeight)
  for (const opening of list) opening.family.names.push(opening)
  families.sort((a, b) => b.names.length - a.names.length)
  all = { root, byKey, families, names: list }
  return all
}

export const prepareOpenings = () => void collection()

// The ones that lead to the most named lines come first.
const byWeight = (a, b) => b.node.lines - a.node.lines || a.node.ply - b.node.ply || (a.name < b.name ? -1 : 1)

export const FIRST_MOVES = { e4: '1. e4', d4: '1. d4', c4: '1. c4', Nf3: '1. Nf3', other: 'Other' }

export function openingFamilies(first) {
  const { families } = collection()
  if (!first) return families
  return families.filter((family) => {
    const [move] = movesTo(family.first.node)
    return first === (FIRST_MOVES[move] ? move : 'other')
  })
}
export const familyNamed = (name) => collection().families.find((family) => family.name === name)
export const countNames = () => collection().names.length

export function movesTo(node) {
  const moves = []
  for (let at = node; at.parent; at = at.parent) moves.unshift(at.san)
  return moves
}
// How long it is, counted the way players count: White's and Black's together.
export const movesIn = (ply) => {
  const count = Math.ceil(ply / 2)
  return `${count} move${count === 1 ? '' : 's'}`
}
export const written = (moves) => moves.map((san, i) => (i % 2 ? san : `${i / 2 + 1}. ${san}`)).join(' ')

// --- Finding one ---

const plain = (text) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f’']/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\bdefense\b/g, 'defence')
    .replace(/\bcenter\b/g, 'centre')
    .trim()

// What else people call them.
const ALSO = {
  'Ruy Lopez': 'spanish',
  'Petrov’s Defence': 'petroff russian',
  'Scandinavian Defence': 'centre counter',
  'Queen’s Gambit Declined': 'qgd',
  'Queen’s Gambit Accepted': 'qga',
  'King’s Indian Defence': 'kid',
  'King’s Indian Attack': 'kia',
  'Polish Opening': 'sokolsky orangutan',
  'Van Geet Opening': 'dunst',
  'Rapport-Jobava System': 'jobava london',
  'Hungarian Opening': 'benko kings fianchetto',
  'Nimzo-Larsen Attack': 'larsen',
}
// Work each one out once: `text` is what a search looks through.
const textOf = (opening) => (opening.text ??= ` ${plain(opening.name)} ${ALSO[opening.head] ?? ''}`)
export function prepareSearch() {
  collection().names.forEach(textOf)
}

const loose = (san) => san.toLowerCase().replace(/[x+#=]/g, '')
const MOVE = /^([kqrbn]?[a-h]?[1-8]?x?[a-h][1-8](=?[qrbn])?|o-o(-o)?|0-0(-0)?)[+#]?$/i
const HALF_MOVE = /^([a-hkqrno0]|[kqrbn][a-hx]|[a-h]x|[kqrbn][a-h1-8]?x[a-h]?|[o0]-([o0]-)?)$/i

// "e4 c5", "1.e4 c5" or "1. E4 C5" finds what starts with those moves.
function byMoves(query) {
  const words = query.replace(/\d+\.+/g, ' ').trim().split(/\s+/)
  // Halfway through typing a move, the ones before it still count.
  if (words.length > 1 && HALF_MOVE.test(words.at(-1))) words.pop()
  if (!words.every((word) => MOVE.test(word))) return null
  let node = collection().root
  for (const word of words) {
    const wanted = loose(word.replace(/0/g, 'o'))
    node = node.kids.find((kid) => loose(kid.san) === wanted)
    if (!node) return []
  }
  const within = (opening) => {
    let at = opening.node
    while (at && at !== node) at = at.parent
    return Boolean(at)
  }
  return collection().names.filter(within)
}

export function findOpenings(query, family) {
  const names = family ? family.names : collection().names
  const wanted = plain(query)
  if (!wanted) return names
  const moves = byMoves(query)
  if (moves) return family ? moves.filter((opening) => opening.family === family) : moves
  const words = wanted.split(' ').map((word) => ` ${word}`)
  const found = names.filter((opening) => words.every((word) => textOf(opening).includes(word)))
  // Names that begin with it, before names that only mention it.
  const begins = (opening) => textOf(opening).startsWith(words.join('')) || (ALSO[opening.head] ?? '').startsWith(wanted)
  return [...found.filter(begins), ...found.filter((opening) => !begins(opening))]
}

// --- Around the board ---

export const openingOf = (fen) => collection().byKey.get(positionKey(fen))

// Where a list of moves leads in the tree, or null once it leaves it.
export function follow(moves) {
  let node = collection().root
  for (const san of moves) {
    node = node.kids.find((kid) => kid.san === san)
    if (!node) return null
  }
  return node
}

const firstNamed = (node) => {
  let row = [node]
  while (row.length) {
    const found = row.filter((at) => at.opening).sort((a, b) => b.lines - a.lines)[0]
    if (found) return found.opening
    row = row.flatMap((at) => at.kids)
  }
  return null
}

// How to name what comes next without repeating what's already on the screen.
export function shortly(opening, now) {
  if (!now || opening.head !== now.head || !opening.tail || opening.tail === now.tail) return opening.name
  const parts = opening.tail.split(', ')
  const shared = now.tail.split(', ')
  let same = 0
  while (same < shared.length && parts[same] === shared[same]) same += 1
  return parts.slice(same).join(', ') || opening.tail
}

// The named moves from here, the biggest ones first. `towards` means the move
// has no name of its own yet.
export function nextMoves(node, now) {
  if (!node) return []
  return node.kids
    .slice()
    .sort((a, b) => b.lines - a.lines || (a.san < b.san ? -1 : 1))
    .map((kid) => ({ san: kid.san, towards: !kid.opening, name: shortly(kid.opening ?? firstNamed(kid), now) }))
}

// The lesson that teaches an opening, if there is one.
const LESSONS = {
  'London System': 'london',
  'Queen’s Gambit': 'queensgambit',
  'Queen’s Gambit Declined': 'qgd',
  'Caro-Kann Defence': 'carokann',
  'Scandinavian Defence': 'scandinavian',
  'Sicilian Defence': 'sicilian',
  'French Defence': 'french',
  'Dutch Defence': 'dutch',
  'Slav Defence': 'queensgambit2',
  'Queen’s Gambit Accepted': 'queensgambit2',
  'King’s Indian Defence': 'kingsindian',
}
export function lessonFor(opening) {
  if (!opening) return undefined
  const { head, tail = '' } = opening
  if (head === 'Italian Game') return /Traxler/.test(tail) ? 'traxler' : /Fried Liver/.test(tail) ? 'friedliver' : /Two Knights/.test(tail) ? 'twoknights' : 'italian'
  if (head === 'Caro-Kann Defence' && /^(Advance|Exchange)/.test(tail)) return 'carokann2'
  return LESSONS[head]
}
