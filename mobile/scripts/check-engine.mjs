// Runs a native engine binary over the reference positions and fails if any
// score, node count or best move differs from the web engine's.
import fs from 'fs'
import { spawn } from 'child_process'
import readline from 'readline'

const { depth, fens, expected } = JSON.parse(
  fs.readFileSync(new URL('../tests/engine-reference.json', import.meta.url))
)

const child = spawn(process.argv[2], { stdio: ['pipe', 'pipe', 'inherit'] })
let onLine = null
readline.createInterface({ input: child.stdout }).on('line', (line) => onLine?.(line))
const send = (commands, until, each) =>
  new Promise((resolve) => {
    onLine = (line) => {
      each?.(line)
      if (line.startsWith(until)) {
        onLine = null
        resolve(line)
      }
    }
    commands.forEach((c) => child.stdin.write(c + '\n'))
  })

await send(['uci'], 'uciok')
let different = 0
const start = Date.now()
for (const [i, fen] of fens.entries()) {
  let info = ''
  const best = await send(['ucinewgame', `position fen ${fen}`, `go depth ${depth}`], 'bestmove', (line) => {
    if (line.startsWith('info depth') && line.includes(' pv ') && !line.includes('bound')) info = line
  })
  const score = info.match(/score (cp|mate) (-?\d+)/)
  const got = { score: score ? `${score[1]} ${score[2]}` : null, nodes: Number(info.match(/ nodes (\d+)/)?.[1]), bestMove: best.split(' ')[1] }
  if (JSON.stringify(got) !== JSON.stringify(expected[i])) {
    different++
    console.log(`position ${i}: web ${JSON.stringify(expected[i])} native ${JSON.stringify(got)}`)
  }
}
child.kill()
console.log(`${fens.length} positions in ${((Date.now() - start) / 1000).toFixed(1)}s, ${different} differ`)
process.exit(different ? 1 : 0)
