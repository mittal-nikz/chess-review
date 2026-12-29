// The positions waiting to be practised: your own mistakes, and the lesson
// boards you slipped on. A right answer brings a position back later and later;
// a wrong one brings it back tomorrow.
import { explainMistake } from './why'
import { chanceFor, sideFor } from '../shared'
import { currentOwner, loadCards, saveCards } from '../storage'
import { reviewStats } from '../stats'

const DAY = 86400000
const GAPS = [1, 3, 7, 21]
const WORTH_IT = new Set(['mistake', 'miss', 'blunder'])
const PER_GAME = 4
const PER_SESSION = 8
// The oldest unseen positions make room for new ones.
const KEEP = 400

// Changes are made one after the other, so none is lost.
let line = Promise.resolve()
const change = (edit, name = currentOwner()) => {
  line = line.then(async () => {
    const next = edit(await loadCards(name))
    if (next) await saveCards(next, name)
  })
  return line
}

// One of your mistakes, ready to be tried again.
export function cardFor({ game, side, moves, evals, ply }) {
  const move = moves[ply - 1]
  const [before, after] = [evals[ply - 1], evals[ply]]
  const uci = move.from + move.to + (move.promotion ?? '')
  return {
    id: `${game.url}#${ply}`,
    url: game.url,
    ply,
    fen: move.before,
    played: move.san,
    before: { cp: before.cp, mate: before.mate, bestMove: before.bestMove },
    against: game[side === 'white' ? 'black' : 'white'].username,
    at: game.endTime,
    ...explainMistake({ fen: move.before, uci, reply: after.bestMove, better: before.bestMove, before, after }),
  }
}

// The mistakes that cost most, leaving out games that were already lost.
function mistakesIn(game, side, moves, evals) {
  const { classifications } = reviewStats(moves, evals)
  return classifications
    .map((c, i) => ({ ...c, ply: i + 1 }))
    .filter(
      ({ category, ply }) =>
        WORTH_IT.has(category) && moves[ply - 1].color === side[0] && evals[ply - 1].bestMove && chanceFor(evals[ply - 1], side[0]) >= 20
    )
    .sort((a, b) => b.loss - a.loss)
    .slice(0, PER_GAME)
    .map(({ ply }) => cardFor({ game, side, moves, evals, ply }))
}

function trimmed(cards) {
  const all = Object.values(cards)
  if (all.length <= KEEP) return cards
  const unseen = all.filter((c) => c.level === undefined).sort((a, b) => (a.at ?? 0) - (b.at ?? 0))
  const drop = new Set(unseen.slice(0, all.length - KEEP).map((c) => c.id))
  return Object.fromEntries(Object.entries(cards).filter(([id]) => !drop.has(id)))
}

// Adds a reviewed game's mistakes, once.
export function collect(game, username, moves, evals) {
  const side = sideFor(game, username)
  if (!side || evals.some((e) => !e)) return line
  return change((now) => {
    if (now.games[game.url]) return null
    const fresh = Object.fromEntries(mistakesIn(game, side, moves, evals).map((card) => [card.id, card]))
    return { cards: trimmed({ ...fresh, ...now.cards }), games: { ...now.games, [game.url]: 1 } }
  }, username)
}

const graded = (card, right, now) => {
  const level = right ? (card.level ?? 0) + 1 : 0
  return level > GAPS.length ? { ...card, level, due: null } : { ...card, level, due: now + GAPS[Math.max(0, level - 1)] * DAY }
}

// After a try. `card` is added if it isn't waiting yet.
export const answer = (card, right) =>
  change((now) => ({ ...now, cards: { ...now.cards, [card.id]: graded(now.cards[card.id] ?? card, right, Date.now()) } }))

export const forget = (id) =>
  change(({ cards: { [id]: gone, ...cards }, games }) => ({ cards, games }))

const isDue = (card, now) => card.level !== undefined && card.due !== null && card.due <= now
const isNew = (card) => card.level === undefined

// What to do now: anything due, then new mistakes from the latest games.
export function sessionFrom(cards, now = Date.now()) {
  const all = Object.values(cards)
  const due = all.filter((c) => isDue(c, now)).sort((a, b) => a.due - b.due)
  const fresh = all.filter(isNew).sort((a, b) => (b.at ?? 0) - (a.at ?? 0))
  return [...due, ...fresh].slice(0, PER_SESSION)
}

export function summary(cards, now = Date.now()) {
  const all = Object.values(cards)
  return {
    due: all.filter((c) => isDue(c, now)).length,
    fresh: all.filter(isNew).length,
    ready: sessionFrom(cards, now).length,
    learned: all.filter((c) => c.due === null).length,
    total: all.length,
  }
}
