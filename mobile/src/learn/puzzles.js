// Endless puzzles at your level, from Lichess's free collection (CC0). See
// scripts/make-puzzles.mjs.
import { play } from './motifs'
import { whyGood } from './why'

export const TOPICS = {
  mate1: 'Mate in one',
  mate2: 'Mate in two',
  mate3: 'Longer mates',
  fork: 'Forks',
  pin: 'Pins',
  skewer: 'Skewers',
  discovered: 'Discovered attacks',
  hanging: 'Loose pieces',
  trapped: 'Trapped pieces',
  deflection: 'Pull the guard away',
  sacrifice: 'Sacrifices',
  attack: 'King attacks',
  defence: 'Defence',
  quiet: 'Quiet moves',
  pawns: 'Dangerous pawns',
  endgame: 'Endgames',
}
const FIRST_RATING = 900
// How many of the closest puzzles to pick from.
const CHOICE = 12

let all = null
// Only read when the first puzzle is wanted, so the app starts just as fast.
function collection() {
  if (all) return all
  const { topics, puzzles } = require('./puzzles.json')
  all = puzzles.map((row, id) => {
    const [fen, moves, rating, list] = row.split('|')
    return { id, fen, moves, rating: Number(rating), topics: list.split(',').map((i) => topics[i]) }
  })
  return all
}

export const startRating = (gameRating) => Math.max(500, Math.min(1800, gameRating ?? FIRST_RATING))

// One you haven't had, close to your rating. Once all are seen, any will do.
export function pickPuzzle(topic, rating, seen) {
  const inTopic = collection().filter((p) => !topic || p.topics.includes(topic))
  const fresh = inTopic.filter((p) => !seen[p.id])
  const near = (fresh.length ? fresh : inTopic).slice().sort((a, b) => Math.abs(a.rating - rating) - Math.abs(b.rating - rating))
  return near[Math.floor(Math.random() * Math.min(CHOICE, near.length))]
}

// The puzzle as a step for the player. Their last move is played first.
export function stepFor({ fen, moves }) {
  let now = `${fen} 0 1`
  const line = moves.split(' ').map((uci) => {
    const made = play(now, uci)
    const said = { san: made.move.san, before: now, uci, move: made.move }
    now = made.chess.fen()
    return said
  })
  const mate = line.at(-1).san.endsWith('#')
  const good = whyGood(line[1].before, line[1].uci, true, [line[0].move])
  return {
    kind: 'do',
    me: fen.split(' ')[1] === 'w' ? 'b' : 'w',
    fen: `${fen} 0 1`,
    line: line.map(({ san }) => san),
    say: mate ? 'They’ve just moved. There’s a checkmate here.' : 'They’ve just moved. Find the best answer.',
    after: mate ? 'Checkmate.' : good.text.endsWith('was stronger.') ? 'Well solved.' : good.text,
  }
}

// Like chess ratings: beating a hard one counts for more.
export function newRating(rating, puzzle, right, count) {
  const expected = 1 / (1 + 10 ** ((puzzle - rating) / 400))
  const step = count < 15 ? 56 : 24
  return Math.max(300, Math.round(rating + step * ((right ? 1 : 0) - expected)))
}
