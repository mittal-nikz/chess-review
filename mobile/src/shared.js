// The parts that must behave the same as the web app.
import { CLASSIFICATION_INFO as SHARED_INFO } from '../../client/src/classify'
import { evalToWinPercent } from '../../client/src/winPercent'
import { look } from './theme'

export { CATEGORY_ORDER, classifyMove } from '../../client/src/classify'
export { moveScore, gameAccuracy } from '../../client/src/accuracy'
export { explainMove } from '../../client/src/explain'
export { parseMoves, fenAtPly, applyMoves, sanForUci, terminalEval } from '../../client/src/pgnUtil'
export { evalToWinPercent } from '../../client/src/winPercent'
export { outcomeFor, sideFor } from '../../client/src/chessResult'
export { getRecentGames, getPlayerProfile, getPlayerStats, playerExists } from '../../client/src/chesscomApi'

// The same categories, in colours that suit the app: teals for good moves,
// warm ones for bad moves.
const COLORS = {
  brilliant: '#2f7fd0',
  best: '#0f6e72',
  excellent: '#3d9c93',
  good: '#7fbcae',
  book: '#a98f6d',
  inaccuracy: '#e3b04b',
  mistake: '#e58a55',
  miss: '#cf6a86',
  blunder: '#c9473a',
}
export const CLASSIFICATION_INFO = Object.fromEntries(
  Object.entries(SHARED_INFO).map(([category, info]) => [category, { ...info, color: look.kinds?.[category] ?? COLORS[category] ?? info.color }])
)

// One side's winning chances, 0 to 100.
export const chanceFor = (evaluation, color) => {
  const white = evalToWinPercent(evaluation)
  return color === 'w' ? white : 100 - white
}

// One side's winning chances after each move. Positions still being analysed
// hold the value before them.
export function chancesFor(evals, side) {
  const values = []
  for (const evaluation of evals) {
    const white = evaluation ? evalToWinPercent(evaluation) : null
    values.push(white === null ? (values.at(-1) ?? 50) : side === 'white' ? white : 100 - white)
  }
  return values.length ? values : [50]
}
