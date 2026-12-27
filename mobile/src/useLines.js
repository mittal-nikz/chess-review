// The best moves in the position on the board, kept up to date while the
// engine looks deeper.
import { useEffect, useRef, useState } from 'react'
import { coreCount, createEngine } from './engine'
import { applyMoves, terminalEval } from './shared'
import { loadLineSetting, saveLineSetting } from './storage'

export const CHOICES = [3, 5]
// How long to look at one position. After that the phone gets a rest.
const LOOK_MS = 8000
const FIRST_MS = 200
// The first lines come almost at once and change a lot. From here on they're
// good enough to draw an arrow, and to judge a move by.
const SETTLED_MS = 700
// Then they're only refreshed now and then, so they stay easy to read.
const REFRESH_MS = 450

const EMPTY = { lines: [], settled: false }

// Gives { lines, settled } for `fen`, best move first, or { over } when the
// game has ended there. `known(fen)` gives the same for a position seen before.
export function useLines(fen, count, on) {
  const engine = useRef(null)
  const seen = useRef(new Map()).current
  const [, redraw] = useState(0)
  const [failures, setFailures] = useState(0)
  const drop = () => {
    engine.current?.terminate()
    engine.current = null
  }
  useEffect(() => drop, [])

  useEffect(() => {
    const before = seen.get(fen)
    if (!on || before?.over || (before?.done && before.count >= count)) return undefined
    const over = terminalEval(fen)
    if (over) {
      seen.set(fen, { ...EMPTY, over, settled: true })
      redraw((n) => n + 1)
      return undefined
    }
    if (!engine.current) {
      engine.current = createEngine()
      engine.current.setOptions({ Threads: Math.max(1, Math.min(3, Math.floor(coreCount() / 2))), Hash: 32 })
    }
    const wanted = Math.min(count, applyMoves(fen, []).moves().length)
    // Coming back to a position, what's known stays until the engine knows more.
    const enough = !before?.lines.length ? 0 : before.count >= count ? before.lines[0].depth : Math.min(10, before.lines[0].depth)
    const began = Date.now()
    let latest = null
    let shownAt = 0
    let left = false
    const show = (done) => {
      if (left || !latest || latest[0].depth < enough) return
      shownAt = Date.now()
      const settled = done || Boolean(before?.settled) || shownAt - began >= SETTLED_MS
      seen.set(fen, { lines: latest, count, settled, done })
      redraw((n) => n + 1)
    }
    const search = engine.current.study(fen, { count: wanted, movetime: LOOK_MS }, (lines) => {
      latest = lines
      const now = Date.now()
      // The very first ones are only a guess.
      const ready = shownAt ? now - shownAt >= REFRESH_MS : lines[0].depth >= 9 || now - began >= FIRST_MS
      if (ready) show(false)
    })
    const settle = setTimeout(() => show(false), SETTLED_MS)
    search.done.then(
      () => show(true),
      () => {
        if (left) return
        // The engine stopped working: start another one, but not for ever.
        drop()
        if (failures < 3) setFailures(failures + 1)
      }
    )
    return () => {
      left = true
      clearTimeout(settle)
      search.stop()
    }
  }, [fen, count, on, failures])

  return { ...(seen.get(fen) ?? EMPTY), known: (other) => seen.get(other) ?? EMPTY }
}

// Whether to show the lines on this page ("free" or "review"), and how many.
export function useLineSetting(page) {
  const [setting, setSetting] = useState({ count: CHOICES[0], free: true, review: false })
  useEffect(() => {
    loadLineSetting().then((saved) => saved && setSetting((now) => ({ ...now, ...saved })))
  }, [])
  const change = (part) => {
    const next = { ...setting, ...part }
    saveLineSetting(next)
    setSetting(next)
  }
  return {
    shown: setting[page],
    count: setting.count,
    toggle: () => change({ [page]: !setting[page] }),
    choose: (count) => change({ count }),
  }
}
