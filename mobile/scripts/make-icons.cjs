// Makes the app icon images from assets/logo.svg, using the web app's copy of
// sharp:  node scripts/make-icons.cjs
const fs = require('fs')
const path = require('path')
const { createRequire } = require('module')
const sharp = createRequire(path.join(__dirname, '../../client/package.json'))('sharp')

const assets = path.join(__dirname, '../assets')
const logo = fs.readFileSync(path.join(assets, 'logo.svg'), 'utf8')

const background = logo.replace(/<g id="mark">[\s\S]*<\/g>/, '')
// Android shows only the middle two thirds of the front layer, so the mark is
// shrunk to match.
const foreground = logo
  .replace(/<rect id="background"[^>]*\/>/, '')
  .replace('<g id="mark">', '<g id="mark" transform="translate(256 256) scale(0.6667) translate(-256 -256)">')

const save = (svg, name) =>
  sharp(Buffer.from(svg), { density: 144 }).resize(1024, 1024).png().toFile(path.join(assets, name))

Promise.all([
  save(logo, 'icon.png'),
  save(background, 'icon-background.png'),
  save(foreground, 'icon-foreground.png'),
])
