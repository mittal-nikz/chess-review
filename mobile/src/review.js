import { createEngine, coreCount } from './engine'

export const REVIEW_DEPTH = 14

// Evaluates every position with several engines side by side (leaving a core
// for the screen), reporting each result as it arrives. `done` resolves with
// all results, or null if cancelled. An engine that fails hands its position
// to the others; `done` rejects only if positions are left over.
export function reviewPositions(fens, onResult) {
  const results = new Array(fens.length)
  const queue = fens.map((_, i) => i)
  const engines = []
  let cancelled = false

  const shutdown = () => engines.splice(0).forEach((engine) => engine.terminate())

  async function work(engine) {
    await engine.ready
    while (!cancelled && queue.length) {
      const i = queue.shift()
      try {
        const result = await engine.evaluate(fens[i], { depth: REVIEW_DEPTH, fresh: true })
        if (cancelled) return
        results[i] = result
        onResult(i, result)
      } catch (err) {
        queue.unshift(i)
        throw err
      }
    }
  }

  async function run() {
    const count = Math.min(4, Math.max(1, coreCount() - 1), fens.length)
    for (let n = 0; n < count; n++) engines.push(createEngine())
    const outcomes = await Promise.allSettled(engines.map(work))
    shutdown()
    if (cancelled) return null
    if (queue.length) throw outcomes.find((o) => o.status === 'rejected').reason
    return results
  }

  return {
    done: run(),
    cancel() {
      cancelled = true
      shutdown()
    },
  }
}
