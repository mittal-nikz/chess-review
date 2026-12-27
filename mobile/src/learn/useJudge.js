// A quick opinion on any position, for lessons and practice.
import { useCallback, useEffect, useRef } from 'react'
import { createEngine } from '../engine'

const THINK_MS = 400

export function useJudge() {
  const engine = useRef(null)
  const drop = () => {
    engine.current?.terminate()
    engine.current = null
  }
  useEffect(() => drop, [])
  // Null if the engine can't answer; the screens then carry on without it.
  return useCallback(async (fen) => {
    try {
      engine.current ??= createEngine()
      return await engine.current.evaluate(fen, { movetime: THINK_MS })
    } catch {
      drop()
      return null
    }
  }, [])
}
