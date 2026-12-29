// What the coach says about any move in the review, played or only tried.
import { explainMistake, whyGood } from './why'
import { capitalize } from '../format'
import { sanForUci } from '../shared'

const SLIPS = new Set(['inaccuracy', 'mistake', 'miss', 'blunder'])
// For moves that do nothing worth a sentence of its own.
const PLAIN = { best: 'The strongest move here.', book: 'A known opening move.' }
const isPlain = (text) => !text || text.endsWith('was stronger.')

// Two sentences in one comment, as long as there's room for both.
export const joined = (text, more, room) => (more && (!text || text.length + more.length < room) ? [text, more].filter(Boolean).join(' ') : text)

// `mine` is whether you made the move, or null on the free board. `secret` keeps the better move back,
// for the ones you're asked to find yourself. `played` are the moves before it.
export function commentOn({ move, category, before, after, mine, secret, played }) {
  const uci = move.from + move.to + (move.promotion ?? '')
  const fen = move.before
  const best = before.bestMove && before.bestMove !== '(none)' ? before.bestMove : null
  if (SLIPS.has(category)) {
    const { bad, good, better } = explainMistake({ fen, uci, reply: after.bestMove, better: best, before, after, mine, played })
    if (secret || !better) return bad
    return `${bad} ${isPlain(good) ? `${better} was stronger.` : `Better: ${good}`}`
  }
  if (category === 'brilliant') return 'It gives up material, but nothing on the board is stronger.'
  const text = whyGood(fen, uci, mine, played)?.text
  // The move itself is named right above, so only say what it does.
  const says = isPlain(text) ? (PLAIN[category] ?? 'A solid move.') : capitalize(text.slice(text.indexOf(' ') + 1))
  return category === 'good' && best && best !== uci ? `${says} ${sanForUci(fen, best)} was a little stronger.` : says
}
