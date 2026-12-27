// What check-lessons.mjs and try-board.mjs share: the app's own code, and a few
// engines to ask. Needs the web app's packages (npm install in client/) and
// Node 24.
import { createRequire } from 'module'
import { spawn } from 'child_process'
import readline from 'readline'
import { fileURLToPath, pathToFileURL } from 'url'

export const ROOT = fileURLToPath(new URL('../..', import.meta.url)).replaceAll('\\', '/').replace(/\/$/, '')
const require = createRequire(`${ROOT}/client/package.json`)
const { createServer } = await import(pathToFileURL(require.resolve('vite')).href)
const enginePath = require('stockfish').findEngine('lite-single')

const vite = await createServer({
  root: ROOT,
  configFile: false,
  server: { middlewareMode: true, hmr: false, ws: false },
  appType: 'custom',
  logLevel: 'error',
  optimizeDeps: { noDiscovery: true },
})
export const load = (path) => vite.ssrLoadModule(`/${path}`)
export const done = async (code = 0) => {
  await vite.close()
  process.exit(code)
}

const DEPTH = 13
const LATE_MS = 60000
function makeEngine() {
  const child = spawn(process.execPath, [enginePath], { stdio: ['pipe', 'pipe', 'ignore'] })
  let onLine = null
  readline.createInterface({ input: child.stdout }).on('line', (line) => onLine?.(line))
  // The best lines for the side to move: [{ cp, mate, pv }].
  const top = (fen, lines = 8) =>
    new Promise((resolve, reject) => {
      const found = []
      const late = setTimeout(() => {
        onLine = null
        self.late = true
        reject(new Error(`the engine got stuck on ${fen}`))
      }, LATE_MS)
      onLine = (line) => {
        if (line.startsWith('info') && line.includes(' pv ') && !line.includes('bound')) {
          const n = Number(line.match(/multipv (\d+)/)?.[1] ?? 1)
          const [, kind, value] = line.match(/score (cp|mate) (-?\d+)/)
          found[n - 1] = {
            cp: kind === 'cp' ? Number(value) : null,
            mate: kind === 'mate' ? Number(value) : null,
            pv: line.split(' pv ')[1].split(' '),
          }
        } else if (line.startsWith('bestmove')) {
          clearTimeout(late)
          onLine = null
          resolve(found.filter(Boolean))
        }
      }
      child.stdin.write(`setoption name MultiPV value ${lines}\nucinewgame\nposition fen ${fen}\ngo depth ${DEPTH}\n`)
    })
  const self = { top, quit: () => child.kill() }
  return self
}

// Winning chance for the side to move, 0 to 100, as the app counts it.
export const chance = ({ cp, mate }) => (mate !== null ? (mate > 0 ? 100 : 0) : 100 / (1 + Math.exp(-0.00368208 * cp)))

// Goes through a list with a few engines at once.
export async function pool(items, count, work) {
  let next = 0
  await Promise.all(
    Array.from({ length: Math.min(count, items.length) }, async () => {
      let engine = makeEngine()
      while (next < items.length) {
        const item = items[next++]
        await work(engine, item)
        if (engine.late) {
          engine.quit()
          engine = makeEngine()
        }
      }
      engine.quit()
    })
  )
}

// '--engines 2' gives 2, '--all' gives true.
export function option(name, fallback) {
  const at = process.argv.indexOf(`--${name}`)
  if (at < 0) return fallback
  const value = process.argv[at + 1]
  return value && !value.startsWith('--') ? value : true
}
