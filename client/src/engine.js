import { terminalEval } from './pgnUtil'

// Root-relative (e.g. "/engine/...") would break once the site is deployed
// under a subpath like GitHub Pages' "/chess-review/" - this stays correct
// in both local dev (BASE_URL "/") and on a subpath deploy.
const ENGINE_URL = `${import.meta.env.BASE_URL}engine/stockfish-19-lite-single.js`

const HANDSHAKE_TIMEOUT_MS = 30000
// A search that runs longer than this is told to stop and report what it has.
const SEARCH_CAP_MS = 10000
// If it still says nothing after that, the worker is wedged.
const STOP_GRACE_MS = 5000

function parseInfoLine(line) {
  const tokens = line.split(' ')
  let depth = null
  let cp = null
  let mate = null
  let pv = []
  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i] === 'depth') depth = Number(tokens[i + 1])
    if (tokens[i] === 'score') {
      if (tokens[i + 1] === 'cp') cp = Number(tokens[i + 2])
      else if (tokens[i + 1] === 'mate') mate = Number(tokens[i + 2])
    }
    if (tokens[i] === 'pv') {
      pv = tokens.slice(i + 1)
      break
    }
  }
  return { depth, cp, mate, pv }
}

// Stockfish reports score from the side-to-move's perspective. Flip it so
// positive always means White is better, regardless of whose turn it is.
function toWhitePerspective(fen, { cp = null, mate = null }) {
  const sideToMove = fen.split(' ')[1]
  const sign = sideToMove === 'b' ? -1 : 1
  return {
    cp: cp === null ? null : cp * sign,
    mate: mate === null ? null : mate * sign,
  }
}

const noop = () => {}

export class Engine {
  constructor() {
    this.worker = new Worker(ENGINE_URL)
    this.ready = this._handshake()
    // Callers that actually use the engine still see a handshake failure via
    // `await this.ready`; this just stops it logging as an unhandled
    // rejection if an engine (e.g. the exploration one) is never used.
    this.ready.catch(() => {})
    this.queue = Promise.resolve()
  }

  _handshake() {
    return new Promise((resolve, reject) => {
      let settled = false

      const cleanup = () => {
        this.worker.removeEventListener('message', onMessage)
        this.worker.removeEventListener('error', onError)
      }

      const onMessage = (e) => {
        if (e.data === 'uciok') this.worker.postMessage('isready')
        if (e.data === 'readyok') {
          if (settled) return
          settled = true
          cleanup()
          resolve()
        }
      }
      // Surfaces a crashed/failed-to-load worker immediately instead of
      // waiting out the full handshake timeout.
      const onError = (e) => {
        if (settled) return
        settled = true
        cleanup()
        reject(new Error(`Engine worker failed to load: ${e.message || 'unknown error'}`))
      }

      this.worker.addEventListener('message', onMessage)
      this.worker.addEventListener('error', onError)
      this.worker.postMessage('uci')

      setTimeout(() => {
        if (settled) return
        settled = true
        cleanup()
        reject(new Error('Engine did not respond to startup handshake in time.'))
      }, HANDSHAKE_TIMEOUT_MS)
    })
  }

  // Search to a fixed `depth` (same answer on any device) or for `movetime`
  // ms. `fresh` clears the engine's memory first, so the result doesn't depend
  // on which positions this worker happened to search before.
  async evaluate(fen, { depth, movetime = 800, fresh = false } = {}) {
    const over = terminalEval(fen)
    if (over) return over
    await this.ready
    const commands = [
      ...(fresh ? ['ucinewgame'] : []),
      `position fen ${fen}`,
      depth ? `go depth ${depth}` : `go movetime ${movetime}`,
    ]
    const run = () => this._search(fen, commands)
    const result = this.queue.then(run, run)
    this.queue = result.then(noop, noop)
    return result
  }

  _search(fen, commands) {
    return new Promise((resolve, reject) => {
      let info = null
      let graceTimer

      const cleanup = () => {
        clearTimeout(capTimer)
        clearTimeout(graceTimer)
        this.worker.removeEventListener('message', onMessage)
      }
      const onMessage = (e) => {
        const line = e.data
        if (typeof line !== 'string') return
        // "upperbound"/"lowerbound" lines are not exact scores.
        if (line.startsWith('info depth') && line.includes(' pv ') && !line.includes('bound')) {
          info = parseInfoLine(line)
        } else if (line.startsWith('bestmove')) {
          cleanup()
          resolve({
            depth: info?.depth ?? null,
            ...toWhitePerspective(fen, info ?? {}),
            bestMove: line.split(' ')[1],
            pv: info?.pv ?? [],
          })
        }
      }
      // Wait for the answer to "stop" as well: leaving it unread would hand it
      // to the next search.
      const capTimer = setTimeout(() => {
        this.worker.postMessage('stop')
        graceTimer = setTimeout(() => {
          cleanup()
          reject(new Error('The engine stopped responding.'))
        }, STOP_GRACE_MS)
      }, SEARCH_CAP_MS)

      this.worker.addEventListener('message', onMessage)
      commands.forEach((command) => this.worker.postMessage(command))
    })
  }

  terminate() {
    this.worker.terminate()
  }
}
