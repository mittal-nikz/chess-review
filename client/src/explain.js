const PIECE_NAMES = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' }

function capitalize(s) {
  return s.charAt(0).toUpperCase() + s.slice(1)
}

function describeMove(move) {
  if (move.isKingsideCastle()) return 'Castling kingside'
  if (move.isQueensideCastle()) return 'Castling queenside'

  const piece = capitalize(PIECE_NAMES[move.piece] || 'piece')
  let desc = move.captured
    ? `${piece} takes the ${PIECE_NAMES[move.captured]} on ${move.to}`
    : `${piece} to ${move.to}`
  if (move.promotion) desc += `, promoting to a ${PIECE_NAMES[move.promotion]}`
  return desc
}

const TEMPLATES = {
  brilliant: (d) => `${d} - a brilliant sacrifice. It gives up material, but it's the strongest move on the board.`,
  best: (d) => `${d} is the engine's top choice here.`,
  excellent: (d) => `${d} is an excellent move, right up with the engine's best idea.`,
  good: (d) => `${d} is a solid, reasonable move.`,
  book: (d) => `${d} follows known opening theory.`,
  inaccuracy: (d) => `${d} gives back a bit of the advantage.`,
  mistake: (d) => `${d} is a mistake that hands some advantage to the opponent.`,
  miss: (d) => `${d} misses a winning continuation that was available.`,
  blunder: (d) => `${d} is a serious blunder that swings the game.`,
}

// Categories imperfect enough that naming the stronger alternative is useful.
const SHOW_ALTERNATIVE = new Set(['inaccuracy', 'mistake', 'miss', 'blunder'])

export function explainMove({ move, classification, betterSan }) {
  if (!classification) return null
  const template = TEMPLATES[classification.category]
  if (!template) return null

  let text = template(describeMove(move))
  if (SHOW_ALTERNATIVE.has(classification.category) && betterSan) {
    text += ` ${betterSan} was stronger.`
  }
  return text
}
