import { terminalEval } from './shared'

const HANDSHAKE_TIMEOUT_MS = 30000
// A search that runs longer than this is told to stop and report what it has.
const SEARCH_CAP_MS = 10000
// If it still says nothing after that, the engine is wedged.
const STOP_GRACE_MS = 5000

function parseInfoLine(line) {
  const tokens = line.split(' ')
  const info = { depth: null, place: 1, cp: null, mate: null, pv: [] }
  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i] === 'depth') info.depth = Number(tokens[i + 1])
    if (tokens[i] === 'multipv') info.place = Number(tokens[i + 1])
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

const isLine = (line) => line.startsWith('info depth') && line.includes(' pv ')
// "upperbound"/"lowerbound" lines are not exact scores.
const isExact = (line) => isLine(line) && !line.includes('bound')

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
          if (isExact(line)) info = parseInfoLine(line)
          else if (line.startsWith('bestmove')) {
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

  // Set once, before the first search: { Threads: 2 }.
  setOptions(options) {
    const run = async () => {
      await this.ready
      for (const [name, value] of Object.entries(options)) this.transport.send(`setoption name ${name} value ${value}`)
    }
    this.queue = this.queue.then(run, run).then(noop, noop)
  }

  // Looks for the `count` best moves, and calls `onLines` with them, best first,
  // each time it has looked one move deeper. It goes on for `movetime` ms or
  // until stop(). `done` resolves when the engine is free again.
  //
  // They come one after another, 1 to `count`. When the time is up halfway, some
  // are from the round before, and one may not be exact. Such a set is left out
  // as a whole: patched up with older lines, a move could be in it twice.
  study(fen, { count, movetime }, onLines) {
    let state = 'waiting'
    let lines = []
    const run = async () => {
      await this.ready
      if (state === 'stopped') return
      state = 'searching'
      await this._exchange(
        [`setoption name MultiPV value ${count}`, `position fen ${fen}`, `go movetime ${movetime}`],
        (line) => {
          if (line.startsWith('bestmove')) return true
          if (state !== 'searching' || !isLine(line)) return undefined
          const { depth, place, pv, ...score } = parseInfoLine(line)
          if (place === 1) lines = []
          if (isExact(line)) lines.push({ depth, ...toWhitePerspective(fen, score), bestMove: pv[0], pv })
          if (place === count && lines.length === count && lines.every((l) => l.depth === depth)) onLines(lines)
          return undefined
        },
        movetime + STOP_GRACE_MS,
        () => this.transport.send('stop')
      )
      this.transport.send('setoption name MultiPV value 1')
    }
    const done = this.queue.then(run, run)
    this.queue = done.then(noop, noop)
    return {
      done,
      stop: () => {
        if (state === 'searching') this.transport.send('stop')
        state = 'stopped'
      },
    }
  }

  terminate() {
    this.waiting?.fail(new Error('Engine closed.'))
    this.transport.close()
  }
}
