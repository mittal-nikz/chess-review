import GameSummary from './GameSummary'
import PlayersRow from './PlayersRow'
import EvalGraph from './EvalGraph'

export default function ReviewPanel({
  game,
  status,
  progress,
  total,
  onRerun,
  onStartReview,
  error,
  accuracy,
  counts,
  whiteProfile,
  blackProfile,
  analysis,
  currentPly,
  onSelectPly,
}) {
  return (
    <div className="review-panel">
      <PlayersRow game={game} whiteProfile={whiteProfile} blackProfile={blackProfile} />

      {progress > 0 && (
        <EvalGraph analysis={analysis} currentPly={currentPly} onSelectPly={onSelectPly} />
      )}

      {status === 'reviewing' && (
        <p className="subtle review-status">
          Reviewing… {progress}/{total}
        </p>
      )}
      {(status === 'reviewing' || status === 'done') && progress > 0 && (
        <GameSummary game={game} accuracy={accuracy} counts={counts} />
      )}
      {status === 'error' && (
        <div className="review-error">
          <p className="error">{error || 'Review failed.'}</p>
          <button className="analyze-button" onClick={onRerun}>
            Retry
          </button>
        </div>
      )}

      <button className="analyze-button" onClick={onStartReview}>
        Start Review
      </button>
      {status === 'done' && (
        <button className="review-again-button" onClick={onRerun}>
          Review again
        </button>
      )}
    </div>
  )
}
