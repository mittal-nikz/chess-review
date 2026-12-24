// Root-relative (e.g. "/engine/...") would break once the site is deployed
// under a subpath like GitHub Pages' "/chess-review/" - this stays correct
// in both local dev (BASE_URL "/") and on a subpath deploy.
const ENGINE_URL = `${import.meta.env.BASE_URL}engine/stockfish-19-lite-single.js`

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
function toWhitePerspective(fen, { cp, mate }) {
  const sideToMove = fen.split(' ')[1]
  const sign = sideToMove === 'b' ? -1 : 1
  return {
    cp: cp === null ? null : cp * sign,
    mate: mate === null ? null : mate * sign,
  }
}

const HANDSHAKE_TIMEOUT_MS = 30000
const EVAL_TIMEOUT_BUFFER_MS = 8000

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

  async evaluate(fen, { movetime = 800 } = {}) {
    await this.ready
    const run = () => this._evaluateOnce(fen, movetime)
    const result = this.queue.then(run, run)
    this.queue = result.then(
      () => {},
      () => {}
    )
    return result
  }

  _evaluateOnce(fen, movetime) {
    return new Promise((resolve) => {
      let lastInfo = null
      let settled = false

      const finish = (bestMove) => {
        if (settled) return
        settled = true
        this.worker.removeEventListener('message', onMessage)
        const { cp, mate } = toWhitePerspective(fen, lastInfo ?? {})
        resolve({ depth: lastInfo?.depth ?? null, cp, mate, bestMove, pv: lastInfo?.pv ?? [] })
      }

      const onMessage = (e) => {
        const line = e.data
        if (typeof line !== 'string') return
        if (line.startsWith('info depth') && line.includes(' pv ')) {
          lastInfo = parseInfoLine(line)
        } else if (line.startsWith('bestmove')) {
          finish(line.split(' ')[1])
        }
      }
      this.worker.addEventListener('message', onMessage)
      this.worker.postMessage(`position fen ${fen}`)
      this.worker.postMessage(`go movetime ${movetime}`)

      // Safety net: if the engine never answers (dropped message, a stuck
      // search), give up on this position instead of hanging the whole
      // review forever. The worker is told to stop so it doesn't keep
      // burning CPU on a search nobody is waiting for anymore.
      setTimeout(() => {
        if (settled) return
        settled = true
        this.worker.removeEventListener('message', onMessage)
        this.worker.postMessage('stop')
        resolve({ depth: null, cp: null, mate: null, bestMove: null, pv: [], timedOut: true })
      }, movetime + EVAL_TIMEOUT_BUFFER_MS)
    })
  }

  terminate() {
    this.worker.terminate()
  }
}
