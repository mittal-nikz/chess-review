// What the coach says about any move in the review, played or only tried.
import { explainMistake, whyGood } from './why'
import { capitalize } from '../format'
import { sanForUci } from '../shared'

const SLIPS = new Set(['inaccuracy', 'mistake', 'miss', 'blunder'])
const isPlain = (text) => !text || text.endsWith('was stronger.')

// `mine` is whether you made the move. `secret` keeps the better move back,
// for the ones you're asked to find yourself.
export function commentOn({ move, category, before, after, mine, secret }) {
  const uci = move.from + move.to + (move.promotion ?? '')
  const fen = move.before
  const best = before.bestMove && before.bestMove !== '(none)' ? before.bestMove : null
  if (SLIPS.has(category)) {
    const { bad, good, better } = explainMistake({ fen, uci, reply: after.bestMove, better: best, before, after, mine })
    if (secret || !better) return bad
    return `${bad} ${isPlain(good) ? `${better} was stronger.` : `Better: ${good}`}`
  }
  if (category === 'brilliant') return 'It gives up material, but nothing on the board is stronger.'
  const text = whyGood(fen, uci, mine)?.text
  // The move itself is named right above, so only say what it does.
  const says = isPlain(text) ? (category === 'best' ? 'The strongest move here.' : 'A solid move.') : capitalize(text.slice(text.indexOf(' ') + 1))
  return category === 'good' && best && best !== uci ? `${says} ${sanForUci(fen, best)} was a little stronger.` : says
}
