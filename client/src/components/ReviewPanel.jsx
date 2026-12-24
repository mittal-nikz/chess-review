import GameSummary from './GameSummary'
import PlayersRow from './PlayersRow'
import EvalGraph from './EvalGraph'

export default function ReviewPanel({
  game,
  status,
  progress,
  total,
  onStart,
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
      {status === 'done' && <GameSummary game={game} accuracy={accuracy} counts={counts} />}
    </div>
  )
}
