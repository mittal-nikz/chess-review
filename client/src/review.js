import { Engine } from './engine'

export const REVIEW_DEPTH = 14

// Leave a core for the page itself; more than four engines costs a phone more
// memory than it saves time.
const ENGINE_COUNT = Math.min(4, Math.max(1, (navigator.hardwareConcurrency || 2) - 1))

// Evaluates every position with several engines side by side, reporting each
// result as it arrives (not necessarily in order). `done` resolves with all
// results, or null if cancelled. An engine that fails hands its position to
// the others; `done` rejects only if positions are left over.
export function reviewPositions(fens, onResult) {
  const results = new Array(fens.length)
  const queue = fens.map((_, i) => i)
  const engines = []
  let cancelled = false

  const shutdown = () => engines.forEach((engine) => engine.terminate())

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
    for (let n = 0; n < Math.min(ENGINE_COUNT, fens.length); n++) engines.push(new Engine())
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
