import { evalToWinPercent } from '../winPercent'

function formatSignedScore(evaluation) {
  if (!evaluation) return ''
  const { cp, mate, winner } = evaluation
  if (winner) return winner === 'w' ? '1-0' : '0-1'
  if (mate !== null && mate !== undefined) return `${mate > 0 ? '+' : '-'}M${Math.abs(mate)}`
  if (cp === null || cp === undefined) return ''
  const pawns = cp / 100
  return `${pawns >= 0 ? '+' : ''}${pawns.toFixed(1)}`
}

export default function EvalBar({ evaluation, orientation }) {
  const whitePercent = evaluation ? evalToWinPercent(evaluation) : 50
  const bottomIsWhite = orientation !== 'black'
  const bottomPercent = bottomIsWhite ? whitePercent : 100 - whitePercent
  const topColor = bottomIsWhite ? 'black' : 'white'
  const bottomColor = bottomIsWhite ? 'white' : 'black'

  return (
    <div className="eval-bar-wrap">
      <div className="eval-bar">
        <div className={`eval-seg eval-${topColor}`} style={{ height: `${100 - bottomPercent}%` }} />
        <div className={`eval-seg eval-${bottomColor}`} style={{ height: `${bottomPercent}%` }} />
      </div>
      <div className="eval-bar-score">{formatSignedScore(evaluation)}</div>
    </div>
  )
}
