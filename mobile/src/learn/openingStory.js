// Names the opening of a game as it's played, move by move.
import { follow, openingOf, shortly } from './openings'

// Endings that read well after "Now it’s the …".
const NOUN = /(Variations?|Gambit|Defence|Attack|Line|System|Countergambit|Formation|Counterattack|Trap|Opening|Fianchetto|Dragon|Game|Invitation|Sacrifice|Transfer|Order|Bind|Piano|Pianissimo|Swap|Exchange|Accepted|Declined)$/
// "Petrov’s Defence", but "the Sicilian Defence".
const the = (name) => (/^(Petrov|Anderssen)’s /.test(name) ? name : `the ${name}`)
const nameOf = ({ head, tail, name }) => (head === 'Formation' && tail ? tail : name)

// What to call it when the last name on the screen was `before`.
function called(opening, before) {
  if (before?.head !== opening.head || !opening.tail) return nameOf(opening)
  const short = shortly(opening, before)
  return NOUN.test(short) ? short.replace(/^Main Line$/, 'main line') : opening.name
}

export function introduce(opening, before) {
  if (before?.name === opening.name) return null
  return before?.head === opening.head ? `Now it’s ${the(called(opening, before))}.` : `This is ${the(nameOf(opening))}.`
}

const stories = new WeakMap()
// For every move: is it still in the known openings (`book`), and what to say
// about the opening. `news` is false when there's nothing new to tell.
export function openingStory(moves) {
  if (stories.has(moves)) return stories.get(moves)
  const sans = moves.map((move) => move.san)
  const found = moves.map((move) => openingOf(move.after))
  // Known up to the last named position, and on to any named one it leads to.
  let end = found.findLastIndex(Boolean) + 1
  let path = follow(sans.slice(0, end))
  while (path && end < sans.length) {
    path = path.kids.find((kid) => kid.san === sans[end])
    if (path) end += 1
  }
  let last = null
  let label = null
  const story = moves.map((_, i) => {
    if (i > end || !end) return { book: false, news: false, text: null }
    if (i === end) return { book: false, news: true, text: 'This is where the game left the named openings.' }
    const text = found[i] && introduce(found[i], last)
    if (text) label = called(found[i], last)
    if (found[i]) last = found[i]
    return { book: true, news: Boolean(text), text: text || (label ? `Still ${the(label)}.` : 'A known opening move.') }
  })
  stories.set(moves, story)
  return story
}
