// Native engine on the phone: each one is a Stockfish process.
import { requireNativeModule } from 'expo'
import { UciEngine } from './uci'

const Stockfish = requireNativeModule('StockfishEngine')
const listeners = new Map()

Stockfish.addListener('onLine', ({ id, line }) => listeners.get(id)?.line(line))
Stockfish.addListener('onExit', ({ id }) => listeners.get(id)?.exit())

export const coreCount = () => Stockfish.cores()

export function createEngine() {
  const id = Stockfish.start()
  return new UciEngine({
    send: (command) => Stockfish.send(id, command),
    listen(line, exit) {
      listeners.set(id, { line, exit })
    },
    close() {
      listeners.delete(id)
      Stockfish.stop(id)
    },
  })
}
