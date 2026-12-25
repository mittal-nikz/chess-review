// The browser preview runs the web app's engine; fetch a copy of it.
import { copyFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const from = new URL('../../client/public/engine/', import.meta.url)
const to = new URL('../public/', import.meta.url)
mkdirSync(fileURLToPath(to), { recursive: true })
for (const name of ['stockfish-19-lite-single.js', 'stockfish-19-lite-single.wasm']) {
  copyFileSync(new URL(name, from), new URL(name, to))
}
