import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { fenAtPly, getPlayerProfile, getPlayerStats, getRecentGames, parseMoves, terminalEval } from './shared'
import { prepareOpenings } from './learn/openings'
import { collect } from './learn/practice'
import { collectUses } from './learn/points'
import { entriesFor } from './progress'
import { reviewPositions } from './review'
import { reviewStats } from './stats'
import { loadPlayers, loadReview, loadUsername, savePlayers, saveReview, saveSummary, saveUsername, setOwner } from './storage'

const UserContext = createContext(null)
const GamesContext = createContext(null)
const ReviewContext = createContext(null)
// Kept apart from the review, which changes many times while one is running, so
// the lists of games don't redraw along with it.
const OpenGameContext = createContext(null)

export const useUser = () => useContext(UserContext)
export const useGames = () => useContext(GamesContext)
export const useReview = () => useContext(ReviewContext)
export const useSetGame = () => useContext(OpenGameContext)

const same = (a, b) => a.toLowerCase() === b.toLowerCase()

// Who is signed in, and everyone else who uses the app on this phone.
export function UserProvider({ children }) {
  // undefined while loading, '' when nobody is signed in.
  const [username, setName] = useState(undefined)
  const [players, setPlayers] = useState([])
  const list = useRef(players)

  const actions = useMemo(() => {
    const keep = (next) => {
      list.current = next
      setPlayers(next)
      savePlayers(next)
    }
    const signIn = (name) => {
      setOwner(name)
      setName(name)
      saveUsername(name || null)
    }
    return {
      // Signs in, and remembers a new name.
      signIn: (name) => {
        const known = list.current.find((p) => same(p.name, name))
        if (!known) keep([...list.current, { name }])
        signIn(known?.name ?? name)
      },
      // Takes a name off the list. What they learned stays, for if they return.
      removePlayer: (name, isSignedIn) => {
        const rest = list.current.filter((p) => p.name !== name)
        keep(rest)
        if (isSignedIn) signIn(rest[0]?.name ?? '')
      },
      // Their picture and rating, to show in the list.
      describePlayer: (name, facts) => {
        const now = list.current.find((p) => p.name === name)
        if (!now || Object.entries(facts).every(([key, value]) => now[key] === value)) return
        keep(list.current.map((p) => (p === now ? { ...p, ...facts } : p)))
      },
    }
  }, [])

  useEffect(() => {
    Promise.all([loadUsername(), loadPlayers()]).then(([name, saved]) => {
      // Before there was a list, there was only the one name.
      list.current = saved ?? (name ? [{ name }] : [])
      setPlayers(list.current)
      setOwner(name)
      setName(name ?? '')
    })
  }, [])

  const value = useMemo(() => ({ username, players, ...actions }), [username, players, actions])
  return <UserContext.Provider value={value}>{children}</UserContext.Provider>
}

const NOTHING = { games: null, stats: null, profile: null, error: null }

// The signed-in player's games and ratings, shared by the home and list screens.
export function GamesProvider({ children }) {
  const { username } = useUser()
  const [data, setData] = useState(NOTHING)
  const wanted = useRef(null)
  // Everyone's games since the app was opened, so switching back is instant.
  const seen = useRef({}).current

  const reload = useCallback(async () => {
    const name = wanted.current
    if (!name) return
    const put = (part) => {
      seen[name] = { ...NOTHING, ...seen[name], ...part, name }
      if (wanted.current === name) setData(seen[name])
    }
    // The screens work without these two, so they don't hold up the games.
    getPlayerStats(name).then((stats) => stats && put({ stats }))
    getPlayerProfile(name).then((profile) => put({ profile }))
    try {
      put({ games: await getRecentGames(name), error: null })
    } catch (err) {
      put({
        error:
          err.status === 404
            ? `No chess.com account found for "${name}".`
            : 'Could not reach chess.com. Check your internet connection.',
      })
    }
  }, [])

  useEffect(() => {
    wanted.current = username || null
    setData(seen[username] ? { ...seen[username], error: null } : NOTHING)
    reload()
  }, [username, reload])

  // Just after switching, this is still about the player before.
  const mine = data.name === username ? data : NOTHING
  const entries = useMemo(() => entriesFor(mine.games ?? [], username ?? ''), [mine.games, username])
  const value = { ...mine, entries, loading: !mine.games && !mine.error, reload }
  return <GamesContext.Provider value={value}>{children}</GamesContext.Provider>
}

const EMPTY = { url: null, evals: [], done: 0 }
// Results arrive faster than they can be drawn, so they're shown in batches.
const BATCH_MS = 300

// The open game and its engine review, shared by the report and board screens.
export function ReviewProvider({ children }) {
  const { username } = useUser()
  const [game, open] = useState(null)
  const [data, setData] = useState(EMPTY)
  const [error, setError] = useState(null)
  const [profiles, setProfiles] = useState({})
  const reviewRef = useRef(null)

  // The openings take a moment to read, so do it before a game is tapped.
  useEffect(() => {
    const timer = setTimeout(prepareOpenings, 1500)
    return () => clearTimeout(timer)
  }, [])

  const moves = useMemo(() => (game ? parseMoves(game.pgn) : []), [game])
  const total = game ? moves.length + 1 : 0
  const url = game?.url ?? null

  const analyse = useCallback(
    async (target, list) => {
      reviewRef.current?.cancel()
      setError(null)
      const evals = Array(list.length + 1).fill(null)
      let done = 0
      let batch = null
      const show = () => {
        batch = null
        if (reviewRef.current === review) setData({ url: target.url, evals: evals.slice(), done })
      }
      setData({ url: target.url, evals: evals.slice(), done: 0 })
      const review = reviewPositions(
        Array.from({ length: list.length + 1 }, (_, p) => fenAtPly(list, p)),
        (p, result) => {
          evals[p] = result
          done += 1
          if (done === evals.length) {
            clearTimeout(batch)
            show()
          } else batch ??= setTimeout(show, BATCH_MS)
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

  // A finished review leaves its mistakes to practise, and gives points for the
  // ideas you used.
  useEffect(() => {
    if (status !== 'done') return
    collect(game, username, moves, evals)
    collectUses(game, username, moves, evals)
  }, [status, url])

  const value = {
    game,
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
  return (
    <OpenGameContext.Provider value={open}>
      <ReviewContext.Provider value={value}>{children}</ReviewContext.Provider>
    </OpenGameContext.Provider>
  )
}
