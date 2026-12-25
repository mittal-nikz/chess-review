// Browser preview only: the same engine as WebAssembly, from public/.
import { UciEngine } from './uci'

export const coreCount = () => navigator.hardwareConcurrency || 2

export function createEngine() {
  const worker = new Worker('/stockfish-19-lite-single.js')
  return new UciEngine({
    send: (command) => worker.postMessage(command),
    listen(line, exit) {
      worker.onmessage = (e) => typeof e.data === 'string' && line(e.data)
      worker.onerror = (e) => exit(e.message)
    },
    close: () => worker.terminate(),
  })
}
