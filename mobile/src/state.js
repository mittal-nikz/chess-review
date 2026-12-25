import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { fenAtPly, getPlayerProfile, parseMoves, terminalEval } from './shared'
import { reviewPositions } from './review'
import { reviewStats } from './stats'
import { loadReview, loadUsername, saveReview, saveSummary, saveUsername } from './storage'

const UserContext = createContext(null)
const ReviewContext = createContext(null)

export const useUser = () => useContext(UserContext)
export const useReview = () => useContext(ReviewContext)

export function UserProvider({ children }) {
  // undefined while loading, '' when nobody is signed in.
  const [username, setName] = useState(undefined)
  useEffect(() => {
    loadUsername().then((name) => setName(name ?? ''))
  }, [])
  const setUsername = useCallback((name) => {
    setName(name)
    saveUsername(name || null)
  }, [])
  const value = useMemo(() => ({ username, setUsername }), [username, setUsername])
  return <UserContext.Provider value={value}>{children}</UserContext.Provider>
}

const EMPTY = { url: null, evals: [], done: 0 }

// The open game and its engine review, shared by the report and board screens.
export function ReviewProvider({ children }) {
  const [game, open] = useState(null)
  const [data, setData] = useState(EMPTY)
  const [error, setError] = useState(null)
  const [profiles, setProfiles] = useState({})
  const reviewRef = useRef(null)

  const moves = useMemo(() => (game ? parseMoves(game.pgn) : []), [game])
  const total = game ? moves.length + 1 : 0
  const url = game?.url ?? null

  const analyse = useCallback(
    async (target, list) => {
      reviewRef.current?.cancel()
      setError(null)
      const blank = () => Array(list.length + 1).fill(null)
      setData({ url: target.url, evals: blank(), done: 0 })
      const review = reviewPositions(
        Array.from({ length: list.length + 1 }, (_, p) => fenAtPly(list, p)),
        (p, result) => {
          if (reviewRef.current !== review) return
          setData((now) => {
            const evals = now.evals.slice()
            evals[p] = result
            return { url: now.url, evals, done: now.done + 1 }
          })
        }
      )
      reviewRef.current = review
      try {
        const results = await review.done
        if (!results || reviewRef.current !== review) return
        await saveReview(target.url, results)
        await saveSummary(target.url, reviewStats(list, results).accuracy)
      } catch (err) {
        if (reviewRef.current === review) setError(err.message || 'Review failed.')
      }
    },
    []
  )

  // Open a game: use the saved review, or start one straight away.
  useEffect(() => {
    if (!game) return undefined
    let cancelled = false
    const list = parseMoves(game.pgn)
    reviewRef.current?.cancel()
    reviewRef.current = null
    setError(null)
    setData({ url: game.url, evals: Array(list.length + 1).fill(null), done: 0 })
    loadReview(game.url, list.length + 1).then((saved) => {
      if (cancelled) return
      if (!saved) return analyse(game, list)
      // Finished positions come from the rules, not the engine.
      const evals = saved.map((e, p) => terminalEval(fenAtPly(list, p)) ?? e)
      setData({ url: game.url, evals, done: list.length + 1 })
      saveSummary(game.url, reviewStats(list, evals).accuracy)
    })
    return () => {
      cancelled = true
    }
  }, [url, analyse])

  useEffect(() => {
    if (!game) return undefined
    let cancelled = false
    setProfiles({})
    for (const side of ['white', 'black']) {
      getPlayerProfile(game[side].username).then(
        (profile) => !cancelled && setProfiles((now) => ({ ...now, [side]: profile }))
      )
    }
    return () => {
      cancelled = true
    }
  }, [url])

  // Ignore results still belonging to the previous game.
  const current = data.url === url
  const evals = useMemo(
    () => (current ? data.evals : Array(total).fill(null)),
    [current, data.evals, total]
  )
  const progress = current ? data.done : 0
  const stats = useMemo(() => reviewStats(moves, evals), [moves, evals])
  const status = error ? 'error' : total && progress === total ? 'done' : 'reviewing'

  const value = {
    game,
    open,
    moves,
    evals,
    progress,
    total,
    status,
    error,
    profiles,
    rerun: () => game && analyse(game, moves),
    ...stats,
  }
  return <ReviewContext.Provider value={value}>{children}</ReviewContext.Provider>
}
