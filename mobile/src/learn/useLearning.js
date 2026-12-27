// What's been learned and what's waiting, reread each time a screen comes back.
import { useCallback, useEffect, useRef, useState } from 'react'
import { useFocusEffect } from 'expo-router'
import { upToDate } from './lessons'
import { collect } from './practice'
import { collectUses, pointsFrom } from './points'
import { parseMoves } from '../shared'
import { useGames, useUser } from '../state'
import { loadCards, loadLessons, loadPlaces, loadPuzzles, loadReview, loadSummaries, loadUses, saveLessons, savePlaces } from '../storage'

export function useLearning() {
  const { username } = useUser()
  const [data, setData] = useState({ lessons: {}, places: {}, cards: {}, puzzles: null, points: {}, ready: false })
  const reload = useCallback(async () => {
    // Progress belongs to whoever is signed in, so wait until that's known.
    if (username === undefined) return
    const [saved, places, { cards }, puzzles, uses] = await Promise.all([loadLessons(), loadPlaces(), loadCards(), loadPuzzles(), loadUses()])
    const lessons = upToDate(saved)
    setData({ lessons, places: upToDate(places), cards, puzzles, points: pointsFrom(uses, lessons), ready: true })
  }, [username])
  useFocusEffect(
    useCallback(() => {
      reload()
    }, [reload])
  )
  return { ...data, reload }
}

// Games reviewed before still have mistakes to learn from, and points to give.
// Goes through them one at a time, leaving room for the screen to move.
export function useOldGames(onFound) {
  const { entries } = useGames()
  const { username } = useUser()
  const running = useRef(false)
  useEffect(() => {
    if (!entries.length || running.current) return undefined
    running.current = true
    let stopped = false
    ;(async () => {
      const [{ games }, summaries, uses, lessons] = await Promise.all([loadCards(), loadSummaries(), loadUses(), loadLessons()])
      // Points only count from the first finished lesson on.
      const since = Math.min(...Object.values(lessons).map(({ at }) => at))
      const counts = (game) => game.endTime * 1000 > since && !uses[game.url]
      const missing = entries.filter(({ game }) => summaries[game.url] && (!games[game.url] || counts(game))).slice(0, 60)
      for (const [i, { game }] of missing.entries()) {
        if (stopped) break
        const moves = parseMoves(game.pgn)
        const evals = await loadReview(game.url, moves.length + 1)
        if (evals) {
          await collect(game, username, moves, evals)
          if (counts(game)) await collectUses(game, username, moves, evals)
        }
        if (i % 5 === 4 || i === missing.length - 1) onFound()
        await new Promise((resolve) => setTimeout(resolve, 30))
      }
      running.current = false
    })()
    return () => {
      stopped = true
    }
  }, [entries, username])
}

export async function finishLesson({ id, version }, stars) {
  const lessons = upToDate(await loadLessons())
  const best = Math.max(stars, lessons[id]?.stars ?? 0)
  await saveLessons({ ...lessons, [id]: { stars: best, at: Date.now(), version } })
}

// Where you stopped in a lesson, so you can go on later. `place` is null once
// it's finished or started again.
export async function keepPlace({ id, version }, place) {
  const { [id]: gone, ...places } = await loadPlaces()
  await savePlaces(place ? { ...places, [id]: { ...place, version } } : places)
}
export async function placeIn({ id, version, boards }) {
  const place = (await loadPlaces())[id]
  return place && place.version === version && place.at < boards.length ? place : null
}
