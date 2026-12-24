const ENGINE_URL = '/engine/stockfish-19-single.js'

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

export class Engine {
  constructor() {
    this.worker = new Worker(ENGINE_URL)
    this.ready = this._handshake()
    this.queue = Promise.resolve()
  }

  _handshake() {
    return new Promise((resolve) => {
      const onMessage = (e) => {
        if (e.data === 'uciok') this.worker.postMessage('isready')
        if (e.data === 'readyok') {
          this.worker.removeEventListener('message', onMessage)
          resolve()
        }
      }
      this.worker.addEventListener('message', onMessage)
      this.worker.postMessage('uci')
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
      const onMessage = (e) => {
        const line = e.data
        if (typeof line !== 'string') return
        if (line.startsWith('info depth') && line.includes(' pv ')) {
          lastInfo = parseInfoLine(line)
        } else if (line.startsWith('bestmove')) {
          this.worker.removeEventListener('message', onMessage)
          const bestMove = line.split(' ')[1]
          const { cp, mate } = toWhitePerspective(fen, lastInfo ?? {})
          resolve({ depth: lastInfo?.depth ?? null, cp, mate, bestMove, pv: lastInfo?.pv ?? [] })
        }
      }
      this.worker.addEventListener('message', onMessage)
      this.worker.postMessage(`position fen ${fen}`)
      this.worker.postMessage(`go movetime ${movetime}`)
    })
  }

  terminate() {
    this.worker.terminate()
  }
}
