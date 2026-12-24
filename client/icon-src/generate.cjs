const sharp = require('sharp')
const path = require('path')

const SRC = path.join(__dirname, 'icon.svg')
const OUT_DIR = path.join(__dirname, '..', 'public')

const sizes = [
  ['pwa-192.png', 192],
  ['pwa-512.png', 512],
  ['maskable-512.png', 512],
  ['apple-touch-icon.png', 180],
]

Promise.all(
  sizes.map(([name, size]) =>
    sharp(SRC, { density: 384 })
      .resize(size, size)
      .png()
      .toFile(path.join(OUT_DIR, name))
      .then(() => console.log(`generated ${name}`))
  )
).catch((err) => {
  console.error(err)
  process.exit(1)
})
