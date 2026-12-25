import { CategoryIcon } from './Icons'

const TITLES = {
  brilliant: 'Brilliant',
  best: 'Best move',
  excellent: 'Excellent',
  good: 'Good',
  book: 'Book move',
  inaccuracy: 'Inaccuracy',
  mistake: 'Mistake',
  miss: 'Missed win',
  blunder: 'Blunder',
}
const IMPERFECT = new Set(['inaccuracy', 'mistake', 'miss', 'blunder'])

// The card above the board that says what just happened.
export default function MoveCommentary({
  exploring,
  onBackToGame,
  move,
  category,
  text,
  betterMove,
  showingBetter,
  onShowBetter,
  opening,
}) {
  if (exploring) {
    return (
      <div className="coach">
        <div className="coach-body">
          <strong>Trying your own moves</strong>
          <p>The bar and arrow follow this new line.</p>
        </div>
        <button className="chip active" onClick={onBackToGame}>
          Back to game
        </button>
      </div>
    )
  }

  if (!move) {
    return (
      <div className="coach">
        <div className="coach-body">
          <strong>Start of the game</strong>
          <p>{opening || 'Use the arrows to step through the moves.'}</p>
        </div>
      </div>
    )
  }

  if (showingBetter) {
    return (
      <div className="coach">
        <CategoryIcon category="best" size={34} />
        <div className="coach-body">
          <strong>{betterMove} was better</strong>
          <p>The arrow shows it, instead of {move.san}.</p>
          <button className="text-button" onClick={() => onShowBetter(false)}>
            Back to {move.san}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="coach">
      {category && <CategoryIcon category={category} size={34} />}
      <div className="coach-body">
        <strong>
          {move.san} · {category ? TITLES[category] : 'Analysing…'}
        </strong>
        {text && <p>{text}</p>}
        {IMPERFECT.has(category) && betterMove && (
          <button className="text-button" onClick={() => onShowBetter(true)}>
            Show the better move
          </button>
        )}
      </div>
    </div>
  )
}
