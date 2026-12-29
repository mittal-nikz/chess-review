// Learning goes on after the lesson: use its idea in one of your own games, and
// you get a point, up to five for each lesson.
import { SKILLS, usesOf } from './skills'
import { sideFor } from '../shared'
import { loadUses, saveUses } from '../storage'

export const FULL = 5
export const MOST_POINTS = SKILLS.length * FULL
// Reviewed games to remember.
const KEEP = 500
const CALM_MS = 2500

// One change after the other, so none is lost.
let line = Promise.resolve()
const pause = () => new Promise((resolve) => setTimeout(resolve, 0))

// Remembers which ideas you used in a reviewed game. Looks at one move at a
// time, so the screen can go on moving.
export function collectUses(game, username, moves, evals) {
  const side = sideFor(game, username)
  if (!side || evals.some((e) => !e)) return line
  line = line.then(async () => {
    if ((await loadUses(username))[game.url]) return
    // Let the review finish its own movements first.
    await new Promise((resolve) => setTimeout(resolve, CALM_MS))
    const found = new Set()
    for (const [i, move] of moves.entries()) {
      if (move.color !== side[0]) continue
      for (const id of usesOf(move, evals[i], evals[i + 1])) found.add(id)
      await pause()
    }
    const all = Object.entries({ ...(await loadUses(username)), [game.url]: { at: game.endTime * 1000, ids: [...found] } })
    await saveUses(Object.fromEntries(all.sort(([, a], [, b]) => b.at - a.at).slice(0, KEEP)), username)
  })
  return line
}

// Points for every finished lesson that has some: { fork: 3 }. Only games
// played after the lesson count.
export function pointsFrom(uses, finished) {
  const games = Object.values(uses)
  return Object.fromEntries(
    SKILLS.filter((id) => finished[id]).map((id) => [id, Math.min(FULL, games.filter(({ at, ids }) => at > finished[id].at && ids.includes(id)).length)])
  )
}
