// Source images for the Android launcher icon and splash screen.
const fs = require('fs')
const path = require('path')
const sharp = require('sharp')

const icon = fs.readFileSync(path.join(__dirname, 'icon.svg'), 'utf8')
const OUT = path.join(__dirname, '..', 'assets')
const BACKGROUND = '#111316'

const background = icon.replace(/<g[\s\S]*<\/g>\s*/, '')
const foreground = icon.replace(/<rect width="512" height="512"[^>]*\/>\s*/, '')
const render = (svg, size) => sharp(Buffer.from(svg), { density: 288 }).resize(size, size).png()

async function main() {
  fs.mkdirSync(OUT, { recursive: true })
  await render(icon, 1024).toFile(path.join(OUT, 'icon-only.png'))
  await render(foreground, 1024).toFile(path.join(OUT, 'icon-foreground.png'))
  await render(background, 1024).toFile(path.join(OUT, 'icon-background.png'))

  const rounded = icon.replace('fill="url(#bg)"', 'rx="112" fill="url(#bg)"')
  const logo = await render(rounded, 560).toBuffer()
  for (const name of ['splash.png', 'splash-dark.png']) {
    await sharp({ create: { width: 2732, height: 2732, channels: 4, background: BACKGROUND } })
      .composite([{ input: logo }])
      .png()
      .toFile(path.join(OUT, name))
  }
}
main()
