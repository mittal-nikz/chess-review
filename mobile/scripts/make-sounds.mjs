// Writes the app's move sounds (synthesised, so there is nothing to license).
//   node scripts/make-sounds.mjs
import { mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const RATE = 44100
let seed = 7
const noise = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1

// A knock on wood: a flick of filtered noise over two quickly dying tones.
function knock({ seconds, tones, noiseLevel, brightness }) {
  let low = 0
  return Array.from({ length: Math.round(RATE * seconds) }, (_, i) => {
    const t = i / RATE
    low += brightness * (noise() - low)
    let v = noiseLevel * low * Math.exp(-t * 220)
    for (const [hz, level, decay] of tones) v += level * Math.sin(2 * Math.PI * hz * t) * Math.exp(-t * decay)
    return v * Math.min(1, t * 2000)
  })
}

const beep = (hz, seconds) =>
  Array.from({ length: Math.round(RATE * seconds) }, (_, i) => {
    const t = i / RATE
    return Math.sin(2 * Math.PI * hz * t) * Math.min(1, t * 300) * Math.exp(-t * 22)
  })

function wav(samples, loudness) {
  const peak = Math.max(...samples.map(Math.abs))
  const data = Buffer.alloc(samples.length * 2)
  samples.forEach((v, i) => data.writeInt16LE(Math.round((v / peak) * loudness * 32767), i * 2))
  const header = Buffer.alloc(44)
  header.write('RIFF', 0)
  header.writeUInt32LE(36 + data.length, 4)
  header.write('WAVEfmt ', 8)
  header.writeUInt32LE(16, 16)
  header.writeUInt16LE(1, 20)
  header.writeUInt16LE(1, 22)
  header.writeUInt32LE(RATE, 24)
  header.writeUInt32LE(RATE * 2, 28)
  header.writeUInt16LE(2, 32)
  header.writeUInt16LE(16, 34)
  header.write('data', 36)
  header.writeUInt32LE(data.length, 40)
  return Buffer.concat([header, data])
}

const out = fileURLToPath(new URL('../assets/sounds/', import.meta.url))
mkdirSync(out, { recursive: true })
writeFileSync(
  `${out}move.wav`,
  wav(knock({ seconds: 0.09, tones: [[190, 0.5, 55], [410, 0.25, 90]], noiseLevel: 1.2, brightness: 0.35 }), 0.6)
)
writeFileSync(
  `${out}capture.wav`,
  wav(knock({ seconds: 0.13, tones: [[240, 0.45, 40], [620, 0.3, 80]], noiseLevel: 1.8, brightness: 0.6 }), 0.85)
)
writeFileSync(`${out}check.wav`, wav([...beep(660, 0.07), ...beep(880, 0.14)], 0.45))
