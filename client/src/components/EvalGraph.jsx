import { evalToWinPercent } from '../winPercent'

export default function EvalGraph({ analysis, currentPly, onSelectPly }) {
  return (
    <div className="eval-graph">
      {analysis.map((evaluation, ply) => {
        const whitePercent = evaluation ? evalToWinPercent(evaluation) : 50
        return (
          <button
            key={ply}
            className={ply === currentPly ? 'eval-graph-bar active' : 'eval-graph-bar'}
            style={{ '--white-pct': `${whitePercent}%` }}
            onClick={() => onSelectPly(ply)}
            aria-label={`Position after ply ${ply}`}
          />
        )
      })}
    </div>
  )
}
