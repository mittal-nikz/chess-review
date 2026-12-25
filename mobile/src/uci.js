import { terminalEval } from './shared'

const HANDSHAKE_TIMEOUT_MS = 30000
// A search that runs longer than this is told to stop and report what it has.
const SEARCH_CAP_MS = 10000
// If it still says nothing after that, the engine is wedged.
const STOP_GRACE_MS = 5000

function parseInfoLine(line) {
  const tokens = line.split(' ')
  const info = { depth: null, cp: null, mate: null, pv: [] }
  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i] === 'depth') info.depth = Number(tokens[i + 1])
    if (tokens[i] === 'score') {
      if (tokens[i + 1] === 'cp') info.cp = Number(tokens[i + 2])
      else if (tokens[i + 1] === 'mate') info.mate = Number(tokens[i + 2])
    }
    if (tokens[i] === 'pv') {
      info.pv = tokens.slice(i + 1)
      break
    }
  }
  return info
}

// The engine scores for the side to move; flip so positive means White.
function toWhitePerspective(fen, { cp = null, mate = null }) {
  const sign = fen.split(' ')[1] === 'b' ? -1 : 1
  return { cp: cp === null ? null : cp * sign, mate: mate === null ? null : mate * sign }
}

const noop = () => {}

// Talks UCI to an engine over `transport`: send(command), listen(onLine,
// onExit) and close().
export class UciEngine {
  constructor(transport) {
    this.transport = transport
    this.waiting = null
    transport.listen(
      (line) => this.waiting?.line(line),
      (reason) => {
        this.dead = new Error(reason || 'The engine stopped unexpectedly.')
        this.waiting?.fail(this.dead)
      }
    )
    this.ready = this._handshake()
    this.ready.catch(noop)
    this.queue = Promise.resolve()
  }

  // Sends commands and resolves once `until` returns a value for a line.
  _exchange(commands, until, timeoutMs, onTimeout) {
    return new Promise((resolve, reject) => {
      if (this.dead) return reject(this.dead)
      let timer
      const finish = (settle, value) => {
        clearTimeout(timer)
        this.waiting = null
        settle(value)
      }
      this.waiting = {
        line: (line) => {
          const value = until(line)
          if (value !== undefined) finish(resolve, value)
        },
        fail: (error) => finish(reject, error),
      }
      timer = setTimeout(() => {
        if (!onTimeout) return finish(reject, new Error('The engine did not answer.'))
        onTimeout()
        timer = setTimeout(() => finish(reject, new Error('The engine stopped responding.')), STOP_GRACE_MS)
      }, timeoutMs)
      commands.forEach((command) => this.transport.send(command))
    })
  }

  async _handshake() {
    await this._exchange(['uci'], (l) => (l === 'uciok' ? true : undefined), HANDSHAKE_TIMEOUT_MS)
    await this._exchange(['isready'], (l) => (l === 'readyok' ? true : undefined), HANDSHAKE_TIMEOUT_MS)
  }

  // Search to a fixed `depth` (same answer on any device) or for `movetime` ms.
  // `fresh` clears the engine's memory first, so the result doesn't depend on
  // which positions this engine searched before.
  async evaluate(fen, { depth, movetime = 800, fresh = false } = {}) {
    const over = terminalEval(fen)
    if (over) return over
    await this.ready
    const commands = [
      ...(fresh ? ['ucinewgame'] : []),
      `position fen ${fen}`,
      depth ? `go depth ${depth}` : `go movetime ${movetime}`,
    ]
    let info = null
    const run = () =>
      this._exchange(
        commands,
        (line) => {
          // "upperbound"/"lowerbound" lines are not exact scores.
          if (line.startsWith('info depth') && line.includes(' pv ') && !line.includes('bound')) {
            info = parseInfoLine(line)
          } else if (line.startsWith('bestmove')) {
            return {
              depth: info?.depth ?? null,
              ...toWhitePerspective(fen, info ?? {}),
              bestMove: line.split(' ')[1],
              pv: info?.pv ?? [],
            }
          }
          return undefined
        },
        SEARCH_CAP_MS,
        () => this.transport.send('stop')
      )
    const result = this.queue.then(run, run)
    this.queue = result.then(noop, noop)
    return result
  }

  terminate() {
    this.waiting?.fail(new Error('Engine closed.'))
    this.transport.close()
  }
}
