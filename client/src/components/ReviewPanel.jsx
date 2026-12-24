import GameSummary from './GameSummary'
import PlayersRow from './PlayersRow'
import EvalGraph from './EvalGraph'

export default function ReviewPanel({
  game,
  status,
  progress,
  total,
  onStart,
  onRetry,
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

      {status === 'idle' && (
        <button className="analyze-button" onClick={onStart}>
          Start Review
        </button>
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
          <button className="analyze-button" onClick={onRetry}>
            Retry
          </button>
        </div>
      )}
    </div>
  )
}
