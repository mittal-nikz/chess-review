// The look you've chosen. The pages read their colours only once, when they
// load, so index.js fills this in before any of them. See chooseLook.js.
import { LOOKS } from './looks'

export const colors = { ...LOOKS.teal.colors }
export const look = { id: 'teal', ...LOOKS.teal }

export function wear(id) {
  if (!LOOKS[id]) return
  Object.assign(colors, LOOKS[id].colors)
  Object.assign(look, { id, ...LOOKS[id] })
}

// The corner of a button or a card: its own, unless the look has one for all.
export const round = (radius) => look.corner ?? radius

// The clock and the buttons at the edges of the screen, on a page in the look's
// own colour.
export const barStyle = () => (look.dark ? 'light' : 'dark')
