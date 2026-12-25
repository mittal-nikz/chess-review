import { evalToWinPercent } from '../winPercent'
import { formatScore } from '../format'

export default function EvalBar({ evaluation }) {
  const white = evaluation ? evalToWinPercent(evaluation) : 50
  return (
    <div className="evalbar">
      <div className="evalbar-fill" style={{ width: `${white}%` }} />
      <span className={white >= 50 ? 'evalbar-score on-white' : 'evalbar-score on-black'}>
        {formatScore(evaluation)}
      </span>
    </div>
  )
}
