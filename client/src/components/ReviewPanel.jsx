import TopBar from './TopBar'
import PlayersRow from './PlayersRow'
import EvalGraph from './EvalGraph'
import GameSummary from './GameSummary'
import { RefreshIcon } from './Icons'

// The report screen: how the game went, before stepping through the moves.
export default function ReviewPanel({
  game,
  status,
  progress,
  total,
  onBack,
  onRerun,
  onStartReview,
  onSelectPly,
  error,
  accuracy,
  counts,
  classifications,
  whiteProfile,
  blackProfile,
  analysis,
}) {
  return (
    <div className="screen">
      <TopBar title="Game report" onBack={onBack} />

      <main className="content">
        <PlayersRow game={game} whiteProfile={whiteProfile} blackProfile={blackProfile} />

        <EvalGraph analysis={analysis} classifications={classifications} onSelectPly={onSelectPly} />

        {status === 'reviewing' && (
          <div className="progress">
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${(progress / total) * 100}%` }} />
            </div>
            <span>
              Analysing {progress}/{total}
            </span>
          </div>
        )}

        {status === 'error' && (
          <div className="card error-card">
            <p>{error || 'Review failed.'}</p>
            <button className="button primary" onClick={onRerun}>
              Retry
            </button>
          </div>
        )}

        {status !== 'error' && <GameSummary accuracy={accuracy} counts={counts} />}

        {game.opening && <p className="opening-note">{game.opening}</p>}
      </main>

      <footer className="action-bar">
        {status === 'done' && (
          <button className="button secondary" onClick={onRerun}>
            <RefreshIcon />
            Review again
          </button>
        )}
        <button className="button primary grow" onClick={onStartReview}>
          Start review
        </button>
      </footer>
    </div>
  )
}
