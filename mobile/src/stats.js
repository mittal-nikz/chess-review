import { openingStory } from './learn/openingStory'
import { classifyMove, moveScore, gameAccuracy } from './shared'

// Grades and accuracy from whatever positions have been analysed so far.
export function reviewStats(moves, evals) {
  const story = openingStory(moves)
  const classifications = moves.map((move, i) =>
    classifyMove({ move, ply: i + 1, book: story[i].book, evalBefore: evals[i], evalAfter: evals[i + 1] })
  )
  const scores = { w: [], b: [] }
  const counts = { w: {}, b: {} }
  classifications.forEach((c, i) => {
    if (!c) return
    const color = moves[i].color
    scores[color].push(moveScore(color, evals[i], evals[i + 1]))
    counts[color][c.category] = (counts[color][c.category] || 0) + 1
  })
  const accuracy = { white: gameAccuracy(scores.w), black: gameAccuracy(scores.b) }
  return { classifications, counts, accuracy }
}
